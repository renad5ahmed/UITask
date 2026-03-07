import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';

import {
  CustomChart,
  Room,
  RoomSensor,
  RoomStatus,
  SensorType,
} from '../../../../core/models/dashboard.model';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { exportToCsv } from '../../../../core/utils/export.util';

type ListViewRow = {
  roomId: string;
  roomName: string;
  floor: number;
  status: RoomStatus;
  reading: number;
  unit: string;
  rangeName: string;
  rangeColor: string;
  trendText: string;
  trendDirection: 'up' | 'down' | 'stable';
  lastUpdated: string;
};

@Component({
  selector: 'app-list-view-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    TableModule,
    DropdownModule,
    InputTextModule,
  ],
  templateUrl: './list-view-dialog.component.html',
  styleUrl: './list-view-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListViewDialogComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly visible = input.required<boolean>();
  readonly chart = input<CustomChart | null>(null);
  readonly rooms = this.dashboardService.rooms;

  @Output() visibleChange = new EventEmitter<boolean>();

  readonly search = signal('');
  readonly rangeFilter = signal<string | null>(null);
  readonly statusFilter = signal<'online' | 'offline'>('online');

  readonly showRoomDetailsDialog = signal(false);
  readonly selectedRoomId = signal<string | null>(null);

  readonly rangeOptions = computed(() => {
    const chart = this.chart();
    if (!chart) return [];

    return chart.ranges.map((range) => ({
      label: range.name,
      value: range.name,
    }));
  });

  readonly statusOptions = [
    { label: 'Online', value: 'online' },
    { label: 'Offline', value: 'offline' },
  ];

  readonly hasRangesConfigured = computed(() => {
    const chart = this.chart();
    return !!chart?.ranges?.length;
  });

  readonly rows = computed<ListViewRow[]>(() => {
    const chart = this.chart();
    const rooms = this.rooms();

    if (!chart || !chart.ranges.length) return [];

    // only include rooms that are part of the chart
    return rooms
      .filter((room) => chart.roomIds.includes(room.id))
      .map((room) => {
        const sensor = room.sensors.find(
          (item) => item.type === chart.sensorType
        );

        if (!sensor) return null;

        const matchedRange =
          chart.ranges.find(
            (range) => sensor.value >= range.from && sensor.value < range.to
          ) ?? chart.ranges[chart.ranges.length - 1];

        return {
          roomId: room.id,
          roomName: room.name,
          floor: room.floor,
          status: room.status,
          reading: sensor.value,
          unit: sensor.unit,
          rangeName: matchedRange?.name ?? '-',
          rangeColor: matchedRange?.color ?? '#CBD5E1',
          trendText: this.getTrendText(sensor, chart.sensorType),
          trendDirection: this.getTrendDirection(sensor, chart.sensorType),
          lastUpdated: this.dashboardService.getRoomLastUpdatedLabel(room.id),
        };
      })
      .filter((row): row is ListViewRow => !!row);
  });

  readonly emptyTableMessage = computed(() => {
    const chart = this.chart();
    if (!chart) {
      return 'No chart selected.';
    }

    if (!chart.ranges.length) {
      return 'Room Ranges Not Set! Configure chart ranges first.';
    }

    if (!this.rows().length) {
      return 'No rooms to display. All rooms are currently outside the configured ranges.';
    }

    return 'No rooms match the current filters.';
  });

  readonly filteredRows = computed(() => {
    const rows = this.rows();
    const search = this.search().trim().toLowerCase();
    const rangeFilter = this.rangeFilter();
    const statusFilter = this.statusFilter();

    return rows.filter((row) => {
      const matchesSearch =
        !search ||
        row.roomName.toLowerCase().includes(search) ||
        row.roomId.toLowerCase().includes(search);

      const matchesRange = !rangeFilter || row.rangeName === rangeFilter;
      const matchesStatus = !statusFilter || row.status === statusFilter;

      return matchesSearch && matchesRange && matchesStatus;
    });
  });

  readonly summary = computed(() => {
    const chart = this.chart();
    if (!chart) return [];

    return chart.ranges.map((range) => ({
      label: range.name,
      color: range.color,
      count: this.rows().filter((row) => row.rangeName === range.name).length,
    }));
  });

  readonly selectedRoom = computed(() => {
    const roomId = this.selectedRoomId();
    if (!roomId) return null;

    return this.rooms().find((room) => room.id === roomId) ?? null;
  });

  readonly selectedRoomSensor = computed(() => {
    const room = this.selectedRoom();
    const chart = this.chart();

    if (!room || !chart) return null;

    return (
      room.sensors.find((sensor) => sensor.type === chart.sensorType) ?? null
    );
  });

  readonly selectedRoomRange = computed(() => {
    const chart = this.chart();
    const sensor = this.selectedRoomSensor();

    if (!chart || !sensor) return null;

    return (
      chart.ranges.find(
        (range) => sensor.value >= range.from && sensor.value < range.to
      ) ?? chart.ranges[chart.ranges.length - 1]
    );
  });

  close(): void {
    this.visibleChange.emit(false);
    this.search.set('');
    this.rangeFilter.set(null);
    this.statusFilter.set('online');
    this.closeRoomDetails();
  }

  openRoomDetails(roomId: string): void {
    this.selectedRoomId.set(roomId);
    this.showRoomDetailsDialog.set(true);
  }

  closeRoomDetails(): void {
    this.showRoomDetailsDialog.set(false);
    this.selectedRoomId.set(null);
  }

  getSensorLabel(type: SensorType): string {
    return this.dashboardService.getSensorLabel(type);
  }

  getRoomLastUpdatedLabel(roomId: string): string {
    return this.dashboardService.getRoomLastUpdatedLabel(roomId);
  }

  getSelectedRoomLastUpdatedLabel(): string {
    const room = this.selectedRoom();
    if (!room) {
      return 'Waiting for live updates';
    }

    return this.dashboardService.getRoomLastUpdatedLabel(room.id);
  }

  private getTrendDirection(
    sensor: RoomSensor,
    sensorType: SensorType
  ): 'up' | 'down' | 'stable' {
    switch (sensorType) {
      case 'temperature':
        if (sensor.value < 18) return 'down';
        if (sensor.value > 26) return 'up';
        return 'stable';

      case 'humidity':
        if (sensor.value < 30) return 'down';
        if (sensor.value > 70) return 'up';
        return 'stable';

      case 'co2':
        if (sensor.value > 800) return 'up';
        return 'stable';

      default:
        return 'stable';
    }
  }

  private getTrendText(sensor: RoomSensor, sensorType: SensorType): string {
    switch (this.getTrendDirection(sensor, sensorType)) {
      case 'up':
        return sensorType === 'co2' ? 'elevated' : 'rising';
      case 'down':
        return 'low';
      default:
        return 'stable';
    }
  }
  exportSpreadsheet(): void {
  const rows = this.filteredRows();
  if (!rows.length) {
    return;
  }

  const data = rows.map((row) => ({
    roomId: row.roomId,
    roomName: row.roomName,
    floor: row.floor,
    status: row.status,
    reading: `${row.reading} ${row.unit}`,
    range: row.rangeName,
    trend: row.trendText,
    lastUpdated: row.lastUpdated,
  }));

  exportToCsv(
    data,
    [
      { key: 'roomId', header: 'Room ID' },
      { key: 'roomName', header: 'Room Name' },
      { key: 'floor', header: 'Floor' },
      { key: 'status', header: 'Status' },
      { key: 'reading', header: 'Current Reading' },
      { key: 'range', header: 'Range' },
      { key: 'trend', header: 'Trend' },
      { key: 'lastUpdated', header: 'Last Updated' },
    ],
    'room-list-view'
  );
}
}