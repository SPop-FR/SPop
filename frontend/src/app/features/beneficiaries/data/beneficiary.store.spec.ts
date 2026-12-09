import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { BeneficiaryService } from '../services/beneficiary.service';
import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryStatus,
    CreateBeneficiaryDto,
    Gender,
    UpdateBeneficiaryDto
} from './beneficiary.model';
import { BeneficiaryStore } from './beneficiary.store';

describe('BeneficiaryStore', () => {
    let store: BeneficiaryStore;
    let beneficiaryService: {
        getBeneficiaries: ReturnType<typeof vi.fn>;
        getBeneficiary: ReturnType<typeof vi.fn>;
        createBeneficiary: ReturnType<typeof vi.fn>;
        updateBeneficiary: ReturnType<typeof vi.fn>;
        deleteBeneficiary: ReturnType<typeof vi.fn>;
    };

    const activeBeneficiary: Beneficiary = {
        id: '00000000-0000-0000-0000-000000000001',
        firstName: 'Jean',
        lastName: 'Dupont',
        ageRange: AgeRange.FROM_41_TO_60,
        gender: Gender.MALE,
        usualLocation: 'Gare du Nord',
        physicalDescription: 'Taille moyenne',
        alertFlag: AlertLevel.MEDIUM,
        status: BeneficiaryStatus.ACTIVE,
        createdAt: '2026-09-10T10:00:00Z',
        createdBy: '00000000-0000-0000-0000-000000000005',
        updatedAt: null,
        updatedBy: null
    };

    const inactiveBeneficiary: Beneficiary = {
        id: '00000000-0000-0000-0000-000000000002',
        firstName: 'Marie',
        lastName: 'Martin',
        ageRange: AgeRange.FROM_26_TO_40,
        gender: Gender.FEMALE,
        usualLocation: 'Centre-ville',
        physicalDescription: null,
        alertFlag: AlertLevel.NONE,
        status: BeneficiaryStatus.INACTIVE,
        createdAt: '2026-09-10T11:00:00Z',
        createdBy: '00000000-0000-0000-0000-000000000005',
        updatedAt: '2026-09-10T12:00:00Z',
        updatedBy: '00000000-0000-0000-0000-000000000005'
    };

    const highAlertBeneficiary: Beneficiary = {
        id: '00000000-0000-0000-0000-000000000003',
        firstName: 'Paul',
        lastName: 'Durand',
        ageRange: AgeRange.OVER_60,
        gender: Gender.MALE,
        usualLocation: 'Gare du Sud',
        physicalDescription: 'Barbe blanche',
        alertFlag: AlertLevel.HIGH,
        status: BeneficiaryStatus.ACTIVE,
        createdAt: '2026-09-10T13:00:00Z',
        createdBy: '00000000-0000-0000-0000-000000000005',
        updatedAt: null,
        updatedBy: null
    };

    const createDto: CreateBeneficiaryDto = {
        firstName: 'Sophie',
        lastName: 'Bernard',
        ageRange: AgeRange.FROM_26_TO_40,
        gender: Gender.FEMALE,
        usualLocation: 'Centre-ville',
        physicalDescription: 'Cheveux bruns',
        alertFlag: AlertLevel.LOW
    };

    const updateDto: UpdateBeneficiaryDto = {
        firstName: 'Jean',
        lastName: 'Dupont',
        ageRange: AgeRange.FROM_41_TO_60,
        gender: Gender.MALE,
        usualLocation: 'Nouvelle gare',
        physicalDescription: 'Taille moyenne',
        alertFlag: AlertLevel.LOW,
        status: BeneficiaryStatus.INACTIVE
    };

    beforeEach(() => {
        beneficiaryService = {
            getBeneficiaries: vi.fn().mockReturnValue(
                of([
                    activeBeneficiary,
                    inactiveBeneficiary,
                    highAlertBeneficiary
                ])
            ),
            getBeneficiary: vi.fn().mockReturnValue(
                of(activeBeneficiary)
            ),
            createBeneficiary: vi.fn().mockReturnValue(
                of(activeBeneficiary)
            ),
            updateBeneficiary: vi.fn().mockReturnValue(
                of(activeBeneficiary)
            ),
            deleteBeneficiary: vi.fn().mockReturnValue(
                of(null)
            )
        };

        TestBed.configureTestingModule({
            providers: [
                BeneficiaryStore,
                {
                    provide: BeneficiaryService,
                    useValue: beneficiaryService
                }
            ]
        });

        store = TestBed.inject(BeneficiaryStore);
        TestBed.tick();
    });

    describe('initial loading', () => {
        it('should load beneficiaries', () => {
            expect(
                beneficiaryService.getBeneficiaries
            ).toHaveBeenCalledTimes(1);

            expect(store.beneficiaries()).toEqual([
                activeBeneficiary,
                inactiveBeneficiary,
                highAlertBeneficiary
            ]);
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
            expect(store.filteredBeneficiaries()).toEqual([
                activeBeneficiary,
                inactiveBeneficiary,
                highAlertBeneficiary
            ]);
        });

        it('should filter beneficiaries by first name', () => {
            store.search.set('jean');

            expect(store.filteredBeneficiaries()).toEqual([
                activeBeneficiary
            ]);
        });

        it('should filter beneficiaries by last name', () => {
            store.search.set('durand');

            expect(store.filteredBeneficiaries()).toEqual([
                highAlertBeneficiary
            ]);
        });

        it('should filter beneficiaries by usual location', () => {
            store.search.set('gare');

            expect(store.filteredBeneficiaries()).toEqual([
                activeBeneficiary,
                highAlertBeneficiary
            ]);
        });

        it('should be case insensitive when searching', () => {
            store.search.set('CENTRE');

            expect(store.filteredBeneficiaries()).toEqual([
                inactiveBeneficiary
            ]);
        });

        it('should filter beneficiaries by status', () => {
            store.statusFilter.set(BeneficiaryStatus.INACTIVE);

            expect(store.filteredBeneficiaries()).toEqual([
                inactiveBeneficiary
            ]);
        });

        it('should filter beneficiaries by alert level', () => {
            store.alertLevelFilter.set(AlertLevel.HIGH);

            expect(store.filteredBeneficiaries()).toEqual([
                highAlertBeneficiary
            ]);
        });

        it('should combine search, status and alert filters', () => {
            store.search.set('gare');
            store.statusFilter.set(BeneficiaryStatus.ACTIVE);
            store.alertLevelFilter.set(AlertLevel.HIGH);

            expect(store.filteredBeneficiaries()).toEqual([
                highAlertBeneficiary
            ]);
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

            expect(
                beneficiaryService.getBeneficiaries
            ).toHaveBeenCalledTimes(2);
        });
    });

    describe('selected beneficiary', () => {
        it('should have no selected beneficiary initially', () => {
            expect(store.selectedBeneficiaryId()).toBeNull();
            expect(store.selectedBeneficiary()).toBeNull();
            expect(
                store.isLoadingSelectedBeneficiary()
            ).toBe(false);

            expect(
                beneficiaryService.getBeneficiary
            ).not.toHaveBeenCalled();
        });

        it('should load a beneficiary by id', () => {
            store.loadBeneficiary('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenCalledTimes(1);

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenCalledWith('00000000-0000-0000-0000-000000000001');

            expect(store.selectedBeneficiaryId()).toBe('00000000-0000-0000-0000-000000000001');
            expect(store.selectedBeneficiary()).toEqual(
                activeBeneficiary
            );

            expect(
                store.isLoadingSelectedBeneficiary()
            ).toBe(false);
        });

        it('should clear the selected beneficiary', () => {
            store.loadBeneficiary('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            expect(store.selectedBeneficiary()).toEqual(
                activeBeneficiary
            );

            store.clearSelectedBeneficiary();

            TestBed.tick();

            expect(store.selectedBeneficiaryId()).toBeNull();
            expect(store.selectedBeneficiary()).toBeNull();
        });

        it('should reload the selected beneficiary', () => {
            store.loadBeneficiary('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenCalledTimes(1);

            store.reloadSelectedBeneficiary();

            TestBed.tick();

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenCalledTimes(2);

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenLastCalledWith('00000000-0000-0000-0000-000000000001');
        });

        it('should not reload when no beneficiary is selected', () => {
            store.reloadSelectedBeneficiary();

            TestBed.tick();

            expect(
                beneficiaryService.getBeneficiary
            ).not.toHaveBeenCalled();
        });
    });

    describe('createBeneficiary', () => {
        it('should create a beneficiary and reload beneficiaries', async () => {
            const reloadSpy = vi.spyOn(store, 'reload');

            const result =
                await store.createBeneficiary(createDto);

            expect(result).toBe(true);

            expect(
                beneficiaryService.createBeneficiary
            ).toHaveBeenCalledWith(createDto);

            expect(reloadSpy).toHaveBeenCalledTimes(1);
            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should handle an error when creating a beneficiary', async () => {
            const error =
                new HttpErrorResponse({ status: 422 });

            const reloadSpy =
                vi.spyOn(store, 'reload');

            beneficiaryService.createBeneficiary
                .mockReturnValueOnce(
                    throwError(() => error)
                );

            const result =
                await store.createBeneficiary(createDto);

            expect(result).toBe(false);
            expect(store.error()).toBe(
                'Données invalides.'
            );
            expect(reloadSpy).not.toHaveBeenCalled();
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('updateBeneficiary', () => {
        it('should update a beneficiary and reload beneficiaries', async () => {
            const reloadSpy = vi.spyOn(store, 'reload');

            const result =
                await store.updateBeneficiary(
                    '00000000-0000-0000-0000-000000000001',
                    updateDto
                );

            expect(result).toBe(true);

            expect(
                beneficiaryService.updateBeneficiary
            ).toHaveBeenCalledWith(
                '00000000-0000-0000-0000-000000000001',
                updateDto
            );

            expect(reloadSpy).toHaveBeenCalledTimes(1);
            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should reload the selected beneficiary after update', async () => {
            store.loadBeneficiary('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenCalledTimes(1);

            const reloadSelectedSpy =
                vi.spyOn(
                    store,
                    'reloadSelectedBeneficiary'
                );

            const result =
                await store.updateBeneficiary(
                    '00000000-0000-0000-0000-000000000001',
                    updateDto
                );

            expect(result).toBe(true);

            expect(
                reloadSelectedSpy
            ).toHaveBeenCalledTimes(1);

            TestBed.tick();

            expect(
                beneficiaryService.getBeneficiary
            ).toHaveBeenCalledTimes(2);
        });

        it('should not reload the selected beneficiary when updating another beneficiary', async () => {
            store.loadBeneficiary('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            const reloadSelectedSpy =
                vi.spyOn(
                    store,
                    'reloadSelectedBeneficiary'
                );

            const result =
                await store.updateBeneficiary(
                    '00000000-0000-0000-0000-000000000002',
                    updateDto
                );

            expect(result).toBe(true);

            expect(
                reloadSelectedSpy
            ).not.toHaveBeenCalled();
        });

        it('should handle a forbidden error when updating a beneficiary', async () => {
            const error =
                new HttpErrorResponse({ status: 403 });

            const reloadSpy =
                vi.spyOn(store, 'reload');

            beneficiaryService.updateBeneficiary
                .mockReturnValueOnce(
                    throwError(() => error)
                );

            const result =
                await store.updateBeneficiary(
                    '00000000-0000-0000-0000-000000000001',
                    updateDto
                );

            expect(result).toBe(false);

            expect(store.error()).toBe(
                'Vous n’avez pas les permissions nécessaires.'
            );

            expect(reloadSpy).not.toHaveBeenCalled();
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('deleteBeneficiary', () => {
        it('should delete a beneficiary and reload beneficiaries', async () => {
            const reloadSpy =
                vi.spyOn(store, 'reload');

            const result =
                await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(true);

            expect(
                beneficiaryService.deleteBeneficiary
            ).toHaveBeenCalledWith('00000000-0000-0000-0000-000000000001');

            expect(reloadSpy).toHaveBeenCalledTimes(1);
            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should clear the selected beneficiary after deletion', async () => {
            store.loadBeneficiary('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            expect(
                store.selectedBeneficiaryId()
            ).toBe('00000000-0000-0000-0000-000000000001');

            const result =
                await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(true);
            expect(
                store.selectedBeneficiaryId()
            ).toBeNull();
            expect(
                store.selectedBeneficiary()
            ).toBeNull();
        });

        it('should handle a not found error when deleting a beneficiary', async () => {
            const error =
                new HttpErrorResponse({ status: 404 });

            const reloadSpy =
                vi.spyOn(store, 'reload');

            beneficiaryService.deleteBeneficiary
                .mockReturnValueOnce(
                    throwError(() => error)
                );

            const result =
                await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(false);

            expect(store.error()).toBe(
                'Bénéficiaire introuvable.'
            );

            expect(reloadSpy).not.toHaveBeenCalled();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should handle a conflict when deleting a beneficiary with related records', async () => {
            const error =
                new HttpErrorResponse({ status: 409 });

            const reloadSpy =
                vi.spyOn(store, 'reload');

            beneficiaryService.deleteBeneficiary
                .mockReturnValueOnce(
                    throwError(() => error)
                );

            const result =
                await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(false);

            expect(store.error()).toBe(
                'Ce bénéficiaire ne peut pas être supprimé car il possède des données associées. Désactivez-le plutôt.'
            );

            expect(reloadSpy).not.toHaveBeenCalled();
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('error handling', () => {
        it('should handle an unexpected HTTP error', async () => {
            const error =
                new HttpErrorResponse({ status: 500 });

            const reloadSpy =
                vi.spyOn(store, 'reload');

            beneficiaryService.deleteBeneficiary
                .mockReturnValueOnce(
                    throwError(() => error)
                );

            const result =
                await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(false);

            expect(store.error()).toBe(
                'Une erreur est survenue.'
            );

            expect(reloadSpy).not.toHaveBeenCalled();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should handle a non-HTTP error', async () => {
            const reloadSpy =
                vi.spyOn(store, 'reload');

            beneficiaryService.deleteBeneficiary
                .mockReturnValueOnce(
                    throwError(
                        () => new Error('Network failure')
                    )
                );

            const result =
                await store.deleteBeneficiary('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(false);

            expect(store.error()).toBe(
                'Erreur réseau ou inconnue.'
            );

            expect(reloadSpy).not.toHaveBeenCalled();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should clear a previous error before a new operation', async () => {
            const error =
                new HttpErrorResponse({ status: 422 });

            beneficiaryService.createBeneficiary
                .mockReturnValueOnce(
                    throwError(() => error)
                );

            await store.createBeneficiary(createDto);

            expect(store.error()).toBe(
                'Données invalides.'
            );

            beneficiaryService.createBeneficiary
                .mockReturnValueOnce(
                    of(activeBeneficiary)
                );

            const reloadSpy =
                vi.spyOn(store, 'reload');

            const result =
                await store.createBeneficiary(
                    createDto
                );

            expect(result).toBe(true);
            expect(reloadSpy).toHaveBeenCalledTimes(1);
            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });
    });
});