import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';

import { BeneficiaryListComponent } from './beneficiary-list';
import { BeneficiaryStore } from '../../data/beneficiary.store';

import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryStatus,
    CreateBeneficiaryDto,
    Gender,
    UpdateBeneficiaryDto
} from '../../data/beneficiary.model';

describe('BeneficiaryListComponent', () => {
    let component: BeneficiaryListComponent;
    let fixture: ComponentFixture<BeneficiaryListComponent>;

    const beneficiaries = signal<Beneficiary[]>([
        {
            id: '00000000-0000-0000-0000-000000000001',
            firstName: 'Jean',
            lastName: 'Dupont',
            ageRange: AgeRange.FROM_41_TO_60,
            gender: Gender.MALE,
            usualLocation: 'Gare du Nord',
            physicalDescription: 'Veste bleue',
            alertFlag: AlertLevel.MEDIUM,
            status: BeneficiaryStatus.ACTIVE,
            createdAt: '2026-01-01T10:00:00Z',
            createdBy: '00000000-0000-0000-0000-000000000001',
            updatedAt: null,
            updatedBy: null
        },
        {
            id: '00000000-0000-0000-0000-000000000002',
            firstName: 'Marie',
            lastName: 'Martin',
            ageRange: AgeRange.UNKNOWN,
            gender: Gender.UNKNOWN,
            usualLocation: 'Place de la République',
            physicalDescription: null,
            alertFlag: AlertLevel.NONE,
            status: BeneficiaryStatus.INACTIVE,
            createdAt: '2026-01-02T10:00:00Z',
            createdBy: '00000000-0000-0000-0000-000000000001',
            updatedAt: null,
            updatedBy: null
        }
    ]);

    const beneficiaryStoreMock = {
        beneficiaries,

        filteredBeneficiaries: signal(
            beneficiaries()
        ),

        search: signal(''),

        statusFilter:
            signal<BeneficiaryStatus | null>(null),

        alertLevelFilter:
            signal<AlertLevel | null>(null),

        isLoading: signal(false),

        error:
            signal<string | null>(null),

        isSubmitting:
            signal(false),

        createBeneficiary:
            vi.fn(() => Promise.resolve(true)),

        updateBeneficiary:
            vi.fn(() => Promise.resolve(true)),

        deleteBeneficiary:
            vi.fn(() => Promise.resolve(true))
    };

    const routerMock = {
        navigate:
            vi.fn(() => Promise.resolve(true))
    };

    const createData: CreateBeneficiaryDto = {
        firstName: 'Nouveau',
        lastName: 'Bénéficiaire',
        ageRange: AgeRange.FROM_26_TO_40,
        gender: Gender.MALE,
        usualLocation: 'Gare de Lyon',
        physicalDescription: 'Manteau noir',
        alertFlag: AlertLevel.LOW
    };

    const updateData: UpdateBeneficiaryDto = {
        firstName: 'Jean',
        lastName: 'Dupont',
        ageRange: AgeRange.FROM_41_TO_60,
        gender: Gender.MALE,
        usualLocation: 'Gare du Sud',
        physicalDescription: 'Nouvelle description',
        alertFlag: AlertLevel.HIGH,
        status: BeneficiaryStatus.INACTIVE
    };

    beforeEach(async () => {
        vi.clearAllMocks();

        beneficiaryStoreMock.error.set(null);
        beneficiaryStoreMock.isSubmitting.set(false);

        await TestBed.configureTestingModule({
            imports: [
                BeneficiaryListComponent
            ],

            providers: [
                {
                    provide: BeneficiaryStore,
                    useValue: beneficiaryStoreMock
                },
                {
                    provide: Router,
                    useValue: routerMock
                }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(
            BeneficiaryListComponent
        );

        component =
            fixture.componentInstance;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('openProfile', () => {
        it('should navigate to the beneficiary profile', () => {
            component.openProfile(
                beneficiaries()[0]
            );

            expect(
                routerMock.navigate
            ).toHaveBeenCalledOnce();

            expect(
                routerMock.navigate
            ).toHaveBeenCalledWith([
                '/beneficiaries',
                '00000000-0000-0000-0000-000000000001'
            ]);
        });
    });

    describe('openEdit', () => {
        it('should select the beneficiary', () => {
            const beneficiary =
                beneficiaries()[0];

            component.openEdit(
                beneficiary
            );

            expect(
                component.selectedBeneficiary()
            ).toEqual(beneficiary);
        });

        it('should open the beneficiary dialog', () => {
            const openSpy = vi.fn();

            Object.defineProperty(
                component,
                'beneficiaryDialog',
                {
                    value: () => ({
                        open: openSpy
                    })
                }
            );

            component.openEdit(
                beneficiaries()[0]
            );

            expect(
                openSpy
            ).toHaveBeenCalledOnce();
        });
    });

    describe('submitBeneficiary in create mode', () => {
        it('should create a beneficiary successfully', async () => {
            await component.submitBeneficiary(
                createData
            );

            expect(
                beneficiaryStoreMock.createBeneficiary
            ).toHaveBeenCalledOnce();

            expect(
                beneficiaryStoreMock.createBeneficiary
            ).toHaveBeenCalledWith(
                createData
            );

            expect(
                component.selectedBeneficiary()
            ).toBeNull();
        });

        it('should not create a beneficiary when an update DTO is received', async () => {
            await component.submitBeneficiary(
                updateData
            );

            expect(
                beneficiaryStoreMock.createBeneficiary
            ).not.toHaveBeenCalled();

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).not.toHaveBeenCalled();
        });
    });

    describe('submitBeneficiary in edit mode', () => {
        beforeEach(() => {
            component.selectedBeneficiary.set(
                beneficiaries()[0]
            );
        });

        it('should update the selected beneficiary successfully', async () => {
            await component.submitBeneficiary(
                updateData
            );

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).toHaveBeenCalledOnce();

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).toHaveBeenCalledWith(
                beneficiaries()[0].id,
                updateData
            );

            expect(
                component.selectedBeneficiary()
            ).toBeNull();
        });

        it('should not update when a create DTO is received', async () => {
            await component.submitBeneficiary(
                createData
            );

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).not.toHaveBeenCalled();

            expect(
                beneficiaryStoreMock.createBeneficiary
            ).not.toHaveBeenCalled();

            expect(
                component.selectedBeneficiary()
            ).toEqual(
                beneficiaries()[0]
            );
        });

        it('should keep the selection when update fails', async () => {
            beneficiaryStoreMock.updateBeneficiary
                .mockResolvedValueOnce(false);

            await component.submitBeneficiary(
                updateData
            );

            expect(
                component.selectedBeneficiary()
            ).toEqual(
                beneficiaries()[0]
            );
        });
    });

    describe('confirmDelete', () => {
        it('should select the beneficiary to delete', () => {
            const beneficiary =
                beneficiaries()[1];

            component.confirmDelete(
                beneficiary
            );

            expect(
                component.beneficiaryToDelete()
            ).toEqual(
                beneficiary
            );
        });
    });

    describe('deleteBeneficiary', () => {
        it('should delete the selected beneficiary successfully', async () => {
            const closeSpy = vi.fn();

            component.beneficiaryToDelete.set(
                beneficiaries()[0]
            );

            await component.deleteBeneficiary({
                close: closeSpy
            });

            expect(
                beneficiaryStoreMock.deleteBeneficiary
            ).toHaveBeenCalledOnce();

            expect(
                beneficiaryStoreMock.deleteBeneficiary
            ).toHaveBeenCalledWith(
                beneficiaries()[0].id
            );

            expect(
                component.beneficiaryToDelete()
            ).toBeNull();

            expect(
                closeSpy
            ).toHaveBeenCalledOnce();
        });

        it('should not delete when no beneficiary is selected', async () => {
            const closeSpy = vi.fn();

            component.beneficiaryToDelete.set(
                null
            );

            await component.deleteBeneficiary({
                close: closeSpy
            });

            expect(
                beneficiaryStoreMock.deleteBeneficiary
            ).not.toHaveBeenCalled();

            expect(
                closeSpy
            ).not.toHaveBeenCalled();
        });

        it('should keep the selected beneficiary when deletion fails', async () => {
            const closeSpy = vi.fn();

            beneficiaryStoreMock.deleteBeneficiary
                .mockResolvedValueOnce(false);

            component.beneficiaryToDelete.set(
                beneficiaries()[0]
            );

            await component.deleteBeneficiary({
                close: closeSpy
            });

            expect(
                component.beneficiaryToDelete()
            ).toEqual(
                beneficiaries()[0]
            );

            expect(
                closeSpy
            ).not.toHaveBeenCalled();
        });
    });
});