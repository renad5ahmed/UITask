import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { MockDashboardData, RoomOption, SensorType, SensorTypeOption} from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly url = 'assets/mock-data.json';


  getMockDashboard(): Observable<MockDashboardData> {
    return this.http.get<MockDashboardData>(this.url);
  }

  private http = inject(HttpClient);

  private readonly mockDataUrl = 'assets/mock/mock-data.json';



  getRoomOptions(): Observable<RoomOption[]> {
    return this.getMockDashboard().pipe(
      map(data =>
        data.rooms.map(room => ({
          label: room.name,
          value: room.id,
          sensors: [...new Set(room.sensors.map(sensor => sensor.type))]
        }))
      )
    );
  }

  getSensorTypeOptions(roomIds: string[]): Observable<SensorTypeOption[]> {
    return this.getRoomOptions().pipe(
      map(rooms => {
        const selectedRooms = rooms.filter(room => roomIds.includes(room.value));
        if (!selectedRooms.length) return [];

        const sharedSensorTypes = selectedRooms
          .map(room => room.sensors) .reduce((acc, current) => acc.filter(type => current.includes(type)));

        return [...new Set(sharedSensorTypes)].map(type => ({
          label: this.getSensorLabel(type),
          value: type
        }));
      })
    );
  }

  getSensorLabel(type: SensorType): string {
    switch (type) {
      case 'temperature':
        return 'Temperature';
      case 'humidity':
        return 'Humidity';
      case 'co2':
        return 'CO₂';
    }
  }
}