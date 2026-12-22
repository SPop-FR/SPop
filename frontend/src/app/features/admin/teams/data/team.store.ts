import { computed, inject, Injectable, resource, signal } from '@angular/core';

import { TeamCreate, TeamsService, TeamUpdate, UsersAssign } from '@/client';
import { TeamDay } from './team.model';

@Injectable({ providedIn: 'root' })
export class TeamStore {
  private readonly teamsApi = inject(TeamsService);
  readonly error = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  private readonly teamsResource = resource({
    loader: async () => {
      const { data } = await this.teamsApi.readTeams();
      return data ?? [];
    },
    defaultValue: [],
  });

  readonly teams = this.teamsResource.value;

  readonly isLoading = this.teamsResource.isLoading;

  readonly sortedTeams = computed(() => {
    const dayOrder: TeamDay[] = [
      TeamDay.MONDAY,
      TeamDay.TUESDAY,
      TeamDay.WEDNESDAY,
      TeamDay.THURSDAY,
      TeamDay.FRIDAY,
      TeamDay.SATURDAY,
      TeamDay.SUNDAY,
    ];

    const order = new Map<string, number>(dayOrder.map((day, index) => [day, index]));

    return [...this.teams()].sort((a, b) => (order.get(a.day) ?? 0) - (order.get(b.day) ?? 0));
  });

  reload(): void {
    this.teamsResource.reload();
  }

  private async runMutation(request: () => Promise<unknown>): Promise<boolean> {
    this.isSubmitting.set(true);
    this.error.set(null);

    try {
      const { error, response } = (await request()) as {
        error?: unknown;
        response?: { status?: number };
      };
      if (error !== undefined) {
        this.handleError(response?.status);
        return false;
      }

      this.reload();
      return true;
    } catch {
      this.handleError();
      return false;
    } finally {
      this.isSubmitting.set(false);
    }
  }

  createTeam(dto: TeamCreate): Promise<boolean> {
    return this.runMutation(() => this.teamsApi.createTeam({ body: dto }));
  }

  updateTeam(id: string, dto: TeamUpdate): Promise<boolean> {
    return this.runMutation(() =>
      this.teamsApi.updateTeam({
        path: { team_id: id },
        body: dto,
      }),
    );
  }

  deleteTeam(id: string): Promise<boolean> {
    return this.runMutation(() =>
      this.teamsApi.deleteTeam({
        path: { team_id: id },
      }),
    );
  }

  assignUsers(teamId: string, dto: UsersAssign): Promise<boolean> {
    return this.runMutation(() =>
      this.teamsApi.assignUsersToTeam({
        path: { team_id: teamId },
        body: dto,
      }),
    );
  }

  removeUser(teamId: string, userId: string): Promise<boolean> {
    return this.runMutation(() =>
      this.teamsApi.removeUserFromTeam({
        path: { team_id: teamId, user_id: userId },
      }),
    );
  }

  private handleError(status?: number): void {
    switch (status) {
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

      case undefined:
        this.error.set('Erreur réseau ou inconnue.');
        break;

      default:
        this.error.set('Une erreur est survenue.');
    }
  }
}
