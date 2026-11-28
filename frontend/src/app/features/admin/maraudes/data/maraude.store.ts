import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

import { MaraudeService } from '../services/maraude.service';
import { CreateMaraudeDto, Maraude } from './maraude.model';

@Injectable({ providedIn: 'root' })
export class MaraudeStore {
    private readonly maraudeService = inject(MaraudeService);

    readonly error = signal<string | null>(null);
    readonly isSubmitting = signal(false);

    private readonly maraudesResource = rxResource({
        stream: () => this.maraudeService.getMaraudes(),
        defaultValue: []
    });

    readonly maraudes = this.maraudesResource.value;
    readonly isLoading = this.maraudesResource.isLoading;

    readonly sortedMaraudes = computed(() =>
        [...this.maraudes()].sort(
            (a, b) => a.plannedDate.localeCompare(b.plannedDate)
        )
    );

    reload(): void {
        this.maraudesResource.reload();
    }

    async createMaraude(dto: CreateMaraudeDto): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.maraudeService.createMaraude(dto)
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
                case 404:
                    this.error.set(
                        'Équipe, parcours ou utilisateur introuvable.'
                    );
                    break;

                case 422:
                    this.error.set('Données invalides.');
                    break;

                case 403:
                    this.error.set(
                        'Vous n’avez pas les permissions nécessaires.'
                    );
                    break;

                default:
                    this.error.set('Une erreur est survenue.');
            }
        } else {
            this.error.set('Erreur réseau ou inconnue.');
        }
    }
}