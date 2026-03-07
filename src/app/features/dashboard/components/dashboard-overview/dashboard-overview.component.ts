import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Room } from '../../../../core/models/dashboard.model';
import { TempChartComponent } from '../temp-chart/temp-chart.component';
import {
  CustomChartCardComponent,
  DonutLegendItem,
} from '../custom-chart-card/custom-chart-card.component';
import { DonutSegment } from '../../../../shared/donut-chart/donut-chart.component';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [CommonModule, TempChartComponent, CustomChartCardComponent],
  templateUrl: './dashboard-overview.component.html',
  styleUrl: './dashboard-overview.component.scss',
})
export class DashboardOverviewComponent {
  @Input() rooms: Room[] = [];
  @Input() onlineRooms: number = 0;
  @Input() roomStatusSegments: DonutSegment[] = [];
  @Input() roomStatusLegend: DonutLegendItem[] = [];
  @Input() lastUpdatedLabel = 'Waiting for live updates';
}
