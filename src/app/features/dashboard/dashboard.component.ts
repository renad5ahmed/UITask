import { Component, computed, inject, signal } from '@angular/core';
import { KpiCardComponent } from "../../shared/kpi-card/kpi-card.component";
import { Room, CustomChart,DashboardData, CreateCustomChart } from '../../core/models/dashboard.model';
import { DashboardService } from '../../core/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from "primeng/tag";
import { CardModule } from 'primeng/card';
import { CustomChartCardComponent, DonutLegendItem } from "../../shared/custom-chart-card/custom-chart-card.component";
import { TempChartComponent } from "../../shared/temp-chart/temp-chart.component";
import { DonutSegment, DonutChartComponent } from '../../shared/donut-chart/donut-chart.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { AddCustomChartComponent } from "../../shared/add-custom-chart/add-custom-chart.component";
import { DialogModule } from 'primeng/dialog';
type ChartDialogMode = 'add' | 'edit';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [KpiCardComponent,DialogModule, CommonModule, ButtonModule, TagModule, CardModule, CustomChartCardComponent, TempChartComponent, DonutChartComponent, AddCustomChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
   private readonly dashboardService = inject(DashboardService);

  readonly orderedCharts = this.dashboardService.orderedCharts;
  readonly chartCards = this.dashboardService.chartCards;
  readonly rooms = this.dashboardService.rooms;

  readonly totalRooms = this.dashboardService.totalRooms;
  readonly onlineRooms = this.dashboardService.onlineRooms;
  readonly offlineRooms = this.dashboardService.offlineRooms;

  readonly roomStatusSegments = this.dashboardService.roomStatusSegments;
  readonly roomStatusLegend = this.dashboardService.roomStatusLegend;
  readonly onlinePercentage = this.dashboardService.onlinePercentage;
  readonly offlinePercentage = this.dashboardService.offlinePercentage;

  readonly isChartDialogVisible = signal(false);
  readonly chartDialogMode = signal<ChartDialogMode>('add');
  readonly selectedChartForForm = signal<CustomChart | null>(null);

  readonly showDeleteDialog = signal(false);
  readonly selectedChartForDelete = signal<CustomChart | null>(null);

  readonly showListViewDialog = signal(false);
  readonly selectedChartForListView = signal<CustomChart | null>(null);
  ngOnInit(): void {
    this.dashboardService.init();
  }
  openAddDialog(): void {
    this.chartDialogMode.set('add');
    this.selectedChartForForm.set(null);
    this.isChartDialogVisible.set(true);
  }

  openEditDialog(chartId: string): void {
    const chart = this.dashboardService.getChartById(chartId);
    if (!chart) return;

    this.chartDialogMode.set('edit');
    this.selectedChartForForm.set(chart);
    this.isChartDialogVisible.set(true);
  }

  closeChartDialog(): void {
    this.isChartDialogVisible.set(false);
    this.chartDialogMode.set('add');
    this.selectedChartForForm.set(null);
    console.log(this.chartCards());
  }

  onSaveChart(payload: CreateCustomChart): void {
    this.dashboardService.addChart(payload);
    this.closeChartDialog();
  }

  onEditChart(updatedChart: CustomChart): void {
    this.dashboardService.updateChart(updatedChart);
    this.closeChartDialog();
  }
  onListViewClick(chartId: string): void {
    console.log('List view clicked:', chartId);
  }
  
 openDeleteDialog(chartId: string): void {
    const chart = this.dashboardService.getChartById(chartId);
    if (!chart) return;

    this.selectedChartForDelete.set(chart);
    this.showDeleteDialog.set(true);
  }

  closeDeleteDialog(): void {
    this.showDeleteDialog.set(false);
    this.selectedChartForDelete.set(null);
  }

  confirmDeleteChart(): void {
    const chart = this.selectedChartForDelete();
    if (!chart) return;

    this.dashboardService.deleteChart(chart.id);
    this.closeDeleteDialog();
  }
  openListView(chartId: string): void {
    const chart = this.dashboardService.getChartById(chartId);
    if (!chart) return;


    this.selectedChartForListView.set(chart);
    this.showListViewDialog.set(true);
  }

  closeListViewDialog(): void {
    this.showListViewDialog.set(false);
    this.selectedChartForListView.set(null);
  }
}