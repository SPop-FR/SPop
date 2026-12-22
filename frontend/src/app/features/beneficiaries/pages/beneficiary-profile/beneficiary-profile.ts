import { Component, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';

import { BrnDialog } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';

import { BeneficiaryResponse } from '@/client';
import { AgeRange, AlertLevel, BeneficiaryStatus, Gender } from '../../data/beneficiary.model';

import {
  BeneficiaryFormComponent,
  BeneficiaryFormSubmit,
} from '../../components/beneficiary-form/beneficiary-form';

import { BeneficiaryStore } from '../../data/beneficiary.store';

@Component({
  selector: 'app-beneficiary-profile',
  standalone: true,
  imports: [
    DatePipe,
    BeneficiaryFormComponent,
    HlmButtonImports,
    HlmDialogImports,
    HlmAlertDialogImports,
  ],
  templateUrl: './beneficiary-profile.html',
  styleUrl: './beneficiary-profile.scss',
})
export class BeneficiaryProfileComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly store = inject(BeneficiaryStore);

  readonly editDialog = viewChild(BrnDialog);

  readonly beneficiaryToDelete = signal<BeneficiaryResponse | null>(null);

  readonly AgeRange = AgeRange;
  readonly AlertLevel = AlertLevel;
  readonly BeneficiaryStatus = BeneficiaryStatus;
  readonly Gender = Gender;

  readonly ageRangeLabels: Record<AgeRange, string> = {
    [AgeRange.UNDER_18]: 'Moins de 18 ans',
    [AgeRange.FROM_18_TO_25]: '18–25 ans',
    [AgeRange.FROM_26_TO_40]: '26–40 ans',
    [AgeRange.FROM_41_TO_60]: '41–60 ans',
    [AgeRange.OVER_60]: 'Plus de 60 ans',
    [AgeRange.UNKNOWN]: 'Non renseigné',
  };

  readonly genderLabels: Record<Gender, string> = {
    [Gender.MALE]: 'Homme',
    [Gender.FEMALE]: 'Femme',
    [Gender.UNKNOWN]: 'Non renseigné',
  };

  readonly ageRangeToString = (ageRange: string): string =>
    this.ageRangeLabels[ageRange as AgeRange] ?? 'Non renseigné';

  readonly genderToString = (gender: string): string =>
    this.genderLabels[gender as Gender] ?? 'Non renseigné';

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');

    if (
      id === null ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      return;
    }

    this.store.loadBeneficiary(id);
  }

  goBack(): void {
    void this.router.navigate(['/beneficiaries']);
  }

  openEdit(): void {
    if (!this.store.selectedBeneficiary()) {
      return;
    }

    this.editDialog()?.open();
  }

  async submitBeneficiary(data: BeneficiaryFormSubmit): Promise<void> {
    const beneficiary = this.store.selectedBeneficiary();

    if (!beneficiary || !('status' in data)) {
      return;
    }

    const success = await this.store.updateBeneficiary(beneficiary.id, data);

    if (success) {
      toast.success('Bénéficiaire modifié', {
        description: 'Les informations ont été enregistrées.',
      });

      this.editDialog()?.close({});
    } else {
      toast.error('Modification impossible', {
        description: this.store.error() ?? 'Une erreur est survenue.',
      });
    }
  }

  async toggleStatus(): Promise<void> {
    const beneficiary = this.store.selectedBeneficiary();

    if (!beneficiary) {
      return;
    }

    const newStatus =
      beneficiary.status === BeneficiaryStatus.ACTIVE
        ? BeneficiaryStatus.INACTIVE
        : BeneficiaryStatus.ACTIVE;

    const success = await this.store.updateBeneficiary(beneficiary.id, {
      firstname: beneficiary.firstname,
      lastname: beneficiary.lastname,
      age_range: beneficiary.age_range,
      gender: beneficiary.gender,
      usual_location: beneficiary.usual_location,
      physical_description: beneficiary.physical_description,
      alert_flag: beneficiary.alert_flag,
      status: newStatus,
    });

    if (success) {
      toast.success(
        newStatus === BeneficiaryStatus.ACTIVE ? 'Bénéficiaire réactivé' : 'Bénéficiaire désactivé',
        {
          description:
            newStatus === BeneficiaryStatus.ACTIVE
              ? 'Le bénéficiaire est de nouveau actif.'
              : 'Le bénéficiaire a été désactivé.',
        },
      );
    } else {
      toast.error('Modification impossible', {
        description: this.store.error() ?? 'Une erreur est survenue.',
      });
    }
  }

  confirmDelete(beneficiary: BeneficiaryResponse): void {
    this.beneficiaryToDelete.set(beneficiary);
  }

  async deleteBeneficiary(ctx: { close: () => void }): Promise<void> {
    const beneficiary = this.beneficiaryToDelete();

    if (!beneficiary) {
      return;
    }

    const success = await this.store.deleteBeneficiary(beneficiary.id);

    if (success) {
      toast.success('Bénéficiaire supprimé', {
        description: 'Le bénéficiaire a été supprimé.',
      });

      this.beneficiaryToDelete.set(null);

      ctx.close();

      this.goBack();

      return;
    }

    toast.error('Suppression impossible', {
      description: this.store.error() ?? 'Une erreur est survenue.',
    });
  }
}
