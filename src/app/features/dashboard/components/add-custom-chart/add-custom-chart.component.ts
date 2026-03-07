import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  ChartRange,
  CreateCustomChart,
  CustomChart,
  RoomOption,
  SensorType,
  SensorTypeOption,
} from '../../../../core/models/dashboard.model';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { ChipsModule } from 'primeng/chips';

type RangeFormGroup = FormGroup<{
  name: FormControl<string>;
  from: FormControl<number | null>;
  to: FormControl<number | null>;
  color: FormControl<string>;
}>;

type CustomChartForm = FormGroup<{
  name: FormControl<string>;
  sensorType: FormControl<SensorType | null>;
  roomIds: FormControl<string[]>;
  ranges: FormArray<RangeFormGroup>;
}>;
@Component({
  selector: 'app-add-custom-chart',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    MultiSelectModule,
    DropdownModule,
    InputNumberModule,
    MessageModule,
    TableModule,
    ChipsModule,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './add-custom-chart.component.html',
  styleUrl: './add-custom-chart.component.scss',
})
export class AddCustomChartComponent implements OnChanges {
  private readonly dashboardService = inject(DashboardService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  @Input({ required: true }) visible = true;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() saveChart = new EventEmitter<CreateCustomChart>();
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() chartToEdit: CustomChart | null = null;
  @Output() editChart = new EventEmitter<CustomChart>();

  readonly maxVisibleChips = 4;
  readonly roomOptions = this.dashboardService.roomOptions;
  readonly defaultRanges: ChartRange[] = [
    { name: 'Cold', from: 0, to: 18, color: '#7DD3FC' },
    { name: 'Normal', from: 18, to: 26, color: '#4ADE80' },
    { name: 'Hot', from: 26, to: 50, color: '#FB923C' },
  ];

  /* reactive form */
  form: CustomChartForm = this.fb.group({
    name: this.fb.control<string>('', Validators.required),
    sensorType: this.fb.control<SensorType | null>(null, Validators.required),
    roomIds: this.fb.control<string[]>([], Validators.required),
    ranges: this.fb.array<RangeFormGroup>([], Validators.required),
  }) as CustomChartForm;

  get rangesArray(): FormArray<RangeFormGroup> {
    return this.form.get('ranges') as FormArray<RangeFormGroup>;
  }

  get selectedRoomsCount(): number {
    return (this.form.get('roomIds')?.value || []).length;
  }

  get sensorTypeOptions(): SensorTypeOption[] {
    const selectedIds: string[] = this.form.get('roomIds')?.value || [];
    const rooms = this.roomOptions();
    if (!selectedIds.length) return [];
    const selectedRooms = rooms.filter((room) =>
      selectedIds.includes(room.value),
    );
    if (!selectedRooms.length) return [];
    const sensorGroups = selectedRooms.map((room) => room.sensors);
    const sharedSensorTypes = sensorGroups.reduce((acc, current) =>
      acc.filter((type) => current.includes(type)),
    );
    return [...new Set(sharedSensorTypes)].map((type) => ({
      label: this.dashboardService.getSensorLabel(type),
      value: type,
    }));
  }

  get rangeValidationMessage(): string {
    const ranges = this.rangesArray.value as ChartRange[];
    const names = ranges
      .map((range) => range.name.trim().toLowerCase())
      .filter(Boolean);
    if (new Set(names).size !== names.length) {
      return 'Range names must be unique within this chart.';
    }
    const normalized = ranges
      .map((range) => ({ from: Number(range.from), to: Number(range.to) }))
      .sort((a, b) => a.from - b.from);
    for (const range of normalized) {
      if (range.from >= range.to) {
        return 'Each range must have a valid interval where FROM is less than TO.';
      }
    }
    for (let i = 0; i < normalized.length - 1; i++) {
      if (normalized[i].to > normalized[i + 1].from) {
        return 'Ranges must not overlap.';
      }
    }
    return '';
  }

  get chartNameValidationMessage(): string {
    const name: string = this.form.get('name')?.value?.trim() || '';
    if (!name) return '';
    const excludeId = this.mode === 'edit' ? this.chartToEdit?.id : undefined;
    if (this.dashboardService.isChartNameTaken(name, excludeId)) {
      return 'Chart name must be unique.';
    }
    return '';
  }

  get isSaveDisabled(): boolean {
    return (
      this.form.invalid ||
      !!this.rangeValidationMessage ||
      !!this.chartNameValidationMessage
    );
  }

  get dialogTitle(): string {
    return this.mode === 'edit' ? 'Edit Custom Chart' : 'Add Custom Chart';
  }

  get submitLabel(): string {
    return this.mode === 'edit' ? 'Save Changes' : 'Save Chart';
  }

  constructor() {
    // keep sensorType in sync if room selection changes
    this.form
      .get('roomIds')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const available = this.sensorTypeOptions.map((o) => o.value);
        const current = this.form.get('sensorType')?.value;
        if (current && !available.includes(current)) {
          this.form.get('sensorType')?.setValue(null);
        }
      });
  }
  ngOnChanges(changes: SimpleChanges): void {
    const becameVisible =
      !!changes['visible'] &&
      changes['visible'].currentValue === true &&
      changes['visible'].previousValue !== true;
    if (becameVisible) {
      this.initializeForm();
    }
  }

  private createRangeGroup(range?: ChartRange): RangeFormGroup {
    return this.fb.group({
      name: [range?.name ?? '', Validators.required],
      from: [range?.from ?? 0, Validators.required],
      to: [range?.to ?? 0, Validators.required],
      color: [range?.color ?? '#CBD5E1', Validators.required],
    }) as RangeFormGroup;
  }

  private initializeForm(): void {
    // clear existing ranges first
    this.rangesArray.clear();

    if (this.mode === 'edit' && this.chartToEdit) {
      this.form.patchValue({
        name: this.chartToEdit.name ?? '',
        sensorType: this.chartToEdit.sensorType ?? null,
        roomIds: [...(this.chartToEdit.roomIds ?? [])],
      });
      (this.chartToEdit.ranges ?? []).forEach((r) =>
        this.rangesArray.push(this.createRangeGroup(r)),
      );
    } else {
      this.resetForm();
    }
  }

  private resetForm(): void {
    this.form.reset({ name: '', sensorType: null, roomIds: [] });
    this.rangesArray.clear();
    this.defaultRanges.forEach((r) => this.rangesArray.push(this.createRangeGroup(r)));
  }

  trackByValue(_: number, room: RoomOption): string {
    return room.value;
  }

  removeSelectedRoom(roomId: string, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const ids: string[] = this.form.get('roomIds')?.value || [];
    this.form.get('roomIds')?.setValue(ids.filter((id) => id !== roomId));
  }

  close(): void {
    this.visibleChange.emit(false);
  }

  onHide(): void {
    this.close();
  }

  addRange(): void {
    this.rangesArray.push(this.createRangeGroup());
  }

  removeRange(index: number): void {
    this.rangesArray.removeAt(index);
  }

  save(): void {
    if (this.isSaveDisabled) return;

    const { name = '', sensorType, roomIds, ranges } = this.form.value as {
      name?: string;
      sensorType?: SensorType | null;
      roomIds?: string[];
      ranges?: unknown[];
    };

    const finalRanges = (ranges as ChartRange[]) || [];

    if (this.mode === 'edit' && this.chartToEdit) {
      const updatedChart: CustomChart = {
        ...this.chartToEdit,
        name: name.trim(),
        roomIds: [...(roomIds || [])],
        sensorType: sensorType as SensorType,
        ranges: this.cloneRanges(finalRanges),
      };
      this.editChart.emit(updatedChart);
      console.log(updatedChart);
      this.close();
      return;
    }

    const payload: CreateCustomChart = {
      name: name.trim(),
      roomIds: [...(roomIds || [])],
      sensorType: sensorType as SensorType,
      ranges: this.cloneRanges(finalRanges),
    };
    this.saveChart.emit(payload);
    this.close();
  }

  private cloneRanges(ranges: ChartRange[]): ChartRange[] {
    return ranges.map((range) => ({ ...range }));
  }
}