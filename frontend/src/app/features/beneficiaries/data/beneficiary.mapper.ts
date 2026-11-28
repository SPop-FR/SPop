import {
    AgeRange,
    AlertLevel,
    Beneficiary,
    BeneficiaryDto,
    BeneficiaryStatus,
    CreateBeneficiaryDto,
    Gender,
    UpdateBeneficiaryDto
} from './beneficiary.model';

export class BeneficiaryMapper {
    static toDomain(dto: BeneficiaryDto): Beneficiary {
        return {
            id: dto.id,
            firstName: dto.firstname,
            lastName: dto.lastname,
            ageRange: dto.age_range,
            gender: dto.gender,
            usualLocation: dto.usual_location,
            physicalDescription: dto.physical_description,
            alertFlag: dto.alert_flag,
            status: dto.status,
            createdAt: dto.created_at,
            createdBy: dto.created_by,
            updatedAt: dto.updated_at,
            updatedBy: dto.updated_by
        };
    }

    static toCreatePayload(dto: CreateBeneficiaryDto): {
        firstname: string;
        lastname: string;
        age_range?: AgeRange;
        gender?: Gender;
        usual_location: string;
        physical_description?: string | null;
        alert_flag: AlertLevel;
    } {
        return {
            firstname: dto.firstName,
            lastname: dto.lastName,
            age_range: dto.ageRange,
            gender: dto.gender,
            usual_location: dto.usualLocation,
            physical_description: dto.physicalDescription,
            alert_flag: dto.alertFlag
        };
    }

    static toUpdatePayload(dto: UpdateBeneficiaryDto): {
        firstname: string;
        lastname: string;
        age_range?: AgeRange;
        gender?: Gender;
        usual_location: string;
        physical_description?: string | null;
        alert_flag: AlertLevel;
        status: BeneficiaryStatus;
    } {
        return {
            firstname: dto.firstName,
            lastname: dto.lastName,
            age_range: dto.ageRange,
            gender: dto.gender,
            usual_location: dto.usualLocation,
            physical_description: dto.physicalDescription,
            alert_flag: dto.alertFlag,
            status: dto.status
        };
    }
}