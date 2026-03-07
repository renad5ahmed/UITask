import { Injectable, inject } from '@angular/core';
import { MockSocketService } from './mock-socket.service';
import { DashboardService } from './dashboard.service';
import { RoomStatusEvent, SensorUpdateEvent } from './mock-socket.service';

@Injectable({ providedIn: 'root' })
export class RealtimeDataService {
  private readonly mockSocketService = inject(MockSocketService);
  private readonly dashboardService = inject(DashboardService);

  startSimulation(): void {
    this.mockSocketService.start(
      () => this.dashboardService.rooms(),
      {
        onSensorUpdate: (event) => this.handleSensorUpdate(event),
        onRoomStatus: (event) => this.handleRoomStatusEvent(event),
      },
      2000
    );
  }

  stopSimulation(): void {
    this.mockSocketService.stop();
  }

  private handleSensorUpdate(event: SensorUpdateEvent): void {
    this.dashboardService.applySensorUpdate(event);
  }

  private handleRoomStatusEvent(event: RoomStatusEvent): void {
    this.dashboardService.applyRoomStatusUpdate(event);
  }
}
