import { Component, inject, signal, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { BrnDialog } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { MaraudeFormComponent, MaraudeFormSubmit } from '../../components/maraude-form/maraude-form';
import { Maraude } from '../../data/maraude.model';
import { MaraudeStore } from '../../data/maraude.store';
import { TeamStore } from '../../../teams/data/team.store';

@Component({
    selector: 'app-maraude-admin',
    standalone: true,
    imports: [
        MaraudeFormComponent,
        HlmButtonImports,
        HlmDialogImports,
        HlmTableImports,
        NgIcon
    ],
    providers: [
        provideIcons({
            lucidePlus
        })
    ],
    templateUrl: './maraude-admin.html',
    styleUrl: './maraude-admin.scss'
})
export class MaraudeAdminComponent {
    readonly maraudeDialog = viewChild(BrnDialog);

    readonly store = inject(MaraudeStore);
    readonly teamStore = inject(TeamStore);

    readonly selectedMaraude = signal<Maraude | null>(null);

    openCreate(): void {
        this.selectedMaraude.set(null);
        this.maraudeDialog()?.open();
    }

    async submitMaraude(data: MaraudeFormSubmit): Promise<void> {
        const success = await this.store.createMaraude(data);

        if (success) {
            toast.success('Maraude créée', {
                description: 'La maraude a été créée avec succès.'
            });

            this.selectedMaraude.set(null);
            this.maraudeDialog()?.close({});
        } else {
            toast.error('Création impossible', {
                description: this.store.error() ?? 'Une erreur est survenue.'
            });
        }
    }

    getTeamName(teamId: string): string {
        return this.teamStore.teams().find(
            team => team.id === teamId
        )?.name ?? 'Équipe inconnue';
    }
}