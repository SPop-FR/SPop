import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { MaraudeAdminComponent } from './maraude-admin';
import { MaraudeStore } from '../../data/maraude.store';
import { TeamStore } from '../../../teams/data/team.store';
import { Maraude } from '../../data/maraude.model';

describe('MaraudeAdminComponent', () => {
    let component: MaraudeAdminComponent;
    let fixture: ComponentFixture<MaraudeAdminComponent>;

    const maraudes = signal<Maraude[]>([]);

    const maraudeStoreMock = {
        maraudes,
        sortedMaraudes: signal<Maraude[]>([]),
        isLoading: signal(false),
        error: signal<string | null>(null),
        isSubmitting: signal(false),
        createMaraude: vi.fn(() => Promise.resolve(true))
    };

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

    const teamStoreMock = {
        teams
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MaraudeAdminComponent],
            providers: [
                {
                    provide: MaraudeStore,
                    useValue: maraudeStoreMock
                },
                {
                    provide: TeamStore,
                    useValue: teamStoreMock
                }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(MaraudeAdminComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('openCreate', () => {
        it('should reset the selected maraude', () => {
            const maraude: Maraude = {
                id: 100,
                teamId: 1,
                plannedDate: '2026-09-15',
                briefNotes: 'Brief existant',
                participants: []
            };

            component.selectedMaraude.set(maraude);

            component.openCreate();

            expect(component.selectedMaraude()).toBeNull();
        });
    });

    describe('submitMaraude', () => {
        it('should create the maraude successfully', async () => {
            const data = {
                teamId: 1,
                plannedDate: '2026-09-15',
                briefNotes: 'Nouveau brief',
                participantIds: [10, 20]
            };

            await component.submitMaraude(data);

            expect(maraudeStoreMock.createMaraude)
                .toHaveBeenCalledWith(data);

            expect(maraudeStoreMock.createMaraude)
                .toHaveBeenCalledOnce();

            expect(component.selectedMaraude()).toBeNull();
        });

        it('should not reset the selection when creation fails', async () => {
            const existingMaraude: Maraude = {
                id: 100,
                teamId: 1,
                plannedDate: '2026-09-15',
                briefNotes: 'Brief existant',
                participants: []
            };

            component.selectedMaraude.set(existingMaraude);

            maraudeStoreMock.createMaraude.mockResolvedValueOnce(false);

            await component.submitMaraude({
                teamId: 1,
                plannedDate: '2026-09-20',
                briefNotes: null,
                participantIds: []
            });

            expect(component.selectedMaraude()).toEqual(existingMaraude);
        });
    });

    describe('getTeamName', () => {
        it('should return the team name', () => {
            expect(component.getTeamName(1))
                .toBe('Équipe Nord');
        });

        it('should return a fallback when the team does not exist', () => {
            expect(component.getTeamName(999))
                .toBe('Équipe inconnue');
        });
    });
});