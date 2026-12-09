import {
    ComponentFixture,
    TestBed
} from '@angular/core/testing';
import {
    ActivatedRoute,
    Router
} from '@angular/router';
import { signal } from '@angular/core';

import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryStatus,
    Gender,
    UpdateBeneficiaryDto
} from '../../data/beneficiary.model';

import { BeneficiaryStore } from '../../data/beneficiary.store';
import { BeneficiaryProfileComponent } from './beneficiary-profile';

describe('BeneficiaryProfileComponent', () => {
    let component: BeneficiaryProfileComponent;
    let fixture: ComponentFixture<BeneficiaryProfileComponent>;

    const beneficiary: Beneficiary = {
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
    };

    const updateData: UpdateBeneficiaryDto = {
        firstName: 'Jean',
        lastName: 'Dupont',
        ageRange: AgeRange.FROM_41_TO_60,
        gender: Gender.MALE,
        usualLocation: 'Gare du Sud',
        physicalDescription: 'Nouvelle description',
        alertFlag: AlertLevel.HIGH,
        status: BeneficiaryStatus.ACTIVE
    };

    const selectedBeneficiary =
        signal<Beneficiary | null>(beneficiary);

    const beneficiaryStoreMock = {
        selectedBeneficiary,
        isLoadingSelectedBeneficiary: signal(false),
        selectedBeneficiaryError: signal<unknown>(null),

        error: signal<string | null>(null),
        isSubmitting: signal(false),

        loadBeneficiary:
            vi.fn(),

        updateBeneficiary:
            vi.fn(() => Promise.resolve(true)),

        deleteBeneficiary:
            vi.fn(() => Promise.resolve(true))
    };

    const routerMock = {
        navigate: vi.fn(() => Promise.resolve(true))
    };

    const activatedRouteMock = {
        snapshot: {
            paramMap: {
                get: vi.fn(() => '00000000-0000-0000-0000-000000000001')
            }
        }
    };

    beforeEach(async () => {
        vi.clearAllMocks();

        selectedBeneficiary.set(beneficiary);

        beneficiaryStoreMock.isLoadingSelectedBeneficiary
            .set(false);

        beneficiaryStoreMock.selectedBeneficiaryError
            .set(null);

        beneficiaryStoreMock.error.set(null);

        beneficiaryStoreMock.isSubmitting.set(false);

        activatedRouteMock.snapshot.paramMap.get
            .mockReturnValue('00000000-0000-0000-0000-000000000001');

        await TestBed.configureTestingModule({
            imports: [
                BeneficiaryProfileComponent
            ],
            providers: [
                {
                    provide: BeneficiaryStore,
                    useValue: beneficiaryStoreMock
                },
                {
                    provide: Router,
                    useValue: routerMock
                },
                {
                    provide: ActivatedRoute,
                    useValue: activatedRouteMock
                }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(
            BeneficiaryProfileComponent
        );

        component = fixture.componentInstance;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('template', () => {
        it('should display the beneficiary identity', () => {
            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain('Jean');
            expect(text).toContain('Dupont');
            expect(text).toContain('Gare du Nord');
        });

        it('should display the active status', () => {
            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain('Actif');
            expect(text).toContain('Désactiver');
        });

        it('should display the medium alert level', () => {
            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                'Alerte moyenne'
            );
        });

        it('should display personal information', () => {
            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                '41–60 ans'
            );

            expect(text).toContain(
                'Homme'
            );
        });

        it('should display the physical description', () => {
            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                'Veste bleue'
            );
        });

        it('should display the creation date', () => {
            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                '01/01/2026'
            );
        });

        it('should display the loading state', () => {
            beneficiaryStoreMock.isLoadingSelectedBeneficiary
                .set(true);

            fixture.detectChanges();

            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                'Chargement du bénéficiaire...'
            );
        });

        it('should display the not found state', () => {
            beneficiaryStoreMock.isLoadingSelectedBeneficiary
                .set(false);

            beneficiaryStoreMock.selectedBeneficiaryError
                .set(new Error('Not found'));

            selectedBeneficiary.set(null);

            fixture.detectChanges();

            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                'Bénéficiaire introuvable'
            );

            expect(text).toContain(
                'Retour aux bénéficiaires'
            );
        });

        it('should display the inactive state', () => {
            selectedBeneficiary.set({
                ...beneficiary,
                status:
                    BeneficiaryStatus.INACTIVE
            });

            fixture.detectChanges();

            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain('Inactif');
            expect(text).toContain('Réactiver');
        });

        it('should display the high alert level', () => {
            selectedBeneficiary.set({
                ...beneficiary,
                alertFlag:
                    AlertLevel.HIGH
            });

            fixture.detectChanges();

            const text =
                fixture.nativeElement.textContent;

            expect(text).toContain(
                'Alerte élevée'
            );
        });
    });

    describe('initialization', () => {
        it('should load the beneficiary from the route id', () => {
            expect(
                beneficiaryStoreMock.loadBeneficiary
            ).toHaveBeenCalledOnce();

            expect(
                beneficiaryStoreMock.loadBeneficiary
            ).toHaveBeenCalledWith('00000000-0000-0000-0000-000000000001');
        });

        it('should not load a beneficiary with an invalid id', async () => {
            vi.clearAllMocks();

            activatedRouteMock.snapshot.paramMap.get
                .mockReturnValueOnce('invalid');

            await TestBed.resetTestingModule();

            await TestBed.configureTestingModule({
                imports: [
                    BeneficiaryProfileComponent
                ],
                providers: [
                    {
                        provide: BeneficiaryStore,
                        useValue: beneficiaryStoreMock
                    },
                    {
                        provide: Router,
                        useValue: routerMock
                    },
                    {
                        provide: ActivatedRoute,
                        useValue: activatedRouteMock
                    }
                ]
            }).compileComponents();

            const invalidFixture =
                TestBed.createComponent(
                    BeneficiaryProfileComponent
                );

            invalidFixture.detectChanges();

            expect(
                beneficiaryStoreMock.loadBeneficiary
            ).not.toHaveBeenCalled();
        });
    });

    describe('goBack', () => {
        it('should navigate to the beneficiary list', () => {
            component.goBack();

            expect(
                routerMock.navigate
            ).toHaveBeenCalledOnce();

            expect(
                routerMock.navigate
            ).toHaveBeenCalledWith([
                '/beneficiaries'
            ]);
        });
    });

    describe('openEdit', () => {
        it('should open the edit dialog', () => {
            const openSpy = vi.fn();

            Object.defineProperty(
                component,
                'editDialog',
                {
                    value: () => ({
                        open: openSpy
                    })
                }
            );

            component.openEdit();

            expect(openSpy).toHaveBeenCalledOnce();
        });

        it('should not open the dialog without a beneficiary', () => {
            const openSpy = vi.fn();

            Object.defineProperty(
                component,
                'editDialog',
                {
                    value: () => ({
                        open: openSpy
                    })
                }
            );

            selectedBeneficiary.set(null);

            component.openEdit();

            expect(openSpy).not.toHaveBeenCalled();
        });
    });

    describe('submitBeneficiary', () => {
        it('should update the beneficiary successfully', async () => {
            const closeSpy = vi.fn();

            Object.defineProperty(
                component,
                'editDialog',
                {
                    value: () => ({
                        close: closeSpy
                    })
                }
            );

            await component.submitBeneficiary(
                updateData
            );

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).toHaveBeenCalledOnce();

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).toHaveBeenCalledWith(
                beneficiary.id,
                updateData
            );

            expect(closeSpy).toHaveBeenCalledWith({});
        });

        it('should not update when no beneficiary is selected', async () => {
            selectedBeneficiary.set(null);

            await component.submitBeneficiary(
                updateData
            );

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).not.toHaveBeenCalled();
        });

        it('should not update when a create DTO is received', async () => {
            const createData = {
                firstName: 'Nouveau',
                lastName: 'Bénéficiaire',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Gare de Lyon',
                physicalDescription: null,
                alertFlag: AlertLevel.LOW
            };

            await component.submitBeneficiary(
                createData
            );

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).not.toHaveBeenCalled();
        });

        it('should keep the dialog open when update fails', async () => {
            const closeSpy = vi.fn();

            Object.defineProperty(
                component,
                'editDialog',
                {
                    value: () => ({
                        close: closeSpy
                    })
                }
            );

            beneficiaryStoreMock.updateBeneficiary
                .mockResolvedValueOnce(false);

            await component.submitBeneficiary(
                updateData
            );

            expect(closeSpy).not.toHaveBeenCalled();
        });
    });

    describe('toggleStatus', () => {
        it('should deactivate an active beneficiary', async () => {
            await component.toggleStatus();

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).toHaveBeenCalledWith(
                beneficiary.id,
                expect.objectContaining({
                    status:
                        BeneficiaryStatus.INACTIVE
                })
            );
        });

        it('should reactivate an inactive beneficiary', async () => {
            selectedBeneficiary.set({
                ...beneficiary,
                status:
                    BeneficiaryStatus.INACTIVE
            });

            await component.toggleStatus();

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).toHaveBeenCalledWith(
                beneficiary.id,
                expect.objectContaining({
                    status:
                        BeneficiaryStatus.ACTIVE
                })
            );
        });

        it('should not update without a beneficiary', async () => {
            selectedBeneficiary.set(null);

            await component.toggleStatus();

            expect(
                beneficiaryStoreMock.updateBeneficiary
            ).not.toHaveBeenCalled();
        });

        it('should keep the beneficiary unchanged when status update fails', async () => {
            beneficiaryStoreMock.updateBeneficiary
                .mockResolvedValueOnce(false);

            await component.toggleStatus();

            expect(
                selectedBeneficiary()
            ).toEqual(beneficiary);
        });
    });

    describe('confirmDelete', () => {
        it('should select the beneficiary to delete', () => {
            component.confirmDelete(
                beneficiary
            );

            expect(
                component.beneficiaryToDelete()
            ).toEqual(beneficiary);
        });
    });

    describe('deleteBeneficiary', () => {
        it('should delete the beneficiary and navigate back', async () => {
            const closeSpy = vi.fn();

            component.beneficiaryToDelete.set(
                beneficiary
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
                beneficiary.id
            );

            expect(
                component.beneficiaryToDelete()
            ).toBeNull();

            expect(closeSpy).toHaveBeenCalledOnce();

            expect(
                routerMock.navigate
            ).toHaveBeenCalledWith([
                '/beneficiaries'
            ]);
        });

        it('should not delete without a selected beneficiary', async () => {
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

            expect(closeSpy).not.toHaveBeenCalled();

            expect(
                routerMock.navigate
            ).not.toHaveBeenCalled();
        });

        it('should keep the selected beneficiary when deletion fails', async () => {
            const closeSpy = vi.fn();

            beneficiaryStoreMock.deleteBeneficiary
                .mockResolvedValueOnce(false);

            component.beneficiaryToDelete.set(
                beneficiary
            );

            await component.deleteBeneficiary({
                close: closeSpy
            });

            expect(
                component.beneficiaryToDelete()
            ).toEqual(beneficiary);

            expect(closeSpy).not.toHaveBeenCalled();

            expect(
                routerMock.navigate
            ).not.toHaveBeenCalled();
        });
    });
});