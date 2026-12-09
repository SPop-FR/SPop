import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

import { TeamService } from '../services/team.service';
import { AssignUsersDto, CreateTeamDto, Team, TeamDay, UpdateTeamDto } from './team.model';

@Injectable({ providedIn: 'root' })
export class TeamStore {
    private readonly teamService = inject(TeamService);
    readonly error = signal<string | null>(null);
    readonly isSubmitting = signal(false);

    private readonly teamsResource = rxResource({
        stream: () => this.teamService.getTeams(), defaultValue: []
    });

    readonly teams = this.teamsResource.value;

    readonly isLoading =
        this.teamsResource.isLoading;


    readonly sortedTeams = computed(() => {
        const dayOrder: TeamDay[] = [
            TeamDay.MONDAY,
            TeamDay.TUESDAY,
            TeamDay.WEDNESDAY,
            TeamDay.THURSDAY,
            TeamDay.FRIDAY,
            TeamDay.SATURDAY,
            TeamDay.SUNDAY
        ];

        const order = new Map(
            dayOrder.map((day, index) => [day, index])
        );

        return [...this.teams()].sort(
            (a, b) =>
                (order.get(a.day) ?? 0) -
                (order.get(b.day) ?? 0)
        );
    });

    reload(): void {
        this.teamsResource.reload();
    }

    async createTeam(dto: CreateTeamDto): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(this.teamService.createTeam(dto));

            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);
            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async updateTeam(id: string, dto: UpdateTeamDto): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(this.teamService.updateTeam(id, dto));
            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);

            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async deleteTeam(id: string): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(this.teamService.deleteTeam(id));
            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);

            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async assignUsers(
        teamId: string,
        dto: AssignUsersDto
    ): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.teamService.assignUsers(
                    teamId,
                    dto
                )
            );

            this.reload();
            return true;
        } catch (err) {
            this.handleError(err);
            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async removeUser(teamId: string, userId: string): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.teamService.removeUser(
                    teamId,
                    userId
                )
            );
            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);

            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    private handleError(err: unknown): void {
        if (err instanceof HttpErrorResponse) {
            switch (err.status) {
                case 422:
                    this.error.set('Données invalides.');
                    break;

                case 403:
                    this.error.set('Vous n’avez pas les permissions nécessaires.');
                    break;

                case 404:
                    this.error.set('Équipe ou utilisateur introuvable.');
                    break;

                case 409:
                    this.error.set('Cette équipe ou cette association existe déjà.');
                    break;

                default:
                    this.error.set('Une erreur est survenue.');
            }
        } else {
            this.error.set('Erreur réseau ou inconnue.');
        }
    }
}