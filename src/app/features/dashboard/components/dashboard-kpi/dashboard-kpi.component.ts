import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KpiCardComponent } from '../../../../shared/kpi-card/kpi-card.component';

@Component({
  selector: 'app-dashboard-kpi',
  standalone: true,
  imports: [CommonModule, KpiCardComponent],
  templateUrl: './dashboard-kpi.component.html',
  styleUrl: './dashboard-kpi.component.scss',
})
export class DashboardKpiComponent {
  @Input() totalRooms: number = 0;
  @Input() onlineRooms: number = 0;
  @Input() offlineRooms: number = 0;
}
