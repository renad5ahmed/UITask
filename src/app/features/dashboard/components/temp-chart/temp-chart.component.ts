import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { Room } from '../../../../core/models/dashboard.model';

@Component({
  selector: 'app-temp-chart',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, ChartModule],
  templateUrl: './temp-chart.component.html',
  styleUrl: './temp-chart.component.scss'
})
export class TempChartComponent {

  @Input({ required: true }) rooms!: Room[];

  // simple mock “trend”: we build 7 points from current online avg
  private avgTemp = computed(() => {
    const online = this.rooms.filter(r => r.status === 'online');
    const temps = online
      .map(r => r.sensors.find(s => s.type === 'temperature')?.value)
      .filter((v): v is number => typeof v === 'number');

    if (!temps.length) return 0;
    return temps.reduce((a, b) => a + b, 0) / temps.length;
  });

  chartData = computed(() => {
    const base = this.avgTemp();
    // produce smooth-ish 7 day values around base (mock)
    const vals = [base - 2, base - 1, base, base + 1.5, base + 0.5, base, base + 0.2].map(v => Math.round(v * 10) / 10);

    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Temperature',
          data: vals,
          tension: 0.4,
          fill: true,
          pointRadius: 4
        }
      ]
    };
  });
  chartOptions = {
  plugins: {
    legend: {
      display: false
    },  tooltip: { enabled: true }}, scales: {
    y: {
     ticks: {
        display: false
      }
    }}
};
}