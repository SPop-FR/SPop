export type UserRole = string;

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
