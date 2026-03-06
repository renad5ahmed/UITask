import { Component, computed, signal } from '@angular/core';
import { KpiCardComponent } from "../../shared/kpi-card/kpi-card.component";
import { Room, CustomChart } from '../../core/models/dashboard.model';
import { DashboardService } from '../../core/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from "primeng/tag";
import { CardModule } from 'primeng/card';
import { CustomChartCardComponent, DonutLegendItem } from "../../shared/custom-chart-card/custom-chart-card.component";
import { TempChartComponent } from "../../shared/temp-chart/temp-chart.component";
import { DonutSegment, DonutChartComponent } from '../../shared/donut-chart/donut-chart.component';
import { computeRangeCounts } from '../../core/utils/dashboard.utils';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [KpiCardComponent, CommonModule, ButtonModule, TagModule, CardModule, CustomChartCardComponent, TempChartComponent, DonutChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  rooms = signal<Room[]>([]);
  customCharts = signal<CustomChart[]>([]);

  totalRooms = computed(() => this.rooms().length);
  onlineRooms = computed(() => this.rooms().filter(r => r.status === 'online').length);
  offlineRooms = computed(() => this.rooms().filter(r => r.status === 'offline').length);
roomStatusSegments = computed<DonutSegment[]>(() => [
  { label: 'Online', value: this.onlineRooms(), color: '#1D4ED8' },
  { label: 'Offline', value: this.offlineRooms(), color: '#FCA5A5' }
]);

roomStatusLegend = computed<DonutLegendItem[]>(() => [
  { label: 'Online', color: '#1D4ED8', value: this.onlineRooms() },
  { label: 'Offline', color: '#FCA5A5', value: this.offlineRooms() }
]);
  chartOrder = signal<string[]>([]);
 orderedCharts = computed(() => {
    const charts = this.customCharts();
    const order = this.chartOrder();
    if (!order?.length) return [...charts].sort((a, b) => a.order - b.order);

    const map = new Map(charts.map(c => [c.id, c]));
    return order.map(id => map.get(id)).filter((c): c is CustomChart => !!c);
  });

  computeCounts(c: CustomChart) {
  return computeRangeCounts(c, this.rooms());
}

toSegments(c: CustomChart): DonutSegment[] {
  const vm = this.computeCounts(c);
  return vm.counts.map(x => ({
    label: x.range.name,
    value: x.count,
    color: x.range.color
  }));
}

toLegend(c: CustomChart): DonutLegendItem[] {
  const vm = this.computeCounts(c);
  return vm.counts.map(x => ({
    label: x.range.name,
    subLabel: `(${x.range.from}–${x.range.to})`,
    color: x.range.color,
    value: x.count
  }));}


  constructor(private mock: DashboardService) {
    this.mock.getMockDashboard().subscribe({
      next: (data) => {
        this.rooms.set(data.rooms);
        this.customCharts.set(data.customCharts);
      },
      error: console.error
    });
  }
}
