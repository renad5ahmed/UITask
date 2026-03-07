import { Injectable } from "@angular/core";
import { SensorType, RoomStatus, Room } from "../models/dashboard.model";

export interface SensorUpdateEvent {
  roomId: string;
  sensorType: SensorType;
  value: number;
  unit: string;
  timestamp: string;
}

export interface RoomStatusEvent {
  roomId: string;
  status: RoomStatus;
  timestamp: string;
}

type MockSocketHandlers = {
  onSensorUpdate: (event: SensorUpdateEvent) => void;
  onRoomStatus: (event: RoomStatusEvent) => void;
};

@Injectable({ providedIn: 'root' })
export class MockSocketService {
    
    private intervalId: number | null = null;
  private tickCount = 0;
start(getRooms: () => Room[], handlers: MockSocketHandlers, intervalMs = 2000): void {
  this.stop();

  this.intervalId = window.setInterval(() => {
    this.tickCount++;

    const rooms = getRooms();
    const shouldEmitRoomStatus = this.tickCount % 4 === 0;

    if (shouldEmitRoomStatus) {
      const statusEvent = this.buildRoomStatusEvent(rooms);
      if (statusEvent) {
        handlers.onRoomStatus(statusEvent);
      }
      return;
    }

    const sensorEvent = this.buildSensorUpdateEvent(rooms);
    if (sensorEvent) {
      handlers.onSensorUpdate(sensorEvent);
    }
  }, intervalMs);
}

  stop(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private buildSensorUpdateEvent(rooms: Room[]): SensorUpdateEvent | null {
    const onlineRooms = rooms.filter((room) => room.status === 'online');
    if (!onlineRooms.length) return null;

    const room = this.pickRandomItem(onlineRooms);
    if (!room || !room.sensors.length) return null;

    const sensor = this.pickRandomItem(room.sensors);
    if (!sensor) return null;

    const nextValue = this.generateNextSensorValue(sensor.type, sensor.value);

    return {
      roomId: room.id,
      sensorType: sensor.type,
      value: nextValue,
      unit: sensor.unit,
      timestamp: new Date().toISOString(),
    };
  }

  private buildRoomStatusEvent(rooms: Room[]): RoomStatusEvent | null {
    if (!rooms.length) return null;

    const room = this.pickRandomItem(rooms);
    if (!room) return null;

    const nextStatus: RoomStatus = room.status === 'online' ? 'offline' : 'online';

    return {
      roomId: room.id,
      status: nextStatus,
      timestamp: new Date().toISOString(),
    };
  }

  private generateNextSensorValue(sensorType: SensorType, currentValue: number): number {
    let nextValue = currentValue;

    switch (sensorType) {
      case 'temperature':
        nextValue = currentValue + this.randomBetween(-1.2, 1.2);
        nextValue = this.clamp(nextValue, 12, 35);
        return this.roundTo(nextValue, 1);

      case 'humidity':
        nextValue = currentValue + this.randomBetween(-4, 4);
        nextValue = this.clamp(nextValue, 20, 85);
        return this.roundTo(nextValue, 0);

      case 'co2':
        nextValue = currentValue + this.randomBetween(-120, 120);
        nextValue = this.clamp(nextValue, 350, 2000);
        return this.roundTo(nextValue, 0);

      default:
        return currentValue;
    }
  }

  private pickRandomItem<T>(items: T[]): T | null {
    if (!items.length) return null;
    const index = Math.floor(Math.random() * items.length);
    return items[index];
  }

  private randomBetween(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  private roundTo(value: number, digits: number): number {
    const factor = Math.pow(10, digits);
    return Math.round(value * factor) / factor;
  }
}