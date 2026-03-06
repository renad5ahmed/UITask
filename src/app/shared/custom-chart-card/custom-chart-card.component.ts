import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { CustomChart, RangeCount, Room } from '../../core/models/dashboard.model';
import { computeRangeCounts } from  '../../core/utils/dashboard.utils';
import { from } from 'rxjs';
import { DonutChartComponent, DonutSegment } from "../donut-chart/donut-chart.component";
export interface DonutLegendItem {
  label: string;
  subLabel?: string;   // e.g. "(0–18)"
  color: string;
  value: number;
}

@Component({
  selector: 'app-custom-chart-card',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, ChartModule, DonutChartComponent],
  templateUrl: './custom-chart-card.component.html',
  styleUrl: './custom-chart-card.component.scss'
})
export class CustomChartCardComponent {
  @Input() title = '';
  @Input() subtitle = '';

  @Input({ required: true }) segments: DonutSegment[] = [];
  @Input() legend: DonutLegendItem[] = [];

  @Input() centerValue: number | string = '';
  @Input() centerLabel = 'rooms';

  @Input() size = 100;
  @Input() cutout = '74%';

  @Input() footerText = '';
  @Input() hasButton = true;
}