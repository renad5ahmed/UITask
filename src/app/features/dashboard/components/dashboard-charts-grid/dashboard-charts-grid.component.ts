import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DashboardChartCardVm } from '../../../../core/models/dashboard.model';
import { CustomChartCardComponent } from '../custom-chart-card/custom-chart-card.component';

@Component({
  selector: 'app-dashboard-charts-grid',
  standalone: true,
  imports: [CommonModule, CustomChartCardComponent, ButtonModule, CardModule],
  templateUrl: './dashboard-charts-grid.component.html',
  styleUrl: './dashboard-charts-grid.component.scss',
})
export class DashboardChartsGridComponent {
  @Input() charts: DashboardChartCardVm[] = [];
  @Input() isBusy = false;
  @Output() addChartClick = new EventEmitter<void>();
  @Output() editClick = new EventEmitter<string>();
  @Output() deleteClick = new EventEmitter<string>();
  @Output() listViewClick = new EventEmitter<string>();
  @Output() reorderCharts = new EventEmitter<string[]>();

  readonly draggedChartId = signal<string | null>(null);
  readonly dragOverChartId = signal<string | null>(null);

  trackByChartId(_: number, chart: { id: string }): string {
    return chart.id;
  }

  onCardDragStart(chartId: string, event: DragEvent): void {
    this.draggedChartId.set(chartId);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', chartId);
    }
  }

  onCardDragOver(targetChartId: string, event: DragEvent): void {
    event.preventDefault();
    const draggedId = this.draggedChartId();
    if (draggedId && draggedId !== targetChartId) {
      this.dragOverChartId.set(targetChartId);
    }
  }

  onCardDrop(targetChartId: string, event: DragEvent): void {
    event.preventDefault();
    const draggedId = this.draggedChartId();
    if (!draggedId || draggedId === targetChartId) {
      this.clearDragState();
      return;
    }

    const currentIds = this.charts.map((chart) => chart.id);
    const fromIndex = currentIds.indexOf(draggedId);
    const toIndex = currentIds.indexOf(targetChartId);

    if (fromIndex === -1 || toIndex === -1) {
      this.clearDragState();
      return;
    }

    const newOrder = [...currentIds];
    const [movedId] = newOrder.splice(fromIndex, 1);
    newOrder.splice(toIndex, 0, movedId);

    this.reorderCharts.emit(newOrder);
    this.clearDragState();
  }

  onCardDragEnd(): void {
    this.clearDragState();
  }

  private clearDragState(): void {
    this.draggedChartId.set(null);
    this.dragOverChartId.set(null);
  }
}
