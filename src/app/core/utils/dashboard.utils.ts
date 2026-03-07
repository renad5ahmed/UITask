import { CustomChart, Room, SensorType } from "../models/dashboard.model";

export function getSensorValue(room: Room, type: SensorType): number | null {
  const s = room.sensors.find(x => x.type === type);
  return typeof s?.value === 'number' ? s.value : null;
}
