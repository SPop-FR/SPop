import {
    AgeRange,
    AlertLevel,
    BeneficiaryDto,
    BeneficiaryStatus,
    CreateBeneficiaryDto,
    Gender,
    UpdateBeneficiaryDto
} from './beneficiary.model';
import { BeneficiaryMapper } from './beneficiary.mapper';

describe('BeneficiaryMapper', () => {
    it('should map a BeneficiaryDto to a Beneficiary domain object', () => {
        const dto: BeneficiaryDto = {
            id: '00000000-0000-0000-0000-000000000001',
            firstname: 'Jean',
            lastname: 'Dupont',
            age_range: AgeRange.FROM_41_TO_60,
            gender: Gender.MALE,
            usual_location: 'Gare du Nord',
            physical_description: 'Taille moyenne, cheveux gris',
            alert_flag: AlertLevel.MEDIUM,
            status: BeneficiaryStatus.ACTIVE,
            created_at: '2026-09-10T10:00:00Z',
            created_by: '00000000-0000-0000-0000-000000000005',
            updated_at: '2026-09-10T12:00:00Z',
            updated_by: '00000000-0000-0000-0000-000000000005'
        };

        expect(BeneficiaryMapper.toDomain(dto)).toEqual({
            id: '00000000-0000-0000-0000-000000000001',
            firstName: 'Jean',
            lastName: 'Dupont',
            ageRange: AgeRange.FROM_41_TO_60,
            gender: Gender.MALE,
            usualLocation: 'Gare du Nord',
            physicalDescription: 'Taille moyenne, cheveux gris',
            alertFlag: AlertLevel.MEDIUM,
            status: BeneficiaryStatus.ACTIVE,
            createdAt: '2026-09-10T10:00:00Z',
            createdBy: '00000000-0000-0000-0000-000000000005',
            updatedAt: '2026-09-10T12:00:00Z',
            updatedBy: '00000000-0000-0000-0000-000000000005'
        });
    });

    it('should preserve unknown age range and gender', () => {
        const dto: BeneficiaryDto = {
            id: '00000000-0000-0000-0000-000000000002',
            firstname: 'Marie',
            lastname: 'Martin',
            age_range: AgeRange.UNKNOWN,
            gender: Gender.UNKNOWN,
            usual_location: 'Centre-ville',
            physical_description: null,
            alert_flag: AlertLevel.NONE,
            status: BeneficiaryStatus.ACTIVE,
            created_at: '2026-09-10T10:00:00Z',
            created_by: null,
            updated_at: null,
            updated_by: null
        };

        expect(BeneficiaryMapper.toDomain(dto)).toEqual({
            id: '00000000-0000-0000-0000-000000000002',
            firstName: 'Marie',
            lastName: 'Martin',
            ageRange: AgeRange.UNKNOWN,
            gender: Gender.UNKNOWN,
            usualLocation: 'Centre-ville',
            physicalDescription: null,
            alertFlag: AlertLevel.NONE,
            status: BeneficiaryStatus.ACTIVE,
            createdAt: '2026-09-10T10:00:00Z',
            createdBy: null,
            updatedAt: null,
            updatedBy: null
        });
    });

    it('should map a CreateBeneficiaryDto to an API payload', () => {
        const dto: CreateBeneficiaryDto = {
            firstName: 'Jean',
            lastName: 'Dupont',
            ageRange: AgeRange.FROM_41_TO_60,
            gender: Gender.MALE,
            usualLocation: 'Gare du Nord',
            physicalDescription: 'Taille moyenne',
            alertFlag: AlertLevel.HIGH
        };

        expect(BeneficiaryMapper.toCreatePayload(dto)).toEqual({
            firstname: 'Jean',
            lastname: 'Dupont',
            age_range: AgeRange.FROM_41_TO_60,
            gender: Gender.MALE,
            usual_location: 'Gare du Nord',
            physical_description: 'Taille moyenne',
            alert_flag: AlertLevel.HIGH
        });
    });

    it('should map an UpdateBeneficiaryDto to an API payload', () => {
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

        expect(BeneficiaryMapper.toUpdatePayload(dto)).toEqual({
            firstname: 'Jean',
            lastname: 'Dupont',
            age_range: AgeRange.FROM_41_TO_60,
            gender: Gender.MALE,
            usual_location: 'Nouvelle gare',
            physical_description: 'Taille moyenne, cheveux gris',
            alert_flag: AlertLevel.LOW,
            status: BeneficiaryStatus.INACTIVE
        });
    });


});
