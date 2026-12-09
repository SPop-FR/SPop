import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamFormComponent } from './team-form';
import { TeamDay, Team } from '../../data/team.model';

describe('TeamFormComponent', () => {
    let component: TeamFormComponent;
    let fixture: ComponentFixture<TeamFormComponent>;

    const team: Team = {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Équipe Nord',
        description: 'Équipe de maraude du nord',
        day: TeamDay.MONDAY,
        members: []
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TeamFormComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(TeamFormComponent);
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
                name: '',
                description: '',
                day: TeamDay.MONDAY
            });
        });

        it('should provide labels for every team day', () => {
            expect(component.teamDayLabels[TeamDay.MONDAY]).toBe('Lundi');
            expect(component.teamDayLabels[TeamDay.TUESDAY]).toBe('Mardi');
            expect(component.teamDayLabels[TeamDay.WEDNESDAY]).toBe('Mercredi');
            expect(component.teamDayLabels[TeamDay.THURSDAY]).toBe('Jeudi');
            expect(component.teamDayLabels[TeamDay.FRIDAY]).toBe('Vendredi');
            expect(component.teamDayLabels[TeamDay.SATURDAY]).toBe('Samedi');
            expect(component.teamDayLabels[TeamDay.SUNDAY]).toBe('Dimanche');
        });

        it('should convert a team day to its label', () => {
            expect(
                component.itemToString(TeamDay.MONDAY)
            ).toBe('Lundi');

            expect(
                component.itemToString(TeamDay.FRIDAY)
            ).toBe('Vendredi');
        });
    });

    describe('edit mode', () => {
        it('should enter edit mode when a team is provided', () => {
            fixture.componentRef.setInput('team', team);

            TestBed.tick();

            expect(component.isEditMode()).toBe(true);
        });

        it('should populate the form with the team values', () => {
            fixture.componentRef.setInput('team', team);

            TestBed.tick();

            expect(component.form.getRawValue()).toEqual({
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY
            });
        });

        it('should convert a null description to an empty string', () => {
            fixture.componentRef.setInput('team', {
                ...team,
                description: null
            });

            TestBed.tick();

            expect(component.form.getRawValue()).toEqual({
                name: 'Équipe Nord',
                description: '',
                day: TeamDay.MONDAY
            });
        });

        it('should reset the form when leaving edit mode', () => {
            fixture.componentRef.setInput('team', team);

            TestBed.tick();

            fixture.componentRef.setInput('team', null);

            TestBed.tick();

            expect(component.isEditMode()).toBe(false);

            expect(component.form.getRawValue()).toEqual({
                name: '',
                description: '',
                day: TeamDay.MONDAY
            });
        });
    });

    describe('validation', () => {
        it('should require a team name', () => {
            const control = component.form.controls.name;

            control.setValue('');

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a team name shorter than 2 characters', () => {
            const control = component.form.controls.name;

            control.setValue('A');

            expect(control.hasError('minlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should accept a team name with 2 characters', () => {
            const control = component.form.controls.name;

            control.setValue('AB');

            expect(control.hasError('minlength')).toBe(false);
        });

        it('should reject a team name longer than 100 characters', () => {
            const control = component.form.controls.name;

            control.setValue('A'.repeat(101));

            expect(control.hasError('maxlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should reject a description longer than 500 characters', () => {
            const control = component.form.controls.description;

            control.setValue('A'.repeat(501));

            expect(control.hasError('maxlength')).toBe(true);
            expect(control.invalid).toBe(true);
        });

        it('should require a team day', () => {
            const control = component.form.controls.day;

            control.setValue(null as never);

            expect(control.hasError('required')).toBe(true);
            expect(control.invalid).toBe(true);
        });
    });

    describe('onSubmit', () => {
        it('should not emit when the form is invalid', () => {
            const emitSpy = vi.spyOn(component.submitTeam, 'emit');
            const markAllAsTouchedSpy = vi.spyOn(
                component.form,
                'markAllAsTouched'
            );

            component.form.controls.name.setValue('');

            component.onSubmit();

            expect(markAllAsTouchedSpy).toHaveBeenCalledTimes(1);
            expect(emitSpy).not.toHaveBeenCalled();
        });

        it('should emit a create DTO', () => {
            const emitSpy = vi.spyOn(component.submitTeam, 'emit');

            component.form.setValue({
                name: 'Équipe Nord',
                description: 'Équipe de maraude',
                day: TeamDay.MONDAY
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                name: 'Équipe Nord',
                description: 'Équipe de maraude',
                day: TeamDay.MONDAY
            });
        });

        it('should emit null when the create description is empty', () => {
            const emitSpy = vi.spyOn(component.submitTeam, 'emit');

            component.form.setValue({
                name: 'Équipe Nord',
                description: '',
                day: TeamDay.MONDAY
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                name: 'Équipe Nord',
                description: null,
                day: TeamDay.MONDAY
            });
        });

        it('should emit an update DTO in edit mode', () => {
            const emitSpy = vi.spyOn(component.submitTeam, 'emit');

            fixture.componentRef.setInput('team', team);

            TestBed.tick();

            component.form.setValue({
                name: 'Équipe Nord modifiée',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            });

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                name: 'Équipe Nord modifiée',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            });
        });

        it('should emit null when the update description is empty', () => {
            const emitSpy = vi.spyOn(component.submitTeam, 'emit');

            fixture.componentRef.setInput('team', team);

            TestBed.tick();

            component.form.controls.description.setValue('');

            component.onSubmit();

            expect(emitSpy).toHaveBeenCalledWith({
                name: 'Équipe Nord',
                description: null,
                day: TeamDay.MONDAY
            });
        });
    });
});