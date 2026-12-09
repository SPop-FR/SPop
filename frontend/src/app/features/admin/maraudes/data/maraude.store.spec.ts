import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { MaraudeStore } from './maraude.store';
import { MaraudeService } from '../services/maraude.service';
import { CreateMaraudeDto } from './maraude.model';

describe('MaraudeStore', () => {
    let store: MaraudeStore;
    let maraudeServiceMock: {
        getMaraudes: ReturnType<typeof vi.fn>;
        createMaraude: ReturnType<typeof vi.fn>;
    };

    const maraudes = [
        {
            id: '00000000-0000-0000-0000-000000000001',
            teamId: '00000000-0000-0000-0000-000000000010',
            plannedDate: '2026-09-15',
            briefNotes: 'Premier brief',
            participants: []
        },
        {
            id: '00000000-0000-0000-0000-000000000002',
            teamId: '00000000-0000-0000-0000-000000000020',
            plannedDate: '2026-09-10',
            briefNotes: 'Deuxième brief',
            participants: []
        }
    ];

    const createDto: CreateMaraudeDto = {
        teamId: '00000000-0000-0000-0000-000000000010',
        plannedDate: '2026-09-20',
        briefNotes: 'Nouveau brief',
        participantIds: ['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002']
    };

    beforeEach(() => {
        maraudeServiceMock = {
            getMaraudes: vi.fn(() => of(maraudes)),
            createMaraude: vi.fn(() => of(maraudes[0]))
        };

        TestBed.configureTestingModule({
            providers: [
                MaraudeStore,
                {
                    provide: MaraudeService,
                    useValue: maraudeServiceMock
                }
            ]
        });

        store = TestBed.inject(MaraudeStore);
        TestBed.tick();
    });

    describe('initial state', () => {
        it('should load maraudes from the service', () => {
            expect(maraudeServiceMock.getMaraudes).toHaveBeenCalledOnce();
            expect(store.maraudes()).toEqual(maraudes);
        });

        it('should sort maraudes by planned date', () => {
            expect(store.sortedMaraudes().map(maraude => maraude.id))
                .toEqual([
                    '00000000-0000-0000-0000-000000000002',
                    '00000000-0000-0000-0000-000000000001'
                ]);
        });

        it('should start with no error and no submission in progress', () => {
            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('createMaraude', () => {
        it('should create a maraude successfully and reload the list', async () => {
            const result = await store.createMaraude(createDto);

            expect(result).toBe(true);

            expect(maraudeServiceMock.createMaraude)
                .toHaveBeenCalledOnce();

            expect(maraudeServiceMock.createMaraude)
                .toHaveBeenCalledWith(createDto);

            TestBed.tick();

            expect(maraudeServiceMock.getMaraudes)
                .toHaveBeenCalledTimes(2);

            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should set the submitting state while creating', async () => {
            let resolveRequest!: (value: unknown) => void;

            maraudeServiceMock.createMaraude.mockReturnValue(
                new Promise(resolve => {
                    resolveRequest = resolve;
                })
            );

            const request = store.createMaraude(createDto);

            expect(store.isSubmitting()).toBe(true);

            resolveRequest(maraudes[0]);

            await request;

            expect(store.isSubmitting()).toBe(false);
        });

        it('should clear a previous error before creating', async () => {
            maraudeServiceMock.createMaraude.mockReturnValue(
                throwError(() => new HttpErrorResponse({ status: 500 }))
            );

            await store.createMaraude(createDto);

            expect(store.error()).toBe('Une erreur est survenue.');

            maraudeServiceMock.createMaraude.mockReturnValue(
                of(maraudes[0])
            );

            await store.createMaraude(createDto);

            expect(store.error()).toBeNull();
        });
    });

    describe('error handling', () => {
        it.each([
            [404, 'Équipe, parcours ou utilisateur introuvable.'],
            [422, 'Données invalides.'],
            [403, 'Vous n’avez pas les permissions nécessaires.'],
            [500, 'Une erreur est survenue.']
        ])(
            'should map HTTP %s to the expected error message',
            async (status, expectedMessage) => {
                maraudeServiceMock.createMaraude.mockReturnValue(
                    throwError(
                        () => new HttpErrorResponse({ status })
                    )
                );

                const result = await store.createMaraude(createDto);

                expect(result).toBe(false);
                expect(store.error()).toBe(expectedMessage);
                expect(store.isSubmitting()).toBe(false);
            }
        );

        it('should handle unknown errors', async () => {
            maraudeServiceMock.createMaraude.mockReturnValue(
                throwError(() => new Error('Network error'))
            );

            const result = await store.createMaraude(createDto);

            expect(result).toBe(false);
            expect(store.error()).toBe('Erreur réseau ou inconnue.');
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('reload', () => {
        it('should reload maraudes from the service', () => {
            store.reload();

            TestBed.tick();

            expect(maraudeServiceMock.getMaraudes)
                .toHaveBeenCalledTimes(2);
        });
    });
});