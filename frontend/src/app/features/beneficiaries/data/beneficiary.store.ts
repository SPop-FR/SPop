import { computed, inject, Injectable, resource, signal } from '@angular/core';

import { BeneficiariesService, BeneficiaryCreate, BeneficiaryUpdate } from '@/client';
import { AlertLevel, BeneficiaryStatus } from './beneficiary.model';

@Injectable({ providedIn: 'root' })
export class BeneficiaryStore {
  private readonly beneficiariesApi = inject(BeneficiariesService);

  readonly error = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  readonly search = signal('');
  readonly statusFilter = signal<BeneficiaryStatus | null>(null);
  readonly alertLevelFilter = signal<AlertLevel | null>(null);

  readonly selectedBeneficiaryId = signal<string | null>(null);

  private readonly beneficiariesResource = resource({
    loader: async () => {
      const { data } = await this.beneficiariesApi.readBeneficiaries();
      return data ?? [];
    },
    defaultValue: [],
  });
  private readonly selectedBeneficiaryReload = signal(0);

  readonly beneficiaries = this.beneficiariesResource.value;

  readonly isLoading = this.beneficiariesResource.isLoading;

  private readonly beneficiaryResource = resource({
    params: () => ({
      id: this.selectedBeneficiaryId(),
      reload: this.selectedBeneficiaryReload(),
    }),
    loader: async ({ params }) => {
      if (params.id === null) {
        return null;
      }

      const { data } = await this.beneficiariesApi.readBeneficiary({
        path: { beneficiary_id: params.id },
      });
      return data ?? null;
    },
    defaultValue: null,
  });

  readonly selectedBeneficiary = this.beneficiaryResource.value;

  readonly isLoadingSelectedBeneficiary = this.beneficiaryResource.isLoading;
  readonly selectedBeneficiaryError = this.beneficiaryResource.error;

  readonly filteredBeneficiaries = computed(() => {
    const search = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    const alertLevel = this.alertLevelFilter();

    return this.beneficiaries().filter((beneficiary) => {
      const matchesSearch =
        search.length === 0 ||
        `${beneficiary.firstname} ${beneficiary.lastname}`.toLowerCase().includes(search) ||
        beneficiary.usual_location.toLowerCase().includes(search);

      const matchesStatus = status === null || beneficiary.status === status;

      const matchesAlertLevel = alertLevel === null || beneficiary.alert_flag === alertLevel;

      return matchesSearch && matchesStatus && matchesAlertLevel;
    });
  });

  reload(): void {
    this.beneficiariesResource.reload();
  }

  loadBeneficiary(id: string): void {
    this.selectedBeneficiaryId.set(id);
  }

  clearSelectedBeneficiary(): void {
    this.selectedBeneficiaryId.set(null);
  }

  reloadSelectedBeneficiary(): void {
    if (this.selectedBeneficiaryId() !== null) {
      this.selectedBeneficiaryReload.update((value) => value + 1);
    }
  }

  private async runMutation(
    request: () => Promise<unknown>,
    onSuccess?: () => void,
  ): Promise<boolean> {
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
      onSuccess?.();
      return true;
    } catch {
      this.handleError();
      return false;
    } finally {
      this.isSubmitting.set(false);
    }
  }

  createBeneficiary(dto: BeneficiaryCreate): Promise<boolean> {
    return this.runMutation(() => this.beneficiariesApi.createBeneficiary({ body: dto }));
  }

  updateBeneficiary(id: string, dto: BeneficiaryUpdate): Promise<boolean> {
    return this.runMutation(
      () =>
        this.beneficiariesApi.updateBeneficiary({
          path: { beneficiary_id: id },
          body: dto,
        }),
      () => {
        if (this.selectedBeneficiaryId() === id) {
          this.reloadSelectedBeneficiary();
        }
      },
    );
  }

  deleteBeneficiary(id: string): Promise<boolean> {
    return this.runMutation(
      () =>
        this.beneficiariesApi.deleteBeneficiary({
          path: { beneficiary_id: id },
        }),
      () => {
        if (this.selectedBeneficiaryId() === id) {
          this.clearSelectedBeneficiary();
        }
      },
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
        this.error.set('Bénéficiaire introuvable.');
        break;

      case 409:
        this.error.set(
          'Ce bénéficiaire ne peut pas être supprimé car il possède des données associées. Désactivez-le plutôt.',
        );
        break;

      case undefined:
        this.error.set('Erreur réseau ou inconnue.');
        break;

      default:
        this.error.set('Une erreur est survenue.');
    }
  }
}
