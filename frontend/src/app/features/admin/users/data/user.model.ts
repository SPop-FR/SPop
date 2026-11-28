export enum UserRole {
    ADMIN = 'admin',
    MANAGER = 'manager',
    VOLUNTEER = 'volunteer'
}

export interface UserDto {
    id: number;
    email: string;
    role: UserRole;
    first_name: string;
    last_name: string;
    is_active: boolean;
    has_driving_license: boolean;
    picture_path?: string | null;
}

export interface User {
    id: number;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    isActive: boolean;
    hasDrivingLicense: boolean;
    picturePath?: string | null;
}

export interface CreateUserDto {
    email: string;
    password: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    hasDrivingLicense: boolean;
}

export interface UpdateUserDto {
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    hasDrivingLicense: boolean;
    isActive: boolean;
}

export interface UserQuery {
    page: number;
    pageSize: number;
}