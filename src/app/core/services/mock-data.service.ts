import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MockData } from '../models/models.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  constructor(private http: HttpClient) {}

  load(): Observable<MockData> {
    return this.http.get<MockData>('/assets/mock-data.json');
  }
}