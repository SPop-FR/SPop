import { computed, inject, Injectable, resource, signal } from '@angular/core';

import { MaraudeCreate, MaraudesService } from '@/client';

@Injectable({ providedIn: 'root' })
export class MaraudeStore {
  private readonly maraudesApi = inject(MaraudesService);

  readonly error = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  private readonly maraudesResource = resource({
    loader: async () => {
      const { data } = await this.maraudesApi.readMaraudes();
      return data ?? [];
    },
    defaultValue: [],
  });

  readonly maraudes = this.maraudesResource.value;
  readonly isLoading = this.maraudesResource.isLoading;

  readonly sortedMaraudes = computed(() =>
    [...this.maraudes()].sort((a, b) => a.planned_date.localeCompare(b.planned_date)),
  );

  reload(): void {
    this.maraudesResource.reload();
  }

  async createMaraude(dto: MaraudeCreate): Promise<boolean> {
    this.isSubmitting.set(true);
    this.error.set(null);

    try {
      const result = await this.maraudesApi.createMaraude({ body: dto });
      const { error, response } = result as {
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

  private handleError(status?: number): void {
    switch (status) {
      case 404:
        this.error.set('Équipe, parcours ou utilisateur introuvable.');
        break;

      case 422:
        this.error.set('Données invalides.');
        break;

      case 403:
        this.error.set('Vous n’avez pas les permissions nécessaires.');
        break;

      case undefined:
        this.error.set('Erreur réseau ou inconnue.');
        break;

      default:
        this.error.set('Une erreur est survenue.');
    }
  }
}
