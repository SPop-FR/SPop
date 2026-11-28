export enum AlertLevel {
    NONE = 'none',
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high'
}

export enum BeneficiaryStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive'
}

export enum Gender {
    MALE = 'male',
    FEMALE = 'female',
    UNKNOWN = 'unknown'
}

export enum AgeRange {
    UNDER_18 = 'under_18',
    FROM_18_TO_25 = '18_25',
    FROM_26_TO_40 = '26_40',
    FROM_41_TO_60 = '41_60',
    OVER_60 = 'over_60',
    UNKNOWN = 'unknown'
}

export interface BeneficiaryDto {
    id: number;
    firstname: string;
    lastname: string;
    age_range: AgeRange;
    gender: Gender;
    usual_location: string;
    physical_description: string | null;
    alert_flag: AlertLevel;
    status: BeneficiaryStatus;
    created_at: string;
    created_by: number | null;
    updated_at: string | null;
    updated_by: number | null;
}

export interface Beneficiary {
    id: number;
    firstName: string;
    lastName: string;
    ageRange: AgeRange;
    gender: Gender;
    usualLocation: string;
    physicalDescription: string | null;
    alertFlag: AlertLevel;
    status: BeneficiaryStatus;
    createdAt: string;
    createdBy: number | null;
    updatedAt: string | null;
    updatedBy: number | null;
}

export interface CreateBeneficiaryDto {
    firstName: string;
    lastName: string;
    ageRange?: AgeRange;
    gender?: Gender;
    usualLocation: string;
    physicalDescription?: string | null;
    alertFlag: AlertLevel;
}

export interface UpdateBeneficiaryDto {
    firstName: string;
    lastName: string;
    ageRange?: AgeRange;
    gender?: Gender;
    usualLocation: string;
    physicalDescription?: string | null;
    alertFlag: AlertLevel;
    status: BeneficiaryStatus;
}

export interface BeneficiaryQuery {
    page: number;
    pageSize: number;
}