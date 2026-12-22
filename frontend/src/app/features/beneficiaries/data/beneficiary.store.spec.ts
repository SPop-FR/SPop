import { TestBed } from '@angular/core/testing';

import { BeneficiariesService, BeneficiaryCreate, BeneficiaryUpdate } from '@/client';
import { AgeRange, AlertLevel, BeneficiaryStatus, Gender } from './beneficiary.model';
import { BeneficiaryStore } from './beneficiary.store';

describe('BeneficiaryStore', () => {
  let store: BeneficiaryStore;
  let beneficiariesApi: {
    readBeneficiaries: ReturnType<typeof vi.fn>;
    readBeneficiary: ReturnType<typeof vi.fn>;
    createBeneficiary: ReturnType<typeof vi.fn>;
    updateBeneficiary: ReturnType<typeof vi.fn>;
    deleteBeneficiary: ReturnType<typeof vi.fn>;
  };

  const activeDto = {
    id: '00000000-0000-0000-0000-000000000001',
    firstname: 'Jean',
    lastname: 'Dupont',
    age_range: AgeRange.FROM_41_TO_60,
    gender: Gender.MALE,
    usual_location: 'Gare du Nord',
    physical_description: 'Taille moyenne',
    alert_flag: AlertLevel.MEDIUM,
    status: BeneficiaryStatus.ACTIVE,
    created_at: '2026-09-10T10:00:00Z',
    created_by: '00000000-0000-0000-0000-000000000005',
    updated_at: null,
    updated_by: null,
  };

  const inactiveDto = {
    id: '00000000-0000-0000-0000-000000000002',
    firstname: 'Marie',
    lastname: 'Martin',
    age_range: AgeRange.FROM_26_TO_40,
    gender: Gender.FEMALE,
    usual_location: 'Centre-ville',
    physical_description: null,
    alert_flag: AlertLevel.NONE,
    status: BeneficiaryStatus.INACTIVE,
    created_at: '2026-09-10T11:00:00Z',
    created_by: '00000000-0000-0000-0000-000000000005',
    updated_at: '2026-09-10T12:00:00Z',
    updated_by: '00000000-0000-0000-0000-000000000005',
  };

  const highAlertDto = {
    id: '00000000-0000-0000-0000-000000000003',
    firstname: 'Paul',
    lastname: 'Durand',
    age_range: AgeRange.OVER_60,
    gender: Gender.MALE,
    usual_location: 'Gare du Sud',
    physical_description: 'Barbe blanche',
    alert_flag: AlertLevel.HIGH,
    status: BeneficiaryStatus.ACTIVE,
    created_at: '2026-09-10T13:00:00Z',
    created_by: '00000000-0000-0000-0000-000000000005',
    updated_at: null,
    updated_by: null,
  };

  const createDto: BeneficiaryCreate = {
    firstname: 'Sophie',
    lastname: 'Bernard',
    age_range: AgeRange.FROM_26_TO_40,
    gender: Gender.FEMALE,
    usual_location: 'Centre-ville',
    physical_description: 'Cheveux bruns',
    alert_flag: AlertLevel.LOW,
  };

  const updateDto: BeneficiaryUpdate = {
    firstname: 'Jean',
    lastname: 'Dupont',
    age_range: AgeRange.FROM_41_TO_60,
    gender: Gender.MALE,
    usual_location: 'Nouvelle gare',
    physical_description: 'Taille moyenne',
    alert_flag: AlertLevel.LOW,
    status: BeneficiaryStatus.INACTIVE,
  };

  beforeEach(async () => {
    beneficiariesApi = {
      readBeneficiaries: vi
        .fn()
        .mockResolvedValue({ data: [activeDto, inactiveDto, highAlertDto] }),
      readBeneficiary: vi.fn().mockResolvedValue({ data: activeDto }),
      createBeneficiary: vi.fn().mockResolvedValue({ data: activeDto }),
      updateBeneficiary: vi.fn().mockResolvedValue({ data: activeDto }),
      deleteBeneficiary: vi.fn().mockResolvedValue({ data: undefined }),
    };

    TestBed.configureTestingModule({
      providers: [
        BeneficiaryStore,
        {
          provide: BeneficiariesService,
          useValue: beneficiariesApi,
        },
      ],
    });

    store = TestBed.inject(BeneficiaryStore);
    TestBed.tick();
    await vi.waitFor(() => expect(store.isLoading()).toBe(false));
  });

  describe('initial loading', () => {
    it('should load beneficiaries', () => {
      expect(beneficiariesApi.readBeneficiaries).toHaveBeenCalledTimes(1);
      expect(store.beneficiaries()).toEqual([activeDto, inactiveDto, highAlertDto]);
    });

    it('should not be loading after the initial request completes', () => {
      expect(store.isLoading()).toBe(false);
    });

    it('should have no error initially', () => {
      expect(store.error()).toBeNull();
    });

    it('should not be submitting initially', () => {
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('filteredBeneficiaries', () => {
    it('should return all beneficiaries without filters', () => {
      expect(store.filteredBeneficiaries()).toEqual([activeDto, inactiveDto, highAlertDto]);
    });

    it('should filter beneficiaries by first name', () => {
      store.search.set('jean');
      expect(store.filteredBeneficiaries()).toEqual([activeDto]);
    });

    it('should filter beneficiaries by last name', () => {
      store.search.set('durand');
      expect(store.filteredBeneficiaries()).toEqual([highAlertDto]);
    });

    it('should filter beneficiaries by usual location', () => {
      store.search.set('gare');
      expect(store.filteredBeneficiaries()).toEqual([activeDto, highAlertDto]);
    });

    it('should be case insensitive when searching', () => {
      store.search.set('CENTRE');
      expect(store.filteredBeneficiaries()).toEqual([inactiveDto]);
    });

    it('should filter beneficiaries by status', () => {
      store.statusFilter.set(BeneficiaryStatus.INACTIVE);
      expect(store.filteredBeneficiaries()).toEqual([inactiveDto]);
    });

    it('should filter beneficiaries by alert level', () => {
      store.alertLevelFilter.set(AlertLevel.HIGH);
      expect(store.filteredBeneficiaries()).toEqual([highAlertDto]);
    });

    it('should combine search, status and alert filters', () => {
      store.search.set('gare');
      store.statusFilter.set(BeneficiaryStatus.ACTIVE);
      store.alertLevelFilter.set(AlertLevel.HIGH);
      expect(store.filteredBeneficiaries()).toEqual([highAlertDto]);
    });

    it('should return no beneficiary when filters do not match', () => {
      store.search.set('marie');
      store.alertLevelFilter.set(AlertLevel.HIGH);
      expect(store.filteredBeneficiaries()).toEqual([]);
    });
  });

  describe('reload', () => {
    it('should reload beneficiaries', () => {
      store.reload();
      TestBed.tick();
      expect(beneficiariesApi.readBeneficiaries).toHaveBeenCalledTimes(2);
    });
  });

  describe('selected beneficiary', () => {
    it('should have no selected beneficiary initially', () => {
      expect(store.selectedBeneficiaryId()).toBeNull();
      expect(store.selectedBeneficiary()).toBeNull();
      expect(store.isLoadingSelectedBeneficiary()).toBe(false);
      expect(beneficiariesApi.readBeneficiary).not.toHaveBeenCalled();
    });

    it('should load a beneficiary by id', async () => {
      store.loadBeneficiary('00000000-0000-0000-0000-000000000001');
      TestBed.tick();
      await vi.waitFor(() => expect(store.isLoadingSelectedBeneficiary()).toBe(false));

      expect(beneficiariesApi.readBeneficiary).toHaveBeenCalledTimes(1);
      expect(beneficiariesApi.readBeneficiary).toHaveBeenCalledWith({
        path: { beneficiary_id: '00000000-0000-0000-0000-000000000001' },
      });
      expect(store.selectedBeneficiaryId()).toBe('00000000-0000-0000-0000-000000000001');
      expect(store.selectedBeneficiary()).toEqual(activeDto);
    });

    it('should clear the selected beneficiary', async () => {
      store.loadBeneficiary('00000000-0000-0000-0000-000000000001');
      TestBed.tick();
      await vi.waitFor(() => expect(store.isLoadingSelectedBeneficiary()).toBe(false));
      expect(store.selectedBeneficiary()).toEqual(activeDto);

      store.clearSelectedBeneficiary();
      TestBed.tick();
      await vi.waitFor(() => expect(store.selectedBeneficiary()).toBeNull());
      expect(store.selectedBeneficiaryId()).toBeNull();
    });

    it('should reload the selected beneficiary', async () => {
      store.loadBeneficiary('00000000-0000-0000-0000-000000000001');
      TestBed.tick();
      await vi.waitFor(() => expect(store.isLoadingSelectedBeneficiary()).toBe(false));
      expect(beneficiariesApi.readBeneficiary).toHaveBeenCalledTimes(1);

      store.reloadSelectedBeneficiary();
      TestBed.tick();
      expect(beneficiariesApi.readBeneficiary).toHaveBeenCalledTimes(2);
      expect(beneficiariesApi.readBeneficiary).toHaveBeenLastCalledWith({
        path: { beneficiary_id: '00000000-0000-0000-0000-000000000001' },
      });
    });

    it('should not reload when no beneficiary is selected', () => {
      store.reloadSelectedBeneficiary();
      TestBed.tick();
      expect(beneficiariesApi.readBeneficiary).not.toHaveBeenCalled();
    });
  });

  describe('createBeneficiary', () => {
    it('should create a beneficiary and reload beneficiaries', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.createBeneficiary(createDto);

      expect(result).toBe(true);
      expect(beneficiariesApi.createBeneficiary).toHaveBeenCalledWith({
        body: createDto,
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle an error when creating a beneficiary', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      beneficiariesApi.createBeneficiary.mockResolvedValueOnce({
        error: {},
        response: { status: 422 },
      });

      const result = await store.createBeneficiary(createDto);
      expect(result).toBe(false);
      expect(store.error()).toBe('Données invalides.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('updateBeneficiary', () => {
    it('should update a beneficiary and reload beneficiaries', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.updateBeneficiary(
        '00000000-0000-0000-0000-000000000001',
        updateDto,
      );

      expect(result).toBe(true);
      expect(beneficiariesApi.updateBeneficiary).toHaveBeenCalledWith({
        path: { beneficiary_id: '00000000-0000-0000-0000-000000000001' },
        body: updateDto,
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should reload the selected beneficiary after update', async () => {
      store.loadBeneficiary('00000000-0000-0000-0000-000000000001');
      TestBed.tick();
      await vi.waitFor(() => expect(store.isLoadingSelectedBeneficiary()).toBe(false));

      const reloadSelectedSpy = vi.spyOn(store, 'reloadSelectedBeneficiary');
      const result = await store.updateBeneficiary(
        '00000000-0000-0000-0000-000000000001',
        updateDto,
      );

      expect(result).toBe(true);
      expect(reloadSelectedSpy).toHaveBeenCalledTimes(1);
      TestBed.tick();
      expect(beneficiariesApi.readBeneficiary).toHaveBeenCalledTimes(2);
    });

    it('should not reload the selected beneficiary when updating another beneficiary', async () => {
      store.loadBeneficiary('00000000-0000-0000-0000-000000000001');
      TestBed.tick();

      const reloadSelectedSpy = vi.spyOn(store, 'reloadSelectedBeneficiary');
      const result = await store.updateBeneficiary(
        '00000000-0000-0000-0000-000000000002',
        updateDto,
      );

      expect(result).toBe(true);
      expect(reloadSelectedSpy).not.toHaveBeenCalled();
    });

    it('should handle a forbidden error when updating a beneficiary', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      beneficiariesApi.updateBeneficiary.mockResolvedValueOnce({
        error: {},
        response: { status: 403 },
      });

      const result = await store.updateBeneficiary(
        '00000000-0000-0000-0000-000000000001',
        updateDto,
      );
      expect(result).toBe(false);
      expect(store.error()).toBe('Vous n’avez pas les permissions nécessaires.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('deleteBeneficiary', () => {
    it('should delete a beneficiary and reload beneficiaries', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

      expect(result).toBe(true);
      expect(beneficiariesApi.deleteBeneficiary).toHaveBeenCalledWith({
        path: { beneficiary_id: '00000000-0000-0000-0000-000000000001' },
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should clear the selected beneficiary after deletion', async () => {
      store.loadBeneficiary('00000000-0000-0000-0000-000000000001');
      TestBed.tick();
      expect(store.selectedBeneficiaryId()).toBe('00000000-0000-0000-0000-000000000001');

      const result = await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(true);
      expect(store.selectedBeneficiaryId()).toBeNull();
      TestBed.tick();
      await vi.waitFor(() => expect(store.selectedBeneficiary()).toBeNull());
    });

    it('should handle a not found error when deleting a beneficiary', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      beneficiariesApi.deleteBeneficiary.mockResolvedValueOnce({
        error: {},
        response: { status: 404 },
      });

      const result = await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe('Bénéficiaire introuvable.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a conflict when deleting a beneficiary with related records', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      beneficiariesApi.deleteBeneficiary.mockResolvedValueOnce({
        error: {},
        response: { status: 409 },
      });

      const result = await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe(
        'Ce bénéficiaire ne peut pas être supprimé car il possède des données associées. Désactivez-le plutôt.',
      );
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should handle an unexpected HTTP error', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      beneficiariesApi.deleteBeneficiary.mockResolvedValueOnce({
        error: {},
        response: { status: 500 },
      });

      const result = await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe('Une erreur est survenue.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a non-HTTP error', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      beneficiariesApi.deleteBeneficiary.mockRejectedValueOnce(new Error('Network failure'));

      const result = await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe('Erreur réseau ou inconnue.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should clear a previous error before a new operation', async () => {
      beneficiariesApi.createBeneficiary.mockResolvedValueOnce({
        error: {},
        response: { status: 422 },
      });
      await store.createBeneficiary(createDto);
      expect(store.error()).toBe('Données invalides.');

      beneficiariesApi.createBeneficiary.mockResolvedValueOnce({ data: activeDto });
      const reloadSpy = vi.spyOn(store, 'reload');

      const result = await store.createBeneficiary(createDto);
      expect(result).toBe(true);
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });
  });
});
