import { TestBed } from '@angular/core/testing';
import {
    HttpTestingController,
    provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { BeneficiaryService } from './beneficiary.service';
import {
    AgeRange,
    AlertLevel,
    BeneficiaryDto,
    BeneficiaryStatus,
    CreateBeneficiaryDto,
    Gender,
    UpdateBeneficiaryDto
} from '../data/beneficiary.model';
import { environment } from '../../../../environments/environment';

describe('BeneficiaryService', () => {
    let service: BeneficiaryService;
    let httpMock: HttpTestingController;

    const api = `${environment.apiUrl}/beneficiaries`;

    const beneficiaryDto: BeneficiaryDto = {
        id: 1,
        firstname: 'Jean',
        lastname: 'Dupont',
        age_range: AgeRange.FROM_41_TO_60,
        gender: Gender.MALE,
        usual_location: 'Gare du Nord',
        physical_description: 'Taille moyenne, cheveux gris',
        alert_flag: AlertLevel.MEDIUM,
        status: BeneficiaryStatus.ACTIVE,
        created_at: '2026-09-10T10:00:00Z',
        created_by: 5,
        updated_at: '2026-09-10T12:00:00Z',
        updated_by: 5
    };

    const secondBeneficiaryDto: BeneficiaryDto = {
        id: 2,
        firstname: 'Marie',
        lastname: 'Martin',
        age_range: AgeRange.UNKNOWN,
        gender: Gender.UNKNOWN,
        usual_location: 'Centre-ville',
        physical_description: null,
        alert_flag: AlertLevel.NONE,
        status: BeneficiaryStatus.ACTIVE,
        created_at: '2026-09-10T11:00:00Z',
        created_by: 5,
        updated_at: null,
        updated_by: null
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                BeneficiaryService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        });

        service = TestBed.inject(BeneficiaryService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('getBeneficiaries', () => {
        it('should get and map beneficiaries', () => {
            let result: import('../data/beneficiary.model').Beneficiary[] = [];

            service.getBeneficiaries().subscribe(beneficiaries => {
                result = beneficiaries;
            });

            const request = httpMock.expectOne(api);

            expect(request.request.method).toBe('GET');

            request.flush([
                beneficiaryDto,
                secondBeneficiaryDto
            ]);

            expect(result).toEqual([
                {
                    id: 1,
                    firstName: 'Jean',
                    lastName: 'Dupont',
                    ageRange: AgeRange.FROM_41_TO_60,
                    gender: Gender.MALE,
                    usualLocation: 'Gare du Nord',
                    physicalDescription: 'Taille moyenne, cheveux gris',
                    alertFlag: AlertLevel.MEDIUM,
                    status: BeneficiaryStatus.ACTIVE,
                    createdAt: '2026-09-10T10:00:00Z',
                    createdBy: 5,
                    updatedAt: '2026-09-10T12:00:00Z',
                    updatedBy: 5
                },
                {
                    id: 2,
                    firstName: 'Marie',
                    lastName: 'Martin',
                    ageRange: AgeRange.UNKNOWN,
                    gender: Gender.UNKNOWN,
                    usualLocation: 'Centre-ville',
                    physicalDescription: null,
                    alertFlag: AlertLevel.NONE,
                    status: BeneficiaryStatus.ACTIVE,
                    createdAt: '2026-09-10T11:00:00Z',
                    createdBy: 5,
                    updatedAt: null,
                    updatedBy: null
                }
            ]);
        });
    });

    describe('getBeneficiary', () => {
        it('should get and map a beneficiary', () => {
            let result:
                import('../data/beneficiary.model').Beneficiary
                | undefined;

            service.getBeneficiary(1).subscribe(beneficiary => {
                result = beneficiary;
            });

            const request = httpMock.expectOne(`${api}/1`);

            expect(request.request.method).toBe('GET');

            request.flush(beneficiaryDto);

            expect(result).toEqual({
                id: 1,
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription: 'Taille moyenne, cheveux gris',
                alertFlag: AlertLevel.MEDIUM,
                status: BeneficiaryStatus.ACTIVE,
                createdAt: '2026-09-10T10:00:00Z',
                createdBy: 5,
                updatedAt: '2026-09-10T12:00:00Z',
                updatedBy: 5
            });
        });
    });

    describe('createBeneficiary', () => {
        it('should create a beneficiary and map the response', () => {
            const dto: CreateBeneficiaryDto = {
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription: 'Taille moyenne',
                alertFlag: AlertLevel.HIGH
            };

            let result:
                import('../data/beneficiary.model').Beneficiary
                | undefined;

            service.createBeneficiary(dto).subscribe(beneficiary => {
                result = beneficiary;
            });

            const request = httpMock.expectOne(api);

            expect(request.request.method).toBe('POST');

            expect(request.request.body).toEqual({
                firstname: 'Jean',
                lastname: 'Dupont',
                age_range: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usual_location: 'Gare du Nord',
                physical_description: 'Taille moyenne',
                alert_flag: AlertLevel.HIGH
            });

            request.flush(beneficiaryDto);

            expect(result).toEqual({
                id: 1,
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Gare du Nord',
                physicalDescription: 'Taille moyenne, cheveux gris',
                alertFlag: AlertLevel.MEDIUM,
                status: BeneficiaryStatus.ACTIVE,
                createdAt: '2026-09-10T10:00:00Z',
                createdBy: 5,
                updatedAt: '2026-09-10T12:00:00Z',
                updatedBy: 5
            });
        });
    });

    describe('updateBeneficiary', () => {
        it('should update a beneficiary and map the response', () => {
            const dto: UpdateBeneficiaryDto = {
                firstName: 'Jean',
                lastName: 'Dupont',
                ageRange: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usualLocation: 'Nouvelle gare',
                physicalDescription: 'Taille moyenne, cheveux gris',
                alertFlag: AlertLevel.LOW,
                status: BeneficiaryStatus.INACTIVE
            };

            let result:
                import('../data/beneficiary.model').Beneficiary
                | undefined;

            service.updateBeneficiary(1, dto).subscribe(beneficiary => {
                result = beneficiary;
            });

            const request = httpMock.expectOne(`${api}/1`);

            expect(request.request.method).toBe('PUT');

            expect(request.request.body).toEqual({
                firstname: 'Jean',
                lastname: 'Dupont',
                age_range: AgeRange.FROM_41_TO_60,
                gender: Gender.MALE,
                usual_location: 'Nouvelle gare',
                physical_description: 'Taille moyenne, cheveux gris',
                alert_flag: AlertLevel.LOW,
                status: BeneficiaryStatus.INACTIVE
            });

            request.flush(secondBeneficiaryDto);

            expect(result).toEqual({
                id: 2,
                firstName: 'Marie',
                lastName: 'Martin',
                ageRange: AgeRange.UNKNOWN,
                gender: Gender.UNKNOWN,
                usualLocation: 'Centre-ville',
                physicalDescription: null,
                alertFlag: AlertLevel.NONE,
                status: BeneficiaryStatus.ACTIVE,
                createdAt: '2026-09-10T11:00:00Z',
                createdBy: 5,
                updatedAt: null,
                updatedBy: null
            });
        });
    });

    describe('deleteBeneficiary', () => {
        it('should delete a beneficiary', () => {
            let result: void | null = null;

            service.deleteBeneficiary(1).subscribe(value => {
                result = value;
            });

            const request = httpMock.expectOne(`${api}/1`);

            expect(request.request.method).toBe('DELETE');

            request.flush(null);

            expect(result).toBeNull();
        });
    });
});