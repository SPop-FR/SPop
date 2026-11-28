import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom, of } from 'rxjs';

import { BeneficiaryService } from '../services/beneficiary.service';
import { AlertLevel, Beneficiary, BeneficiaryStatus, CreateBeneficiaryDto, UpdateBeneficiaryDto } from './beneficiary.model';

@Injectable({ providedIn: 'root' })
export class BeneficiaryStore {
    private readonly beneficiaryService = inject(BeneficiaryService);

    readonly error = signal<string | null>(null);
    readonly isSubmitting = signal(false);

    readonly search = signal('');
    readonly statusFilter = signal<BeneficiaryStatus | null>(null);
    readonly alertLevelFilter = signal<AlertLevel | null>(null);

    readonly selectedBeneficiaryId = signal<number | null>(null);

    private readonly beneficiariesResource = rxResource({
        stream: () => this.beneficiaryService.getBeneficiaries(),
        defaultValue: []
    });
    private readonly selectedBeneficiaryReload = signal(0);

    readonly beneficiaries = this.beneficiariesResource.value;

    readonly isLoading =
        this.beneficiariesResource.isLoading;

    private readonly beneficiaryResource = rxResource({
        params: () => ({
            id: this.selectedBeneficiaryId(),
            reload: this.selectedBeneficiaryReload()
        }),
        stream: ({ params }) => {
            if (params.id === null) {
                return of(null);
            }

            return this.beneficiaryService.getBeneficiary(
                params.id
            );
        },
        defaultValue: null
    });

    readonly selectedBeneficiary = this.beneficiaryResource.value;

    readonly isLoadingSelectedBeneficiary = this.beneficiaryResource.isLoading;
    readonly selectedBeneficiaryError = this.beneficiaryResource.error;

    readonly filteredBeneficiaries = computed(() => {
        const search = this.search().trim().toLowerCase();
        const status = this.statusFilter();
        const alertLevel = this.alertLevelFilter();

        return this.beneficiaries().filter(beneficiary => {
            const matchesSearch =
                search.length === 0 ||
                `${beneficiary.firstName} ${beneficiary.lastName}`
                    .toLowerCase()
                    .includes(search) ||
                beneficiary.usualLocation
                    .toLowerCase()
                    .includes(search);

            const matchesStatus =
                status === null ||
                beneficiary.status === status;

            const matchesAlertLevel =
                alertLevel === null ||
                beneficiary.alertFlag === alertLevel;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesAlertLevel
            );
        });
    });

    reload(): void {
        this.beneficiariesResource.reload();
    }

    loadBeneficiary(id: number): void {
        this.selectedBeneficiaryId.set(id);
    }

    clearSelectedBeneficiary(): void {
        this.selectedBeneficiaryId.set(null);
    }

    reloadSelectedBeneficiary(): void {
        if (this.selectedBeneficiaryId() !== null) {
            this.selectedBeneficiaryReload.update(
                value => value + 1
            );
        }
    }

    async createBeneficiary(
        dto: CreateBeneficiaryDto
    ): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.beneficiaryService.createBeneficiary(dto)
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

    async updateBeneficiary(
        id: number,
        dto: UpdateBeneficiaryDto
    ): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.beneficiaryService.updateBeneficiary(
                    id,
                    dto
                )
            );

            this.reload();

            if (this.selectedBeneficiaryId() === id) {
                this.reloadSelectedBeneficiary();
            }

            return true;
        } catch (err) {
            this.handleError(err);
            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async deleteBeneficiary(id: number): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.beneficiaryService.deleteBeneficiary(id)
            );

            this.reload();

            if (this.selectedBeneficiaryId() === id) {
                this.clearSelectedBeneficiary();
            }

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
                    this.error.set(
                        'Vous n’avez pas les permissions nécessaires.'
                    );
                    break;

                case 404:
                    this.error.set(
                        'Bénéficiaire introuvable.'
                    );
                    break;

                case 409:
                    this.error.set(
                        'Ce bénéficiaire ne peut pas être supprimé car il possède des données associées. Désactivez-le plutôt.'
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