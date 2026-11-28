import { Component, inject, signal, viewChild, computed } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis, lucidePlus, lucideUserPlus } from '@ng-icons/lucide';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmComboboxImports } from '@spartan-ng/helm/combobox';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmLabelImports } from '@spartan-ng/helm/label';

import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { BrnDialog } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';

import { TeamStore } from '../../data/team.store';
import { Team, TeamDay } from '../../data/team.model';

import { UserStore } from '../../../users/data/user.store';
import { User } from '../../../users/data/user.model';

import { TeamFormComponent, TeamFormSubmit } from '../../components/team-form/team-form';

@Component({
    selector: 'app-team-admin',
    standalone: true,
    imports: [
        TeamFormComponent,
        HlmButtonImports,
        HlmInputImports,
        HlmComboboxImports,
        HlmLabelImports,
        HlmDialogImports,
        HlmDropdownMenuImports,
        HlmAlertDialogImports,
        HlmTableImports,
        NgIcon
    ],
    providers: [
        provideIcons({
            lucideEllipsis,
            lucidePlus,
            lucideUserPlus
        })
    ],
    templateUrl: './team-admin.html',
    styleUrl: './team-admin.scss'
})

export class TeamAdminComponent {
    readonly teamDialog = viewChild('teamDialog', { read: BrnDialog });
    readonly memberDialog = viewChild('memberDialog', { read: BrnDialog });

    readonly store = inject(TeamStore);
    readonly userStore = inject(UserStore);

    readonly selectedTeam = signal<Team | null>(null);
    readonly teamToDelete = signal<Team | null>(null);
    readonly teamForMember = signal<Team | null>(null);

    readonly selectedUsers = signal<User[]>([]);

    readonly TeamDay = TeamDay;

    readonly memberToRemove = signal<{
        team: Team;
        userId: number;
        userName: string;
    } | null>(null);

    openCreate(): void {
        this.selectedTeam.set(null);
        this.teamDialog()?.open();
    }

    openEdit(team: Team): void {
        this.selectedTeam.set(team);
        this.teamDialog()?.open();
    }

    async submitTeam(data: TeamFormSubmit): Promise<void> {
        const team = this.selectedTeam();

        if (team) {
            const success = await this.store.updateTeam(
                team.id,
                data
            );

            if (success) {
                toast.success('Équipe modifiée', {
                    description:
                        'Les informations ont été enregistrées.'
                });

                this.selectedTeam.set(null);
                this.teamDialog()?.close({});
            } else {
                toast.error('Modification impossible', {
                    description:
                        this.store.error() ??
                        'Une erreur est survenue.'
                });
            }

            return;
        }

        const success = await this.store.createTeam(data);

        if (success) {
            toast.success('Équipe créée', {
                description:
                    'L’équipe a été créée avec succès.'
            });

            this.selectedTeam.set(null);
            this.teamDialog()?.close({});
        } else {
            toast.error('Création impossible', {
                description:
                    this.store.error() ??
                    'Une erreur est survenue.'
            });
        }
    }

    confirmDelete(team: Team): void {
        this.teamToDelete.set(team);
    }

    async deleteTeam(ctx: { close: () => void }): Promise<void> {
        const team = this.teamToDelete();

        if (!team) {
            return;
        }

        const success = await this.store.deleteTeam(team.id);

        if (success) {
            toast.success('Équipe supprimée', {
                description:
                    'L’équipe a été supprimée.'
            });

            this.teamToDelete.set(null);
            ctx.close();
        } else {
            toast.error('Suppression impossible', {
                description:
                    this.store.error() ??
                    'Une erreur est survenue.'
            });
        }
    }

    openMemberDialog(team: Team): void {
        this.teamForMember.set(team);
        this.selectedUsers.set([]);
        this.memberDialog()?.open();
    }

    readonly availableUsers = computed(() => {
        const team = this.teamForMember();

        if (!team) {
            return [];
        }

        const memberIds = new Set(
            team.members.map(member => member.id)
        );

        return this.userStore.users().filter(
            user => !memberIds.has(user.id)
        );
    });

    async assignUsers(ctx: { close: () => void }): Promise<void> {
        const team = this.teamForMember();
        const users = this.selectedUsers();

        if (!team || users.length === 0) {
            return;
        }

        const userIds = users.map(user => user.id);

        const success = await this.store.assignUsers(
            team.id,
            { userIds }
        );

        if (success) {
            toast.success('Membres ajoutés', {
                description:
                    `${users.length} membre(s) ont été ajouté(s) à l’équipe.`
            });

            this.teamForMember.set(null);
            this.selectedUsers.set([]);

            ctx.close();
        } else {
            toast.error('Ajout impossible', {
                description:
                    this.store.error() ??
                    'Une erreur est survenue.'
            });
        }
    }

    removeUser(team: Team, userId: number): void {
        const member = team.members.find(
            member => member.id === userId
        );

        if (!member) {
            return;
        }

        this.memberToRemove.set({
            team,
            userId,
            userName: `${member.firstName} ${member.lastName}`
        });
    }

    async confirmRemoveUser(
        ctx: { close: () => void }
    ): Promise<void> {
        const member = this.memberToRemove();

        if (!member) {
            return;
        }

        const success = await this.store.removeUser(
            member.team.id,
            member.userId
        );

        if (success) {
            toast.success('Membre retiré', {
                description:
                    `${member.userName} a été retiré de l’équipe.`
            });

            this.memberToRemove.set(null);
            ctx.close();
        } else {
            toast.error('Suppression impossible', {
                description:
                    this.store.error() ??
                    'Une erreur est survenue.'
            });
        }
    }

    teamDayLabel(day: TeamDay): string {
        const labels: Record<TeamDay, string> = {
            [TeamDay.MONDAY]: 'Lundi',
            [TeamDay.TUESDAY]: 'Mardi',
            [TeamDay.WEDNESDAY]: 'Mercredi',
            [TeamDay.THURSDAY]: 'Jeudi',
            [TeamDay.FRIDAY]: 'Vendredi',
            [TeamDay.SATURDAY]: 'Samedi',
            [TeamDay.SUNDAY]: 'Dimanche'
        };

        return labels[day];
    }
}
