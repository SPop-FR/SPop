import { CreateUserDto, UpdateUserDto, User, UserDto } from './user.model';

export const UserMapper = {
    toDomain(dto: UserDto): User {
        return {
            id: dto.id,
            email: dto.email,
            role: dto.role,
            firstName: dto.first_name,
            lastName: dto.last_name,
            isActive: dto.is_active,
            hasDrivingLicense: dto.has_driving_license,
            picturePath: dto.picture_path
        };
    },

    toCreatePayload(dto: CreateUserDto) {
        return {
            email: dto.email,
            password: dto.password,
            role: dto.role,
            first_name: dto.firstName,
            last_name: dto.lastName,
            has_driving_license: dto.hasDrivingLicense
        };
    },

    toUpdatePayload(dto: UpdateUserDto) {
        return {
            email: dto.email,
            role: dto.role,
            first_name: dto.firstName,
            last_name: dto.lastName,
            has_driving_license: dto.hasDrivingLicense,
            is_active: dto.isActive
        };
    }
};