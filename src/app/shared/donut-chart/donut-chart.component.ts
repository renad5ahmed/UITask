import { CommonModule } from '@angular/common';
import { Component, computed, Input } from '@angular/core';
import { ChartModule } from 'primeng/chart';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}
@Component({
  selector: 'app-donut-chart',
  standalone: true,
  imports: [CommonModule, ChartModule],
  templateUrl: './donut-chart.component.html',
  styleUrl: './donut-chart.component.scss'
})
export class DonutChartComponent {
   @Input({ required: true }) segments: DonutSegment[] = [];
  @Input() size = 120;
  @Input() centerValue: number | string = '';
  @Input() centerLabel = 'rooms';

  readonly data = computed(() => ({
    labels: this.segments.map((segment) => segment.label),
    datasets: [
      {
        data: this.segments.map((segment) => segment.value),
        backgroundColor: this.segments.map((segment) => segment.color),
        borderWidth: 0,
        spacing: 2,
        cutout: '72%'
      }
    ]
  }));

  readonly options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    }
  };
}