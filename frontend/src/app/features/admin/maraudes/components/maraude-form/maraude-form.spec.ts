import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { MaraudeFormComponent } from './maraude-form';
import { TeamStore } from '../../../teams/data/team.store';
import { UserStore } from '../../../users/data/user.store';
import { User } from '../../../users/data/user.model';
import { Maraude } from '../../data/maraude.model';

describe('MaraudeFormComponent', () => {
    let component: MaraudeFormComponent;
    let fixture: ComponentFixture<MaraudeFormComponent>;

    const teams = signal([
        {
            id: 1,
            name: 'Équipe Nord',
            description: 'Maraudes du secteur Nord'
        },
        {
            id: 2,
            name: 'Équipe Sud',
            description: 'Maraudes du secteur Sud'
        }
    ]);

    const users = signal<User[]>([
        {
            id: 10,
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'jean@example.com'
        } as User,
        {
            id: 20,
            firstName: 'Marie',
            lastName: 'Martin',
            email: 'marie@example.com'
        } as User
    ]);

    const teamStoreMock = {
        teams,
        sortedTeams: signal(teams())
    };

    const userStoreMock = {
        users
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MaraudeFormComponent],
            providers: [
                {
                    provide: TeamStore,
                    useValue: teamStoreMock
                },
                {
                    provide: UserStore,
                    useValue: userStoreMock
                }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(MaraudeFormComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with an empty form', () => {
        expect(component.form.getRawValue()).toEqual({
            plannedDate: '',
            briefNotes: ''
        });

        expect(component.selectedTeam()).toBeNull();
        expect(component.selectedUsers()).toEqual([]);
    });

    it('should mark the date as invalid when it is empty', () => {
        expect(component.form.controls.plannedDate.invalid).toBe(true);
    });

    it('should not submit when no team is selected', () => {
        const submitSpy = vi.fn();

        component.submitMaraude.subscribe(submitSpy);

        component.form.controls.plannedDate.setValue('2026-09-15');

        component.submit();

        expect(component.teamError()).toBe(true);
        expect(submitSpy).not.toHaveBeenCalled();
    });

    it('should expose the selected team name', () => {
        component.selectedTeam.set(1);

        expect(component.selectedTeamName()).toBe('Équipe Nord');
    });

    it('should return null when the selected team does not exist', () => {
        component.selectedTeam.set(999);

        expect(component.selectedTeamName()).toBeNull();
    });

    it('should emit the correct DTO when the form is valid', () => {
        const submitSpy = vi.fn();

        component.submitMaraude.subscribe(submitSpy);

        component.selectedTeam.set(1);
        component.selectedUsers.set([
            users()[0],
            users()[1]
        ]);

        component.form.setValue({
            plannedDate: '2026-09-15',
            briefNotes: 'Prévoir des couvertures et des boissons.'
        });

        component.submit();

        expect(component.teamError()).toBe(false);

        expect(submitSpy).toHaveBeenCalledOnce();
        expect(submitSpy).toHaveBeenCalledWith({
            teamId: 1,
            plannedDate: '2026-09-15',
            briefNotes: 'Prévoir des couvertures et des boissons.',
            participantIds: [10, 20]
        });
    });

    it('should convert an empty brief to null', () => {
        const submitSpy = vi.fn();

        component.submitMaraude.subscribe(submitSpy);

        component.selectedTeam.set(1);

        component.form.setValue({
            plannedDate: '2026-09-15',
            briefNotes: '   '
        });

        component.submit();

        expect(submitSpy).toHaveBeenCalledWith({
            teamId: 1,
            plannedDate: '2026-09-15',
            briefNotes: null,
            participantIds: []
        });
    });

    it('should load an existing maraude', () => {
        const maraude: Maraude = {
            id: 100,
            teamId: 2,
            plannedDate: '2026-09-20',
            briefNotes: 'Brief existant',
            participants: [
                {
                    userId: 20,
                    isLeader: false
                }
            ]
        };

        fixture.componentRef.setInput('maraude', maraude);
        fixture.detectChanges();

        expect(component.form.getRawValue()).toEqual({
            plannedDate: '2026-09-20',
            briefNotes: 'Brief existant'
        });

        expect(component.selectedTeam()).toBe(2);
        expect(component.selectedUsers()).toEqual([
            users()[1]
        ]);
    });

    it('should reset the form when the maraude input becomes null', () => {
        const maraude: Maraude = {
            id: 100,
            teamId: 2,
            plannedDate: '2026-09-20',
            briefNotes: 'Brief existant',
            participants: [
                {
                    userId: 20,
                    isLeader: false
                }
            ]
        };

        fixture.componentRef.setInput('maraude', maraude);
        fixture.detectChanges();

        fixture.componentRef.setInput('maraude', null);
        fixture.detectChanges();

        expect(component.form.getRawValue()).toEqual({
            plannedDate: '',
            briefNotes: ''
        });

        expect(component.selectedTeam()).toBeNull();
        expect(component.selectedUsers()).toEqual([]);
    });
});