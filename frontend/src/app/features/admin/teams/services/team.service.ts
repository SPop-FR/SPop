import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';

import { AssignUsersDto, CreateTeamDto, Team, TeamDto, UpdateTeamDto } from '../data/team.model';

import { TeamMapper } from '../data/team.mapper';

@Injectable({ providedIn: 'root' })
export class TeamService {
    private readonly http = inject(HttpClient);

    private readonly api = `${environment.apiUrl}/teams`;

    getTeams(): Observable<Team[]> {
        return this.http
            .get<TeamDto[]>(this.api)
            .pipe(
                map(teams =>
                    teams.map(TeamMapper.toDomain)
                )
            );
    }

    getTeam(id: number): Observable<Team> {
        return this.http
            .get<TeamDto>(`${this.api}/${id}`)
            .pipe(
                map(TeamMapper.toDomain)
            );
    }

    createTeam(dto: CreateTeamDto): Observable<Team> {
        return this.http
            .post<TeamDto>(
                this.api,
                TeamMapper.toCreatePayload(dto)
            )
            .pipe(
                map(TeamMapper.toDomain)
            );
    }

    updateTeam(id: number, dto: UpdateTeamDto): Observable<Team> {
        return this.http
            .put<TeamDto>(
                `${this.api}/${id}`,
                TeamMapper.toUpdatePayload(dto)
            )
            .pipe(
                map(TeamMapper.toDomain)
            );
    }

    deleteTeam(id: number): Observable<void> {
        return this.http.delete<void>(
            `${this.api}/${id}`
        );
    }

    assignUsers(
        teamId: number,
        dto: AssignUsersDto
    ): Observable<void> {
        return this.http.post<void>(
            `${this.api}/${teamId}/users/bulk`,
            TeamMapper.toAssignUsersPayload(dto)
        );
    }

    removeUser(teamId: number, userId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.api}/${teamId}/users/${userId}`
        );
    }
}