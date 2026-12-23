import { Component, effect, inject, input, output, signal } from '@angular/core';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import {
  AgeRange,
  AlertLevel,
  BeneficiaryCreate,
  BeneficiaryResponse,
  BeneficiaryStatus,
  BeneficiaryUpdate,
  Gender,
} from '@/client';

export type BeneficiaryFormSubmit = BeneficiaryCreate | BeneficiaryUpdate;

@Component({
  selector: 'app-beneficiary-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSelectImports,
  ],
  templateUrl: './beneficiary-form.html',
  styleUrl: './beneficiary-form.scss',
})
export class BeneficiaryFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly beneficiary = input<BeneficiaryResponse | null>(null);
  readonly error = input<string | null>(null);
  readonly isSubmitting = input(false);

  readonly submitBeneficiary = output<BeneficiaryFormSubmit>();

  readonly isEditMode = signal(false);

  readonly AgeRange = AgeRange;
  readonly AlertLevel = AlertLevel;
  readonly Gender = Gender;
  readonly BeneficiaryStatus = BeneficiaryStatus;

  readonly ageRangeLabels: Record<AgeRange, string> = {
    [AgeRange.UNDER_18]: 'Moins de 18 ans',
    [AgeRange.FROM_18_TO_25]: '18–25 ans',
    [AgeRange.FROM_26_TO_40]: '26–40 ans',
    [AgeRange.FROM_41_TO_60]: '41–60 ans',
    [AgeRange.OVER_60]: 'Plus de 60 ans',
    [AgeRange.UNKNOWN]: 'Non renseigné',
  };

  readonly genderLabels: Record<Gender, string> = {
    [Gender.MALE]: 'Homme',
    [Gender.FEMALE]: 'Femme',
    [Gender.UNKNOWN]: 'Non renseigné',
  };

  readonly alertLevelLabels: Record<AlertLevel, string> = {
    [AlertLevel.NONE]: 'Aucune',
    [AlertLevel.LOW]: 'Faible',
    [AlertLevel.MEDIUM]: 'Moyenne',
    [AlertLevel.HIGH]: 'Élevée',
  };

  readonly statusLabels: Record<BeneficiaryStatus, string> = {
    [BeneficiaryStatus.ACTIVE]: 'Actif',
    [BeneficiaryStatus.INACTIVE]: 'Inactif',
  };

  readonly ageRangeToString = (ageRange: AgeRange): string => this.ageRangeLabels[ageRange] ?? '';

  readonly genderToString = (gender: Gender): string => this.genderLabels[gender] ?? '';

  readonly alertLevelToString = (level: AlertLevel): string => this.alertLevelLabels[level] ?? '';

  readonly statusToString = (status: BeneficiaryStatus): string => this.statusLabels[status] ?? '';

  readonly form = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],

    lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],

    ageRange: new FormControl<AgeRange>(AgeRange.UNKNOWN, {
      nonNullable: true,
      validators: Validators.required,
    }),

    gender: new FormControl<Gender>(Gender.UNKNOWN, {
      nonNullable: true,
      validators: Validators.required,
    }),

    usualLocation: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(255)]],

    physicalDescription: ['', Validators.maxLength(1000)],

    alertFlag: new FormControl<AlertLevel>(AlertLevel.NONE, {
      nonNullable: true,
      validators: Validators.required,
    }),

    status: new FormControl<BeneficiaryStatus>(BeneficiaryStatus.ACTIVE, {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  constructor() {
    effect(() => {
      const beneficiary = this.beneficiary();

      this.isEditMode.set(!!beneficiary);

      if (beneficiary) {
        this.form.patchValue({
          firstName: beneficiary.firstname,
          lastName: beneficiary.lastname,
          ageRange: beneficiary.age_range as AgeRange,
          gender: beneficiary.gender as Gender,
          usualLocation: beneficiary.usual_location,
          physicalDescription: beneficiary.physical_description ?? '',
          alertFlag: beneficiary.alert_flag as AlertLevel,
          status: beneficiary.status,
        });

        return;
      }

      this.form.reset({
        firstName: '',
        lastName: '',
        ageRange: AgeRange.UNKNOWN,
        gender: Gender.UNKNOWN,
        usualLocation: '',
        physicalDescription: '',
        alertFlag: AlertLevel.NONE,
        status: BeneficiaryStatus.ACTIVE,
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    if (this.isEditMode()) {
      const dto: BeneficiaryUpdate = {
        firstname: value.firstName,
        lastname: value.lastName,
        age_range: value.ageRange,
        gender: value.gender,
        usual_location: value.usualLocation,
        physical_description: value.physicalDescription || null,
        alert_flag: value.alertFlag,
        status: value.status,
      };

      this.submitBeneficiary.emit(dto);

      return;
    }

    const dto: BeneficiaryCreate = {
      firstname: value.firstName,
      lastname: value.lastName,
      age_range: value.ageRange,
      gender: value.gender,
      usual_location: value.usualLocation,
      physical_description: value.physicalDescription || null,
      alert_flag: value.alertFlag,
    };

    this.submitBeneficiary.emit(dto);
  }
}
