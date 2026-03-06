import { CustomChart, RangeCount, RangeCountsVM, Room, SensorType } from "../models/dashboard.model";

export function getSensorValue(room: Room, type: SensorType): number | null {
  const s = room.sensors.find(x => x.type === type);
  return typeof s?.value === 'number' ? s.value : null;
}

export function computeRangeCounts(chart: CustomChart, rooms: Room[]): RangeCountsVM {
  const roomMap = new Map(rooms.map(r => [r.id, r]));
  const selectedRooms = chart.roomIds
    .map(id => roomMap.get(id))
    .filter((r): r is Room => !!r);

  const onlineRooms = selectedRooms.filter(r => r.status === 'online');

  const counts: RangeCount[] = chart.ranges.map((range) => {
    const count = onlineRooms.reduce((acc, room) => {
      const v = getSensorValue(room, chart.sensorType);
      if (v === null) return acc;

      // [from, to) boundaries
      return (v >= range.from && v < range.to) ? acc + 1 : acc;
    }, 0);

    return { range, count };
  });

  return {
    selectedCount: selectedRooms.length,
    onlineCount: onlineRooms.length,
    counts
  };
}