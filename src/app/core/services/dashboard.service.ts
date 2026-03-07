import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { ChartRange, CreateCustomChart, CustomChart, DashboardChartCardVm, DashboardData, Room, RoomOption, SensorBounds, SensorType} from '../models/dashboard.model';
import { MockDataService } from './mock-data.service';
import { DonutLegendItem } from '../../features/dashboard/components/custom-chart-card/custom-chart-card.component';
import { DonutSegment } from '../../shared/donut-chart/donut-chart.component';
import { getMatchedRange, getSensor } from '../utils/dashboard.utils';
const STORAGE_KEYS = {
  customCharts: 'dashboard_custom_charts',
  chartOrder: 'dashboard_chart_order',
} as const;

@Injectable({ providedIn: 'root' })
export class DashboardService implements OnDestroy {
  private readonly mockDataService = inject(MockDataService);
  readonly rooms = signal<Room[]>([]);
  readonly customCharts = signal<CustomChart[]>([]);
  readonly chartOrder = signal<string[]>([]);
  readonly sensorBounds = signal<SensorBounds | null>(null);
  readonly now = signal(Date.now());
  readonly lastRealtimeUpdateAt = signal<number | null>(null);
  readonly roomLastUpdatedAt = signal<Record<string, number>>({});
  readonly isLoading = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly actionLoading = signal(false);
  readonly actionError = signal<string | null>(null);
  private readonly clockIntervalId: number;

  constructor() {
    this.clockIntervalId = window.setInterval(() => {
      this.now.set(Date.now());
    }, 1000);
  }

  ngOnDestroy(): void {
    window.clearInterval(this.clockIntervalId);
  }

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
    this.isLoading.set(true);
    this.loadError.set(null);

    this.mockDataService.load().subscribe({
      next: (data: DashboardData) => {
        this.rooms.set(data.rooms);
        this.sensorBounds.set(data.sensorBounds);

        const savedCharts = this.getStoredCharts();
        const savedOrder = this.getStoredOrder();

        this.customCharts.set(savedCharts ?? data.customCharts);
        this.chartOrder.set(savedOrder ?? data.chartOrder);
      },
      error: () => {
        this.loadError.set('Failed to load dashboard data. Please refresh and try again.');
      },
      complete: () => {
        this.isLoading.set(false);
      },
    });
  }

  private persist(): void {
    localStorage.setItem(STORAGE_KEYS.customCharts, JSON.stringify(this.customCharts()));
    localStorage.setItem(STORAGE_KEYS.chartOrder, JSON.stringify(this.chartOrder()));
  }

  addChart(payload: CreateCustomChart): boolean {
    const nextOrder = this.chartOrder().length;
    const chart: CustomChart = {
      ...payload,
      id: this.generateChartId(payload.name),
      order: nextOrder,
    };

    return this.runChartMutation(() => {
      this.customCharts.update((charts) => [...charts, chart]);
      this.chartOrder.update((order) => [...order, chart.id]);
    }, 'Failed to create chart. Your data was not changed.');
  }

  updateChart(updatedChart: CustomChart): boolean {
    return this.runChartMutation(() => {
      this.customCharts.update((charts) =>
        charts.map((chart) => (chart.id === updatedChart.id ? updatedChart : chart))
      );
    }, 'Failed to update chart. Your data was not changed.');
  }

  deleteChart(id: string): boolean {
    return this.runChartMutation(() => {
      const nextCharts = this.customCharts().filter((chart) => chart.id !== id);
      const nextOrder = this.chartOrder().filter((chartId) => chartId !== id);

      this.customCharts.set(
        nextCharts.map((chart) => ({
          ...chart,
          order: nextOrder.indexOf(chart.id),
        }))
      );
      this.chartOrder.set(nextOrder);
    }, 'Failed to delete chart. Your data was not changed.');
  }

  reorderChartsByIds(nextOrder: string[]): boolean {
    return this.runChartMutation(() => {
      this.chartOrder.set(nextOrder);
      this.customCharts.update((charts) =>
        charts.map((chart) => ({
          ...chart,
          order: nextOrder.indexOf(chart.id),
        }))
      );
    }, 'Failed to save chart order. Your data was not changed.');
  }
  getChartOrder(chartId: string): number {
  return this.chartOrder().indexOf(chartId);
}
 getChartById(chartId: string): CustomChart | undefined {
    return this.customCharts().find((chart) => chart.id === chartId);
  }

  readonly chartCards = computed<DashboardChartCardVm[]>(() => {
    // access rooms() to establish dependency on room/sensor updates
    const roomsSnapshot = this.rooms();
    return this.orderedCharts().map((chart) => this.buildChartCardVm(chart));
  });


 private buildChartCardVm(chart: CustomChart): DashboardChartCardVm {
  if (!chart.ranges.length) {
    return {
      id: chart.id,
      title: chart.name,
      subtitle: this.getSensorLabel(chart.sensorType),
      segments: [],
      legend: [],
      centerValue: 0,
      centerLabel: 'rooms',
      footerText: 'Room ranges not configured',
      hasData: false,
      rangesConfigured: false,
      emptyStateMessage: 'Room Ranges Not Set!',
    };
  }

  const onlineRooms = this.rooms().filter(
    (room) => chart.roomIds.includes(room.id) && room.status === 'online'
  );

  const segments = chart.ranges.map((range) => {
    const count = onlineRooms.filter((room) => {
      const sensor = getSensor(room, chart.sensorType);
      if (!sensor) return false;

      const matchedRange = getMatchedRange(sensor.value, chart.ranges);
      return matchedRange?.name === range.name;
    }).length;

    return {
      label: range.name,
      value: count,
      color: range.color,
    };
  });

  const legend = chart.ranges.map((range, index) => ({
    label: range.name,
    subLabel:
      index === chart.ranges.length - 1 ? `≤${range.to}` : `<${range.to}`,
    value: segments[index].value,
    color: range.color,
  }));

  const totalRooms = segments.reduce((sum, item) => sum + item.value, 0);

  const hasData = totalRooms > 0;

  return {
    id: chart.id,
    title: chart.name,
    subtitle: this.getSensorLabel(chart.sensorType),
    segments,
    legend,
    centerValue: totalRooms,
    centerLabel: 'rooms',
    footerText: `${totalRooms} ${totalRooms === 1 ? 'room' : 'rooms'} monitored`,
    hasData,
    rangesConfigured: true,
    emptyStateMessage: hasData ? undefined : 'No rooms in any range right now.',
  };
}

  clearActionError(): void {
    this.actionError.set(null);
  }

  private generateChartId(name: string): string {
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24);

    return `chart-${slug || 'custom'}-${Date.now()}`;
  }

  private runChartMutation(mutate: () => void, errorMessage: string): boolean {
    const previousCharts = this.customCharts();
    const previousOrder = this.chartOrder();

    this.actionLoading.set(true);
    this.actionError.set(null);

    try {
      mutate();
      this.persist();
      return true;
    } catch {
      this.customCharts.set(previousCharts);
      this.chartOrder.set(previousOrder);
      this.actionError.set(errorMessage);
      return false;
    } finally {
      this.actionLoading.set(false);
    }
  }
  private getStoredOrder(): string[] | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.chartOrder);
      return raw ? (JSON.parse(raw) as string[]) : null;
    } catch {
      return null;
    }
  }
  private getStoredCharts(): CustomChart[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.customCharts);
    return raw ? (JSON.parse(raw) as CustomChart[]) : null;
  } catch {
    return null;
  }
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

