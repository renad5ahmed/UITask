export type RoomStatus = 'online' | 'offline';
export type SensorType = 'temperature' | 'humidity' | 'co2';

export interface RoomSensor {
  type: SensorType;
  value: number;
  unit: string;
}

export interface Room {
  id: string;
  name: string;
  floor: number;
  status: RoomStatus;
  sensors: RoomSensor[];
}

export interface ChartRange {
  name: string;
  from: number;
  to: number;
  color: string;
}

export interface CustomChart {
  id: string;
  name: string;
  sensorType: SensorType;
  roomIds: string[];
  ranges: ChartRange[];
  order: number;
}

export interface SensorBound {
  min: number;
  max: number;
  unit: string;
}

export interface MockDashboardData {
  rooms: Room[];
  customCharts: CustomChart[];
  chartOrder: string[];
  sensorBounds: Record<SensorType, SensorBound>;
}

export interface RangeCount {
  range: ChartRange;
  count: number;
}

export interface RangeCountsVM {
  selectedCount: number; // rooms included by chart.roomIds (online+offline)
  onlineCount: number;   // only online rooms from those
  counts: RangeCount[];  // per range counts (online only)
}

export interface RoomOption {
  label: string;
  value: string;
  sensors: SensorType[];
}
export interface ChartRangeForm {
  name: string;
  from: number | null;
  to: number | null;
  color: string;
}

export interface CreateCustomChartPayload {
  name: string;
  roomIds: string[];
  sensorType: SensorType | null;
  ranges: ChartRangeForm[];
}
export interface SensorTypeOption {
  label: string;
  value: SensorType;
}