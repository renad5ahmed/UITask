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

  // small pill (ex: ↑ 4.2%)
  @Input() trendType='';
  @Input() trendText?: string;

  // small text beside pill (ex: "vs last month")
  @Input() hintText?: string;
//"success" | "info" | "warning" | "danger" | "secondary" | "contrast"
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