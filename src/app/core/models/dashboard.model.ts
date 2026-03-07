import { DonutLegendItem } from "../../shared/custom-chart-card/custom-chart-card.component";
import { DonutSegment } from "../../shared/donut-chart/donut-chart.component";

export type RoomStatus = 'online' | 'offline';
export type SensorType = 'temperature' | 'humidity' | 'co2';

export interface RoomSensor {//sensor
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

export interface SensorBound {
  min: number;
  max: number;
  unit: string;
}
export interface SensorBounds {
  temperature: SensorBound;
  humidity: SensorBound;
  co2: SensorBound;
}
export interface DashboardData {//mockdata
  rooms: Room[];
  customCharts: CustomChart[];
  chartOrder: string[];
  sensorBounds: SensorBounds;
}

export interface RoomOption {
  label: string;
  value: string;
  sensors: SensorType[];
}

export interface CustomChart {
  id: string;
  name: string;
  sensorType: SensorType;
  roomIds: string[];
  ranges: ChartRange[];
  order: number;
}
export interface CreateCustomChart {
  name: string;
  sensorType: SensorType;
  roomIds: string[];
  ranges: ChartRange[];
}

export interface RoomOption {
  label: string;
  value: string;
  sensors: SensorType[];
}

export interface SensorTypeOption {
  label: string;
  value: SensorType;
}

export interface DashboardChartCardVm {
  id: string;
  title: string;
  subtitle: string;
  segments: DonutSegment[];
  legend: DonutLegendItem[];
  centerValue: number;
  centerLabel: string;
  footerText: string;
}