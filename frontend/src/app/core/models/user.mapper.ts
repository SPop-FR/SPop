import { User, UserDto } from './user.model';

export class UserMapper {
    static toDomain(dto: UserDto): User {
        return {
            id: dto.id,
            email: dto.email,
            role: dto.role,
            firstName: dto.first_name,
            lastName: dto.last_name,
            isActive: dto.is_active,
            hasDrivingLicense: dto.has_driving_license,
            picturePath: dto.picture_path,
            permissions: dto.permissions
        };
    }
}