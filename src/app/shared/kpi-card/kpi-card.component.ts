import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CardModule, TagModule, CommonModule],
  templateUrl: './kpi-card.component.html',
})
export class KpiCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: string | number;

  @Input() trendType='';
  @Input() trendText?: string;

  @Input() hintText?: string;
  get tagSeverity(): 'success' | 'danger' | 'warning'{
    if (this.trendType === 'up') return 'success';
    if (this.trendType === 'down') return 'danger';
    return 'warning';
  }

  get trendIcon() {
    if (!this.trendType) return;
    return this.trendType === 'up' ? 'pi pi-arrow-up' : 'pi pi-arrow-down';
  }
}