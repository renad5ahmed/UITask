import { Injectable, signal } from '@angular/core';
import { CustomChart } from '../models/dashboard.model';

type ChartDialogMode = 'add' | 'edit';

@Injectable({ providedIn: 'root' })
export class ChartDialogService {
  readonly isChartDialogVisible = signal(false);
  readonly chartDialogMode = signal<ChartDialogMode>('add');
  readonly selectedChartForForm = signal<CustomChart | null>(null);

  readonly showDeleteDialog = signal(false);
  readonly selectedChartForDelete = signal<CustomChart | null>(null);

  readonly showListViewDialog = signal(false);
  readonly selectedChartForListView = signal<CustomChart | null>(null);

  openAddDialog(): void {
    this.chartDialogMode.set('add');
    this.selectedChartForForm.set(null);
    this.isChartDialogVisible.set(true);
  }

  openEditDialog(chart: CustomChart): void {
    this.chartDialogMode.set('edit');
    this.selectedChartForForm.set(chart);
    this.isChartDialogVisible.set(true);
  }

  closeChartDialog(): void {
    this.isChartDialogVisible.set(false);
    this.chartDialogMode.set('add');
    this.selectedChartForForm.set(null);
  }

  openDeleteDialog(chart: CustomChart): void {
    this.selectedChartForDelete.set(chart);
    this.showDeleteDialog.set(true);
  }

  closeDeleteDialog(): void {
    this.showDeleteDialog.set(false);
    this.selectedChartForDelete.set(null);
  }

  openListViewDialog(chart: CustomChart): void {
    this.selectedChartForListView.set(chart);
    this.showListViewDialog.set(true);
  }

  closeListViewDialog(): void {
    this.showListViewDialog.set(false);
    this.selectedChartForListView.set(null);
  }
}
