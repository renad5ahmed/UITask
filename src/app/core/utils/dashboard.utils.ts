import { ChartRange, Room, RoomSensor, SensorType } from '../models/dashboard.model';

export function getSensorValue(room: Room, type: SensorType): number | null {
  const sensor = room.sensors.find((s) => s.type === type);
  return typeof sensor?.value === 'number' ? sensor.value : null;
}

export function getSensor(room: Room, type: SensorType): RoomSensor | null {
  return room.sensors.find((s) => s.type === type) ?? null;
}

export function getMatchedRange(value: number, ranges: ChartRange[]): ChartRange | null {
  return (
    ranges.find((range, index) => {
      const isLast = index === ranges.length - 1;
      return isLast
        ? value >= range.from && value <= range.to
        : value >= range.from && value < range.to;
    }) ?? null
  );
}