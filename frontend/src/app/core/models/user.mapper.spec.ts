import { UserDto, UserRole } from './user.model';
import { UserMapper } from './user.mapper';
import { Permission } from './permission.model';

describe('mapUserDtoToUser', () => {
    it('should map a UserDto to a User', () => {
        const dto: UserDto = {
            id: '00000000-0000-0000-0000-000000000001',
            email: 'admin@spop.fr',
            role: UserRole.ADMIN,
            first_name: 'Jean',
            last_name: 'Dupont',
            is_active: true,
            has_driving_license: true,
            picture_path: null,
            permissions: [Permission.READ_USERS]
        };

        const result = UserMapper.toDomain(dto);

        expect(result).toEqual({
            id: '00000000-0000-0000-0000-000000000001',
            email: 'admin@spop.fr',
            role: UserRole.ADMIN,
            firstName: 'Jean',
            lastName: 'Dupont',
            isActive: true,
            hasDrivingLicense: true,
            picturePath: null,
            permissions: [Permission.READ_USERS]
        });
    });
});