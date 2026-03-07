import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { CreateCustomChart, CustomChart } from '../../core/models/dashboard.model';
import { DashboardService } from '../../core/services/dashboard.service';
import { ChartDialogService } from '../../core/services/chart-dialog.service';
import { RealtimeDataService } from '../../core/services/realtime-data.service';
import { AddCustomChartComponent } from "./components/add-custom-chart/add-custom-chart.component";
import { ListViewDialogComponent } from "./components/list-view-dialog/list-view-dialog.component";
import { DashboardKpiComponent } from './components/dashboard-kpi/dashboard-kpi.component';
import { DashboardOverviewComponent } from './components/dashboard-overview/dashboard-overview.component';
import { DashboardChartsGridComponent } from './components/dashboard-charts-grid/dashboard-charts-grid.component';
// Component structure refactored into modular child components
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    DashboardKpiComponent,
    DashboardOverviewComponent,
    DashboardChartsGridComponent,
    AddCustomChartComponent,
    ListViewDialogComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly dashboardService = inject(DashboardService);
  readonly chartDialogService = inject(ChartDialogService);
  private readonly realtimeDataService = inject(RealtimeDataService);

  // Data accessors for child components
  readonly chartCards = this.dashboardService.chartCards;
  readonly rooms = this.dashboardService.rooms;
  readonly totalRooms = this.dashboardService.totalRooms;
  readonly onlineRooms = this.dashboardService.onlineRooms;
  readonly offlineRooms = this.dashboardService.offlineRooms;
  readonly roomStatusSegments = this.dashboardService.roomStatusSegments;
  readonly roomStatusLegend = this.dashboardService.roomStatusLegend;
  readonly roomStatusLastUpdatedLabel =
    this.dashboardService.roomStatusLastUpdatedLabel;
  readonly isLoading = this.dashboardService.isLoading;
  readonly loadError = this.dashboardService.loadError;
  readonly actionLoading = this.dashboardService.actionLoading;
  readonly actionError = this.dashboardService.actionError;

  ngOnInit(): void {
    this.dashboardService.init();
    this.realtimeDataService.startSimulation();
  }

  ngOnDestroy(): void {
    this.realtimeDataService.stopSimulation();
  }

  // Chart dialog handlers
  onAddChartClick(): void {
    this.dashboardService.clearActionError();
    this.chartDialogService.openAddDialog();
  }

  onEditChartClick(chartId: string): void {
    const chart = this.dashboardService.getChartById(chartId);
    if (chart) {
      this.dashboardService.clearActionError();
      this.chartDialogService.openEditDialog(chart);
    }
  }

  onDeleteChartClick(chartId: string): void {
    const chart = this.dashboardService.getChartById(chartId);
    if (chart) {
      this.dashboardService.clearActionError();
      this.chartDialogService.openDeleteDialog(chart);
    }
  }

  onListViewClick(chartId: string): void {
    const chart = this.dashboardService.getChartById(chartId);
    if (chart) {
      this.chartDialogService.openListViewDialog(chart);
    }
  }

  // Dialog save/delete handlers
  onSaveChart(payload: CreateCustomChart): void {
    const success = this.dashboardService.addChart(payload);
    if (success) {
      this.chartDialogService.closeChartDialog();
    }
  }

  onEditChart(updatedChart: CustomChart): void {
    const success = this.dashboardService.updateChart(updatedChart);
    if (success) {
      this.chartDialogService.closeChartDialog();
    }
  }

  confirmDeleteChart(): void {
    const chart = this.chartDialogService.selectedChartForDelete();
    if (chart) {
      const success = this.dashboardService.deleteChart(chart.id);
      if (success) {
        this.chartDialogService.closeDeleteDialog();
      }
    }
  }

  // Charts grid handler
  onChartsReordered(newOrder: string[]): void {
    this.dashboardService.reorderChartsByIds(newOrder);
  }
}