readonly roomStatusLastUpdatedLabel = computed(() =>
  this.formatRelativeTime(this.lastRealtimeUpdateAt())
);

applySensorUpdate(event: {
  roomId: string;
  sensorType: SensorType;
  value: number;
  unit: string;
  timestamp: string;
}): void {
  const updatedAt = Date.parse(event.timestamp) || Date.now();

  this.rooms.update((rooms) =>
    rooms.map((room) => {
      if (room.id !== event.roomId) {
        return room;
      }

      return {
        ...room,
        sensors: room.sensors.map((sensor) =>
          sensor.type === event.sensorType
            ? {
                ...sensor,
                value: event.value,
                unit: event.unit,
              }
            : sensor
        ),
      };
    })
  );

  this.roomLastUpdatedAt.update((map) => ({
    ...map,
    [event.roomId]: updatedAt,
  }));
  this.lastRealtimeUpdateAt.set(updatedAt);
}

applyRoomStatusUpdate(event: {
  roomId: string;
  status: 'online' | 'offline';
  timestamp: string;
}): void {
  const updatedAt = Date.parse(event.timestamp) || Date.now();

  this.rooms.update((rooms) =>
    rooms.map((room) =>
      room.id === event.roomId
        ? {
            ...room,
            status: event.status,
          }
        : room
    )
  );

  this.roomLastUpdatedAt.update((map) => ({
    ...map,
    [event.roomId]: updatedAt,
  }));
  this.lastRealtimeUpdateAt.set(updatedAt);
}

getRoomLastUpdatedLabel(roomId: string): string {
  // ensure this method is reactive when called from computed/template
  this.now();
  const updatedAt = this.roomLastUpdatedAt()[roomId] ?? null;
  return this.formatRelativeTime(updatedAt);
}

private formatRelativeTime(timestamp: number | null): string {
  this.now();

  if (!timestamp) {
    return 'Waiting for live updates';
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (diffSeconds < 5) return 'Just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;

  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
}