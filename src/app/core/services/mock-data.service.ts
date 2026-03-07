import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CustomChart, DashboardData, Room, SensorBounds } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  private http=inject(HttpClient);

  load(): Observable<DashboardData> {
    return this.http.get<DashboardData>('/assets/mock-data.json');
  }
}