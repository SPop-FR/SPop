import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { TeamService } from './team.service';
import { AssignUsersDto, CreateTeamDto, TeamDay, TeamDto, UpdateTeamDto } from '../data/team.model';
import { environment } from '../../../../../environments/environment';

describe('TeamService', () => {
    let service: TeamService;
    let httpMock: HttpTestingController;

    const api = `${environment.apiUrl}/teams`;

    const teamDto: TeamDto = {
        id: 1,
        name: 'Équipe Nord',
        description: 'Équipe de maraude du nord',
        day: TeamDay.MONDAY,
        members: [
            {
                id: 10,
                email: 'jean@example.com',
                role: 'volunteer',
                first_name: 'Jean',
                last_name: 'Dupont'
            }
        ]
    };

    const secondTeamDto: TeamDto = {
        id: 2,
        name: 'Équipe Sud',
        description: null,
        day: TeamDay.FRIDAY,
        members: []
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                TeamService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        });

        service = TestBed.inject(TeamService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('getTeams', () => {
        it('should get and map teams', () => {
            let result: import('../data/team.model').Team[] = [];

            service.getTeams().subscribe(teams => {
                result = teams;
            });

            const request = httpMock.expectOne(api);

            expect(request.request.method).toBe('GET');

            request.flush([teamDto, secondTeamDto]);

            expect(result).toEqual([
                {
                    id: 1,
                    name: 'Équipe Nord',
                    description: 'Équipe de maraude du nord',
                    day: TeamDay.MONDAY,
                    members: [
                        {
                            id: 10,
                            email: 'jean@example.com',
                            role: 'volunteer',
                            firstName: 'Jean',
                            lastName: 'Dupont'
                        }
                    ]
                },
                {
                    id: 2,
                    name: 'Équipe Sud',
                    description: null,
                    day: TeamDay.FRIDAY,
                    members: []
                }
            ]);
        });
    });

    describe('getTeam', () => {
        it('should get and map a team', () => {
            let result: import('../data/team.model').Team | undefined;

            service.getTeam(1).subscribe(team => {
                result = team;
            });

            const request = httpMock.expectOne(`${api}/1`);

            expect(request.request.method).toBe('GET');

            request.flush(teamDto);

            expect(result).toEqual({
                id: 1,
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY,
                members: [
                    {
                        id: 10,
                        email: 'jean@example.com',
                        role: 'volunteer',
                        firstName: 'Jean',
                        lastName: 'Dupont'
                    }
                ]
            });
        });
    });

    describe('createTeam', () => {
        it('should create a team and map the response', () => {
            const dto: CreateTeamDto = {
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY
            };

            let result: import('../data/team.model').Team | undefined;

            service.createTeam(dto).subscribe(team => {
                result = team;
            });

            const request = httpMock.expectOne(api);

            expect(request.request.method).toBe('POST');
            expect(request.request.body).toEqual({
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY
            });

            request.flush(teamDto);

            expect(result).toEqual({
                id: 1,
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY,
                members: [
                    {
                        id: 10,
                        email: 'jean@example.com',
                        role: 'volunteer',
                        firstName: 'Jean',
                        lastName: 'Dupont'
                    }
                ]
            });
        });
    });

    describe('updateTeam', () => {
        it('should update a team and map the response', () => {
            const dto: UpdateTeamDto = {
                name: 'Équipe Sud',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            };

            let result: import('../data/team.model').Team | undefined;

            service.updateTeam(1, dto).subscribe(team => {
                result = team;
            });

            const request = httpMock.expectOne(`${api}/1`);

            expect(request.request.method).toBe('PUT');
            expect(request.request.body).toEqual({
                name: 'Équipe Sud',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            });

            request.flush(secondTeamDto);

            expect(result).toEqual({
                id: 2,
                name: 'Équipe Sud',
                description: null,
                day: TeamDay.FRIDAY,
                members: []
            });
        });
    });

    describe('deleteTeam', () => {
        it('should delete a team', () => {
            let result: void | null = null;

            service.deleteTeam(1).subscribe(value => {
                result = value;
            });

            const request = httpMock.expectOne(`${api}/1`);

            expect(request.request.method).toBe('DELETE');

            request.flush(null);

            expect(result).toBeNull();
        });
    });

    describe('assignUsers', () => {
        it('should assign users to a team', () => {
            const dto: AssignUsersDto = {
                userIds: [10, 11, 12]
            };

            let result: void | null = null;

            service.assignUsers(1, dto).subscribe(value => {
                result = value;
            });

            const request = httpMock.expectOne(
                `${api}/1/users/bulk`
            );

            expect(request.request.method).toBe('POST');
            expect(request.request.body).toEqual({
                user_ids: [10, 11, 12]
            });

            request.flush(null);

            expect(result).toBeNull();
        });
    });

    describe('removeUser', () => {
        it('should remove a user from a team', () => {
            let result: void | null = null;

            service.removeUser(1, 10).subscribe(value => {
                result = value;
            });

            const request = httpMock.expectOne(
                `${api}/1/users/10`
            );

            expect(request.request.method).toBe('DELETE');

            request.flush(null);

            expect(result).toBeNull();
        });
    });
});