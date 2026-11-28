import { Component, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis, lucidePlus } from '@ng-icons/lucide';

import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { BrnDialog } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';

import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryStatus
} from '../../data/beneficiary.model';

import {
    BeneficiaryFormComponent,
    BeneficiaryFormSubmit
} from '../../components/beneficiary-form/beneficiary-form';

import { BeneficiaryStore } from '../../data/beneficiary.store';

@Component({
    selector: 'app-beneficiary-list',
    standalone: true,


    imports: [
        BeneficiaryFormComponent,
        HlmButtonImports,
        HlmInputImports,
        HlmTableImports,
        HlmDropdownMenuImports,
        HlmDialogImports,
        HlmAlertDialogImports,
        NgIcon
    ],

    providers: [
        provideIcons({
            lucideEllipsis,
            lucidePlus
        })
    ],

    templateUrl: './beneficiary-list.html',
    styleUrl: './beneficiary-list.scss'


})
export class BeneficiaryListComponent {
    private readonly router = inject(Router);


    readonly beneficiaryDialog = viewChild(BrnDialog);

    readonly store = inject(BeneficiaryStore);

    readonly selectedBeneficiary =
        signal<Beneficiary | null>(null);

    readonly beneficiaryToDelete =
        signal<Beneficiary | null>(null);

    readonly AgeRange = AgeRange;
    readonly AlertLevel = AlertLevel;
    readonly BeneficiaryStatus = BeneficiaryStatus;

    readonly ageRangeLabels: Record<AgeRange, string> = {
        [AgeRange.UNDER_18]: 'Moins de 18 ans',
        [AgeRange.FROM_18_TO_25]: '18–25 ans',
        [AgeRange.FROM_26_TO_40]: '26–40 ans',
        [AgeRange.FROM_41_TO_60]: '41–60 ans',
        [AgeRange.OVER_60]: 'Plus de 60 ans',
        [AgeRange.UNKNOWN]: 'Non renseigné'
    };

    readonly ageRangeToString = (
        ageRange: AgeRange
    ): string => this.ageRangeLabels[ageRange] ?? 'Non renseigné';

    openProfile(beneficiary: Beneficiary): void {
        void this.router.navigate([
            '/beneficiaries',
            beneficiary.id
        ]);
    }

    openEdit(beneficiary: Beneficiary): void {
        this.selectedBeneficiary.set(beneficiary);
        this.beneficiaryDialog()?.open();
    }

    async submitBeneficiary(
        data: BeneficiaryFormSubmit
    ): Promise<void> {
        const beneficiary =
            this.selectedBeneficiary();

        if (beneficiary) {
            if (!('status' in data)) {
                return;
            }

            const success =
                await this.store.updateBeneficiary(
                    beneficiary.id,
                    data
                );

            if (success) {
                toast.success(
                    'Bénéficiaire modifié',
                    {
                        description:
                            'Les informations ont été enregistrées.'
                    }
                );

                this.selectedBeneficiary.set(null);
                this.beneficiaryDialog()?.close({});
            } else {
                toast.error(
                    'Modification impossible',
                    {
                        description:
                            this.store.error() ??
                            'Une erreur est survenue.'
                    }
                );
            }

            return;
        }

        if ('status' in data) {
            return;
        }

        const success =
            await this.store.createBeneficiary(data);

        if (success) {
            toast.success(
                'Bénéficiaire créé',
                {
                    description:
                        'Le bénéficiaire a été créé avec succès.'
                }
            );

            this.selectedBeneficiary.set(null);
            this.beneficiaryDialog()?.close({});
        } else {
            toast.error(
                'Création impossible',
                {
                    description:
                        this.store.error() ??
                        'Une erreur est survenue.'
                }
            );
        }
    }

    confirmDelete(
        beneficiary: Beneficiary
    ): void {
        this.beneficiaryToDelete.set(
            beneficiary
        );
    }

    async deleteBeneficiary(
        ctx: { close: () => void }
    ): Promise<void> {
        const beneficiary =
            this.beneficiaryToDelete();

        if (!beneficiary) {
            return;
        }

        const success =
            await this.store.deleteBeneficiary(
                beneficiary.id
            );

        if (success) {
            toast.success(
                'Bénéficiaire supprimé',
                {
                    description:
                        'Le bénéficiaire a été supprimé.'
                }
            );

            this.beneficiaryToDelete.set(null);
            ctx.close();
        } else {
            toast.error(
                'Suppression impossible',
                {
                    description:
                        this.store.error() ??
                        'Une erreur est survenue.'
                }
            );
        }
    }


}
