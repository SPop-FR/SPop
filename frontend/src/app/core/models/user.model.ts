import { Permission } from './permission.model';

export type UserRole = string;

export interface UserDto {
    id: string;
    email: string;
    role: UserRole;
    first_name: string;
    last_name: string;
    is_active: boolean;
    has_driving_license: boolean;
    picture_path: string | null;
    permissions: Permission[];
}

export interface User {
    id: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    isActive: boolean;
    hasDrivingLicense: boolean;
    picturePath: string | null;
    permissions: Permission[];
}