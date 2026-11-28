import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { environment } from '../../../../../environments/environment';
import { MaraudeService } from './maraude.service';
import { CreateMaraudeDto, MaraudeDto } from '../data/maraude.model';

describe('MaraudeService', () => {
    let service: MaraudeService;
    let httpTesting: HttpTestingController;

    const apiUrl = `${environment.apiUrl}/maraudes`;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                MaraudeService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        });

        service = TestBed.inject(MaraudeService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
    });

    describe('getMaraudes', () => {
        it('should get maraudes and map the response to the domain model', () => {
            const response: MaraudeDto[] = [
                {
                    id: 1,
                    team_id: 10,
                    route_id: null,
                    planned_date: '2026-09-15',
                    brief_notes: 'Brief de la maraude',
                    participants: [
                        {
                            user_id: 42,
                            is_leader: true
                        }
                    ]
                }
            ];

            service.getMaraudes().subscribe(maraudes => {
                expect(maraudes).toEqual([
                    {
                        id: 1,
                        teamId: 10,
                        routeId: null,
                        plannedDate: '2026-09-15',
                        briefNotes: 'Brief de la maraude',
                        participants: [
                            {
                                userId: 42,
                                isLeader: true
                            }
                        ]
                    }
                ]);
            });

            const request = httpTesting.expectOne(apiUrl);

            expect(request.request.method).toBe('GET');

            request.flush(response);
        });

        it('should return an empty array when the API returns no maraudes', () => {
            service.getMaraudes().subscribe(maraudes => {
                expect(maraudes).toEqual([]);
            });

            const request = httpTesting.expectOne(apiUrl);

            expect(request.request.method).toBe('GET');

            request.flush([]);
        });
    });

    describe('createMaraude', () => {
        it('should create a maraude with the expected API payload', () => {
            const dto: CreateMaraudeDto = {
                teamId: 10,
                routeId: 20,
                plannedDate: '2026-09-15',
                briefNotes: 'Informations importantes',
                participantIds: [42, 43]
            };

            const response: MaraudeDto = {
                id: 1,
                team_id: 10,
                route_id: 20,
                planned_date: '2026-09-15',
                brief_notes: 'Informations importantes',
                participants: [
                    {
                        user_id: 42,
                        is_leader: false
                    },
                    {
                        user_id: 43,
                        is_leader: false
                    }
                ]
            };

            service.createMaraude(dto).subscribe(maraude => {
                expect(maraude).toEqual({
                    id: 1,
                    teamId: 10,
                    routeId: 20,
                    plannedDate: '2026-09-15',
                    briefNotes: 'Informations importantes',
                    participants: [
                        {
                            userId: 42,
                            isLeader: false
                        },
                        {
                            userId: 43,
                            isLeader: false
                        }
                    ]
                });
            });

            const request = httpTesting.expectOne(apiUrl);

            expect(request.request.method).toBe('POST');

            expect(request.request.body).toEqual({
                team_id: 10,
                route_id: 20,
                planned_date: '2026-09-15',
                brief_notes: 'Informations importantes',
                participant_ids: [42, 43]
            });

            request.flush(response);
        });

        it('should preserve null optional values when creating a maraude', () => {
            const dto: CreateMaraudeDto = {
                teamId: 10,
                routeId: null,
                plannedDate: '2026-09-15',
                briefNotes: null,
                participantIds: []
            };

            const response: MaraudeDto = {
                id: 1,
                team_id: 10,
                route_id: null,
                planned_date: '2026-09-15',
                brief_notes: null,
                participants: []
            };

            service.createMaraude(dto).subscribe(maraude => {
                expect(maraude).toEqual({
                    id: 1,
                    teamId: 10,
                    routeId: null,
                    plannedDate: '2026-09-15',
                    briefNotes: null,
                    participants: []
                });
            });

            const request = httpTesting.expectOne(apiUrl);

            expect(request.request.method).toBe('POST');

            expect(request.request.body).toEqual({
                team_id: 10,
                route_id: null,
                planned_date: '2026-09-15',
                brief_notes: null,
                participant_ids: []
            });

            request.flush(response);
        });
    });
});