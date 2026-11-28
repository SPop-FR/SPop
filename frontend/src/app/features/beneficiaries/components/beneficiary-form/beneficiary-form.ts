import { Component, effect, inject, input, output, signal } from '@angular/core';
import {
    NonNullableFormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';

import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryStatus,
    CreateBeneficiaryDto,
    Gender,
    UpdateBeneficiaryDto
} from '../../data/beneficiary.model';

export type BeneficiaryFormSubmit =
    | CreateBeneficiaryDto
    | UpdateBeneficiaryDto;

@Component({
    selector: 'app-beneficiary-form',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        HlmButtonImports,
        HlmInputImports,
        HlmLabelImports,
        HlmSelectImports
    ],
    templateUrl: './beneficiary-form.html',
    styleUrl: './beneficiary-form.scss'
})
export class BeneficiaryFormComponent {
    private readonly fb = inject(NonNullableFormBuilder);

    readonly beneficiary = input<Beneficiary | null>(null);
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
        [AgeRange.UNKNOWN]: 'Non renseigné'
    };

    readonly genderLabels: Record<Gender, string> = {
        [Gender.MALE]: 'Homme',
        [Gender.FEMALE]: 'Femme',
        [Gender.UNKNOWN]: 'Non renseigné'
    };

    readonly alertLevelLabels: Record<AlertLevel, string> = {
        [AlertLevel.NONE]: 'Aucune',
        [AlertLevel.LOW]: 'Faible',
        [AlertLevel.MEDIUM]: 'Moyenne',
        [AlertLevel.HIGH]: 'Élevée'
    };

    readonly statusLabels: Record<BeneficiaryStatus, string> = {
        [BeneficiaryStatus.ACTIVE]: 'Actif',
        [BeneficiaryStatus.INACTIVE]: 'Inactif'
    };

    readonly ageRangeToString = (ageRange: AgeRange): string =>
        this.ageRangeLabels[ageRange] ?? '';

    readonly genderToString = (gender: Gender): string =>
        this.genderLabels[gender] ?? '';

    readonly alertLevelToString = (level: AlertLevel): string =>
        this.alertLevelLabels[level] ?? '';

    readonly statusToString = (status: BeneficiaryStatus): string =>
        this.statusLabels[status] ?? '';

    readonly form = this.fb.group({
        firstName: [
            '',
            [
                Validators.required,
                Validators.minLength(2),
                Validators.maxLength(50)
            ]
        ],

        lastName: [
            '',
            [
                Validators.required,
                Validators.minLength(2),
                Validators.maxLength(50)
            ]
        ],

        ageRange: [
            AgeRange.UNKNOWN,
            Validators.required
        ],

        gender: [
            Gender.UNKNOWN,
            Validators.required
        ],

        usualLocation: [
            '',
            [
                Validators.required,
                Validators.minLength(2),
                Validators.maxLength(255)
            ]
        ],

        physicalDescription: [
            '',
            Validators.maxLength(1000)
        ],

        alertFlag: [
            AlertLevel.NONE,
            Validators.required
        ],

        status: [
            BeneficiaryStatus.ACTIVE,
            Validators.required
        ]
    });

    constructor() {
        effect(() => {
            const beneficiary = this.beneficiary();

            this.isEditMode.set(!!beneficiary);

            if (beneficiary) {
                this.form.patchValue({
                    firstName: beneficiary.firstName,
                    lastName: beneficiary.lastName,
                    ageRange: beneficiary.ageRange,
                    gender: beneficiary.gender,
                    usualLocation: beneficiary.usualLocation,
                    physicalDescription:
                        beneficiary.physicalDescription ?? '',
                    alertFlag: beneficiary.alertFlag,
                    status: beneficiary.status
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
                status: BeneficiaryStatus.ACTIVE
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
            const dto: UpdateBeneficiaryDto = {
                firstName: value.firstName,
                lastName: value.lastName,
                ageRange: value.ageRange,
                gender: value.gender,
                usualLocation: value.usualLocation,
                physicalDescription:
                    value.physicalDescription || null,
                alertFlag: value.alertFlag,
                status: value.status
            };

            this.submitBeneficiary.emit(dto);

            return;
        }

        const dto: CreateBeneficiaryDto = {
            firstName: value.firstName,
            lastName: value.lastName,
            ageRange: value.ageRange,
            gender: value.gender,
            usualLocation: value.usualLocation,
            physicalDescription:
                value.physicalDescription || null,
            alertFlag: value.alertFlag
        };

        this.submitBeneficiary.emit(dto);
    }
}