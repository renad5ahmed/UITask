import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ChartRange, CreateCustomChart, CustomChart, DashboardChartCardVm, DashboardData, Room, RoomOption, RoomSensor, SensorBounds, SensorType} from '../models/dashboard.model';
import { MockDataService } from './mock-data.service';
import { toObservable } from '@angular/core/rxjs-interop';
import { DonutLegendItem } from '../../shared/custom-chart-card/custom-chart-card.component';
import { DonutSegment } from '../../shared/donut-chart/donut-chart.component';
const STORAGE_KEYS = {
  customCharts: 'dashboard_custom_charts',
  chartOrder: 'dashboard_chart_order',
} as const;

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly MockDataService = inject(MockDataService);
readonly rooms = signal<Room[]>([]);
  readonly customCharts = signal<CustomChart[]>([]);
  readonly chartOrder = signal<string[]>([]);
  readonly sensorBounds = signal<SensorBounds | null>(null);
  readonly isInitialized = signal(false);

 readonly orderedCharts = computed(() => {
    const charts = this.customCharts();
    const order = this.chartOrder();

    if (!order.length) {
      return [...charts].sort((a, b) => a.order - b.order);
    }

    const chartMap = new Map(charts.map((chart) => [chart.id, chart]));

    return order
      .map((id) => chartMap.get(id))
      .filter((chart): chart is CustomChart => !!chart);
  });

  readonly roomOptions = computed<RoomOption[]>(() =>
    this.rooms().map((room) => ({
      label: room.name,
      value: room.id,
      sensors: room.sensors.map((sensor) => sensor.type)
    }))
  );
  getSensorLabel(type: SensorType): string {
    switch (type) {
      case 'temperature':
        return 'Temperature';
      case 'humidity':
        return 'Humidity';
      case 'co2':
        return 'CO₂';
      default:
        return type;
    }
  }
isChartNameTaken(name: string, excludeId?: string): boolean {
  const normalized = name.trim().toLowerCase();

  return this.customCharts().some((chart) => {
    if (excludeId && chart.id === excludeId) {
      return false;
    }

    return chart.name.trim().toLowerCase() === normalized;
  });
}
  
  init(): void {
    this.MockDataService.load().subscribe(data => {
      this.rooms.set(data.rooms);
      this.sensorBounds.set(data.sensorBounds);

      const savedCharts = localStorage.getItem(STORAGE_KEYS.customCharts);
      const savedOrder = localStorage.getItem(STORAGE_KEYS.chartOrder);

      this.customCharts.set(
        savedCharts ? JSON.parse(savedCharts) : data.customCharts
      );

      this.chartOrder.set(
        savedOrder ? JSON.parse(savedOrder) : data.chartOrder
      );
    });
  }

  private persist(): void {
    localStorage.setItem(STORAGE_KEYS.customCharts, JSON.stringify(this.customCharts()));
    localStorage.setItem(STORAGE_KEYS.chartOrder, JSON.stringify(this.chartOrder()));
  }

  addChart(payload: CreateCustomChart): void {
    const nextOrder = this.chartOrder().length;

    const chart: CustomChart = {
      ...payload,
      id: `chart-${payload.name.length>4?payload.name.slice(0,4):payload.name}`,
      order: nextOrder
    };

    this.customCharts.update((charts) => [...charts, chart]);
    this.chartOrder.update((order) => [...order, chart.id]);

    this.persist();
  }

  updateChart(updatedChart: CustomChart): void {
    this.customCharts.update((charts) =>
      charts.map((chart) => (chart.id === updatedChart.id ? updatedChart : chart))
    );
    this.persist();
  }

  deleteChart(id: string) {
    this.customCharts.update(c => c.filter(x => x.id !== id));
    this.chartOrder.update(o => o.filter(x => x !== id));
    this.persist();
  }

  reorderCharts(ids: string[]) {
    this.chartOrder.set(ids);
    this.persist();
  }
 getChartById(chartId: string): CustomChart | undefined {
    return this.customCharts().find((chart) => chart.id === chartId);
  }

    private isRoomInRange(
    room: Room,
    sensorType: SensorType,
    range: ChartRange,
    isLastRange: boolean,
  ): boolean {
    // room must be online
    if (room.status !== 'online') {
      return false;
    }

    // find sensor reading
    const sensor = room.sensors.find((s) => s.type === sensorType);
    if (!sensor || sensor.value == null) {
      return false;
    }

    const value = sensor.value;
    if (isLastRange) {
      return value >= range.from && value <= range.to;
    }
    return value >= range.from && value < range.to;
  }
  readonly chartCards = computed<DashboardChartCardVm[]>(() => {
    // access rooms() to establish dependency on room/sensor updates
    const roomsSnapshot = this.rooms();
    return this.orderedCharts().map((chart) => this.buildChartCardVm(chart));
  });


  private buildChartCardVm(chart: CustomChart): DashboardChartCardVm {
    // only consider rooms that are both selected and online
    const candidates = this.rooms().filter(
      (room) => chart.roomIds.includes(room.id) && room.status === 'online',
    );

    // find highest `to` value across ranges so the matching range can be inclusive
    const maxTo = chart.ranges.reduce((m, r) => Math.max(m, r.to), -Infinity);

    const segments = chart.ranges.map((range) => {
      const isInclusive = range.to === maxTo;
      const count = candidates.filter((room) =>
        this.isRoomInRange(room, chart.sensorType, range, isInclusive),
      ).length;

      return {
        label: range.name,
        value: count,
        color: range.color,
      };
    });

    const legend: DonutLegendItem[] = chart.ranges.map((r, idx) => {
      const seg = segments[idx];
      // use same inclusive logic for boundary label
      const bound = r.to === maxTo ? `≤${r.to}` : `<${r.to}`;
      return {
        label: r.name,
        subLabel: bound,
        value: seg.value,
        color: r.color,
      };
    });

    const totalRooms = segments.reduce((sum, segment) => sum + segment.value, 0);

    return {
      id: chart.id,
      title: chart.name,
      subtitle: this.getSensorLabel(chart.sensorType),
      segments,
      legend,
      centerValue: totalRooms,
      centerLabel: 'rooms',
      footerText: `${totalRooms} rooms monitored`,
    };
  }

  readonly totalRooms = computed(() => this.rooms().length);

readonly onlineRooms = computed(
  () => this.rooms().filter((room) => room.status === 'online').length
);

readonly offlineRooms = computed(
  () => this.rooms().filter((room) => room.status === 'offline').length
);

readonly onlinePercentage = computed(() => {
  const total = this.totalRooms();
  if (!total) return 0;
  return Math.round((this.onlineRooms() / total) * 100);
});

readonly offlinePercentage = computed(() => {
  const total = this.totalRooms();
  if (!total) return 0;
  return Math.round((this.offlineRooms() / total) * 100);
});

readonly roomStatusSegments = computed<DonutSegment[]>(() => [
  {
    label: 'Online',
    value: this.onlineRooms(),
    color: '#4ADE80'
  },
  {
    label: 'Offline',
    value: this.offlineRooms(),
    color: '#F87171'
  }
]);

readonly roomStatusLegend = computed<DonutLegendItem[]>(() => [
  {
    label: 'Online',
    value: this.onlineRooms(),
    color: '#4ADE80',
    subLabel: `(${this.onlinePercentage()}%)`
  },
  {
    label: 'Offline',
    value: this.offlineRooms(),
    color: '#F87171',
    subLabel: `(${this.offlinePercentage()}%)`
  }
]);
}