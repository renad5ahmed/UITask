import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  ChartRange,
  CreateCustomChart,
  CustomChart,
  SensorType,
} from '../../core/models/dashboard.model';
import { DashboardService } from '../../core/services/dashboard.service';

 export type CustomChartForm = FormGroup<{
  name: FormControl<string>;
  sensorType: FormControl<SensorType | null>;
  roomIds: FormControl<string[]>;
  ranges: FormArray<FormGroup<{
    name: FormControl<string>;
    from: FormControl<number | null>;
    to: FormControl<number | null>;
    color: FormControl<string>;
  }>>;
}>;