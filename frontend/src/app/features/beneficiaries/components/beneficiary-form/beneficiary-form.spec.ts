import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BeneficiaryFormComponent } from './beneficiary-form';
import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryStatus,
    Gender
} from '../../data/beneficiary.model';

describe('BeneficiaryFormComponent', () => {
    let component: BeneficiaryFormComponent;
    let fixture: ComponentFixture<BeneficiaryFormComponent>;


    const beneficiary: Beneficiary = {
        id: '00000000-0000-0000-0000-000000000001',
        firstName: 'Jean',
        lastName: 'Dupont',
        ageRange: AgeRange.FROM_41_TO_60,
        gender: Gender.MALE,
        usualLocation: 'Gare du Nord',
        physicalDescription: 'Veste bleue et sac noir',
        alertFlag: AlertLevel.MEDIUM,
        status: BeneficiaryStatus.ACTIVE,
        createdAt: '2026-01-01T10:00:00Z',
        createdBy: '00000000-0000-0000-0000-000000000001',
        updatedAt: null,
        updatedBy: null
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [BeneficiaryFormComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(
            BeneficiaryFormComponent
        );

        component = fixture.componentInstance;

        fixture.detectChanges();
        TestBed.tick();
    });

    describe('initial state', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
        });

        it('should be in create mode initially', () => {
            expect(component.isEditMode()).toBe(false);
        });

        it('should initialize the form with default values', () => {
            expect(component.form.getRawValue()).toEqual({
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

        it('should provide labels for every age range', () => {
            expect(
                component.ageRangeLabels[AgeRange.UNDER_18]
            ).toBe('Moins de 18 ans');

            expect(
                component.ageRangeLabels[AgeRange.FROM_18_TO_25]
            ).toBe('18–25 ans');

            expect(
                component.ageRangeLabels[AgeRange.FROM_26_TO_40]
            ).toBe('26–40 ans');

            expect(
                component.ageRangeLabels[AgeRange.FROM_41_TO_60]
            ).toBe('41–60 ans');

            expect(
                component.ageRangeLabels[AgeRange.OVER_60]
            ).toBe('Plus de 60 ans');

            expect(
                component.ageRangeLabels[AgeRange.UNKNOWN]
            ).toBe('Non renseigné');
        });

        it('should provide labels for every gender', () => {
            expect(
                component.genderLabels[Gender.MALE]
            ).toBe('Homme');

            expect(
                component.genderLabels[Gender.FEMALE]
            ).toBe('Femme');

            expect(
                component.genderLabels[Gender.UNKNOWN]
            ).toBe('Non renseigné');
        });

        it('should provide labels for every alert level', () => {
            expect(
                component.alertLevelLabels[AlertLevel.NONE]
            ).toBe('Aucune');

            expect(
                component.alertLevelLabels[AlertLevel.LOW]
            ).toBe('Faible');

            expect(
                component.alertLevelLabels[AlertLevel.MEDIUM]
            ).toBe('Moyenne');

            expect(
                component.alertLevelLabels[AlertLevel.HIGH]
            ).toBe('Élevée');
        });

        it('should provide labels for every beneficiary status', () => {
            expect(
                component.statusLabels[
                BeneficiaryStatus.ACTIVE
                ]
            ).toBe('Actif');

            expect(
                component.statusLabels[
                BeneficiaryStatus.INACTIVE
                ]
            ).toBe('Inactif');
        });

        it('should convert age ranges to labels', () => {
            expect(
                component.ageRangeToString(
                    AgeRange.FROM_41_TO_60
                )
            ).toBe('41–60 ans');

            expect(
                component.ageRangeToString(
                    AgeRange.UNKNOWN
                )
            ).toBe('Non renseigné');
        });

        it('should convert genders to labels', () => {
            expect(
                component.genderToString(Gender.MALE)
            ).toBe('Homme');

            expect(
                component.genderToString(Gender.UNKNOWN)
            ).toBe('Non renseigné');
        });

        it('should convert alert levels to labels', () => {
            expect(
                component.alertLevelToString(
                    AlertLevel.NONE
                )
            ).toBe('Aucune');

            expect(
                component.alertLevelToString(
                    AlertLevel.HIGH
                )
            ).toBe('Élevée');
        });

        it('should convert statuses to labels', () => {
            expect(
                component.statusToString(
                    BeneficiaryStatus.ACTIVE
                )
            ).toBe('Actif');

            expect(
                component.statusToString(
                    BeneficiaryStatus.INACTIVE
                )
            ).toBe('Inactif');
        });
    });

    describe('edit mode', () => {
        it('should enter edit mode when a beneficiary is provided', () => {
            fixture.componentRef.setInput(
                'beneficiary',
                beneficiary
            );

            TestBed.tick();

            expect(component.isEditMode()).toBe(true);
        });

        it('should populate the form with beneficiary values', () => {
            fixture.componentRef.setInput(
                'beneficiary',
                beneficiary
            );

            TestBed.tick();

            expect(component.form.getRawValue()).toEqual({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription:
                    'Veste bleue et sac noir',
                alertFlag: AlertLevel.MEDIUM,
                status: BeneficiaryStatus.ACTIVE
            });
        });

        it('should preserve unknown enum values', () => {
            fixture.componentRef.setInput(
                'beneficiary',
                {
                    ...beneficiary,
                    ageRange: AgeRange.UNKNOWN,
                    gender: Gender.UNKNOWN
                }
            );

            TestBed.tick();

            expect(component.form.getRawValue()).toEqual({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Gare du Nord',
                physicalDescription:
                    'Veste bleue et sac noir',
                alertFlag: AlertLevel.MEDIUM,
                status: BeneficiaryStatus.ACTIVE
            });
        });

        it('should convert null physical description to an empty string', () => {
            fixture.componentRef.setInput(
                'beneficiary',
                {
                    ...beneficiary,
                    physicalDescription: null
                }
            );

            TestBed.tick();

            expect(component.form.getRawValue()).toEqual({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription: '',
                alertFlag: AlertLevel.MEDIUM,
                status: BeneficiaryStatus.ACTIVE
            });
        });

        it('should reset the form when leaving edit mode', () => {
            fixture.componentRef.setInput(
                'beneficiary',
                beneficiary
            );

            TestBed.tick();

            fixture.componentRef.setInput(
                'beneficiary',
                null
            );

            TestBed.tick();

            expect(component.isEditMode()).toBe(false);

            expect(component.form.getRawValue()).toEqual({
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
    });

    describe('validation', () => {
        it('should require a first name', () => {
            const control = component.form.controls.firstName;

            control.setValue('');

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a first name shorter than 2 characters', () => {
            const control = component.form.controls.firstName;

            control.setValue('A');

            expect(control.hasError('minlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a first name longer than 50 characters', () => {
            const control = component.form.controls.firstName;

            control.setValue('A'.repeat(51));

            expect(control.hasError('maxlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require a last name', () => {
            const control = component.form.controls.lastName;

            control.setValue('');

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a last name shorter than 2 characters', () => {
            const control = component.form.controls.lastName;

            control.setValue('A');

            expect(control.hasError('minlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a last name longer than 50 characters', () => {
            const control = component.form.controls.lastName;

            control.setValue('A'.repeat(51));

            expect(control.hasError('maxlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require an age range', () => {
            const control = component.form.controls.ageRange;

            control.setValue(null as never);

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require a gender', () => {
            const control = component.form.controls.gender;

            control.setValue(null as never);

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require the usual location', () => {
            const control =
                component.form.controls.usualLocation;

            control.setValue('');

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a usual location shorter than 2 characters', () => {
            const control =
                component.form.controls.usualLocation;

            control.setValue('A');

            expect(control.hasError('minlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a usual location longer than 255 characters', () => {
            const control =
                component.form.controls.usualLocation;

            control.setValue('A'.repeat(256));

            expect(control.hasError('maxlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a physical description longer than 1000 characters', () => {
            const control =
                component.form.controls.physicalDescription;

            control.setValue('A'.repeat(1001));

            expect(control.hasError('maxlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require an alert level', () => {
            const control =
                component.form.controls.alertFlag;

            control.setValue(null as never);

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require a status', () => {
            const control =
                component.form.controls.status;

            control.setValue(null as never);

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });
    });

    describe('onSubmit', () => {
        it('should not emit when the form is invalid', () => {
            const emitSpy = vi.spyOn(
                component.submitBeneficiary,
                'emit'
            );

            const markAllAsTouchedSpy = vi.spyOn(
                component.form,
                'markAllAsTouched'
            );

            component.form.controls.firstName.setValue('');

            component.onSubmit();

            expect(markAllAsTouchedSpy).toHaveBeenCalledTimes(1);
            expect(emitSpy).not.toHaveBeenCalled();
        });

        it('should emit a create DTO', () => {
            const emitSpy = vi.spyOn(
                component.submitBeneficiary,
                'emit'
            );

            component.form.setValue({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription: 'Veste bleue',
                alertFlag: AlertLevel.MEDIUM,
                status: BeneficiaryStatus.ACTIVE
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription: 'Veste bleue',
                alertFlag: AlertLevel.MEDIUM
            });
        });

        it('should convert empty physical description to null', () => {
            const emitSpy = vi.spyOn(
                component.submitBeneficiary,
                'emit'
            );

            component.form.setValue({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Gare du Nord',
                physicalDescription: '',
                alertFlag: AlertLevel.NONE,
                status: BeneficiaryStatus.ACTIVE
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Gare du Nord',
                physicalDescription: null,
                alertFlag: AlertLevel.NONE
            });
        });

        it('should emit an update DTO in edit mode', () => {
            const emitSpy = vi.spyOn(
                component.submitBeneficiary,
                'emit'
            );

            fixture.componentRef.setInput(
                'beneficiary',
                beneficiary
            );

            TestBed.tick();

            component.form.setValue({
                firstName: 'Jean',
                lastName: 'Dupont modifié',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Sud',
                physicalDescription:
                    'Nouvelle description',
                alertFlag: AlertLevel.LOW,
                status: BeneficiaryStatus.INACTIVE
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                firstName: 'Jean',
                lastName: 'Dupont modifié',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Sud',
                physicalDescription:
                    'Nouvelle description',
                alertFlag: AlertLevel.LOW,
                status: BeneficiaryStatus.INACTIVE
            });
        });

        it('should convert empty physical description to null in update mode', () => {
            const emitSpy = vi.spyOn(
                component.submitBeneficiary,
                'emit'
            );

            fixture.componentRef.setInput(
                'beneficiary',
                beneficiary
            );

            TestBed.tick();

            component.form.setValue({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Gare du Nord',
                physicalDescription: '',
                alertFlag: AlertLevel.NONE,
                status: BeneficiaryStatus.ACTIVE
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Gare du Nord',
                physicalDescription: null,
                alertFlag: AlertLevel.NONE,
                status: BeneficiaryStatus.ACTIVE
            });
        });
    });


});
