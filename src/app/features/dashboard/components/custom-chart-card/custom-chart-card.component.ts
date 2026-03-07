import {
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import {
  DonutChartComponent,
  DonutSegment,
} from '../../../../shared/donut-chart/donut-chart.component';
import { MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';
export interface DonutLegendItem {
  label: string;
  subLabel?: string;
  color: string;
  value: number;
}

@Component({
  selector: 'app-custom-chart-card',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    ChartModule,
    DonutChartComponent,
    MenuModule,
  ],
  templateUrl: './custom-chart-card.component.html',
  styleUrl: './custom-chart-card.component.scss',
})
export class CustomChartCardComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() showDragHandle = true;
  @Input({ required: true }) segments: DonutSegment[] = [];
  @Input() legend: DonutLegendItem[] = [];

  @Input() centerValue: number | string = '';
  @Input() centerLabel = 'rooms';

  @Input() size = 100;

  @Input() footerText = '';
  @Input() hasButton = true;
  @Input() roomStatus = false;
  @Input() showListView = true;
  @Input() hasData = true;
  @Input() rangesConfigured = true;
  @Input() emptyStateMessage = 'No rooms in any range right now.';
  @Input() lastUpdatedLabel = 'Waiting for live updates';

  @Output() menuClick = new EventEmitter<void>();
  @Output() listViewClick = new EventEmitter<void>();
  @Output() editClick = new EventEmitter<void>();
  @Output() deleteClick = new EventEmitter<void>();

  onListViewClick(event: Event): void {
    event.preventDefault();
    this.listViewClick.emit();
  }
  onEditClick(): void {
    this.editClick.emit();
  }

  onDeleteClick(): void {
    this.deleteClick.emit();
  }
  chartMenu: MenuItem[] = [
    {
      label: 'Edit Chart',
      icon: 'pi pi-pen-to-square',
      command: () => this.onEditClick(),
    },
    {
      label: 'Delete Chart',
      icon: 'pi pi-trash',
      command: () => this.onDeleteClick(),
    },
  ];
}
