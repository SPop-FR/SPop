import { CreateUserDto, UpdateUserDto, UserDto, UserRole } from './user.model';
import { UserMapper } from './user.mapper';

describe('UserMapper', () => {

    it('should map a UserDto to a User domain object', () => {
        const dto: UserDto = {
            id: '00000000-0000-0000-0000-000000000001',
            email: 'jean@example.com',
            role: UserRole.VOLUNTEER,
            first_name: 'Jean',
            last_name: 'Dupont',
            is_active: true,
            has_driving_license: true,
            picture_path: '/uploads/jean.jpg'
        };

        expect(UserMapper.toDomain(dto)).toEqual({
            id: '00000000-0000-0000-0000-000000000001',
            email: 'jean@example.com',
            role: UserRole.VOLUNTEER,
            firstName: 'Jean',
            lastName: 'Dupont',
            isActive: true,
            hasDrivingLicense: true,
            picturePath: '/uploads/jean.jpg'
        });
    });

    it('should preserve a null picture path', () => {
        const dto: UserDto = {
            id: '00000000-0000-0000-0000-000000000002',
            email: 'marie@example.com',
            role: UserRole.MANAGER,
            first_name: 'Marie',
            last_name: 'Martin',
            is_active: true,
            has_driving_license: false,
            picture_path: null
        };

        expect(UserMapper.toDomain(dto).picturePath).toBeNull();
    });

    it('should map a UserDto without a picture path', () => {
        const dto: UserDto = {
            id: '00000000-0000-0000-0000-000000000003',
            email: 'paul@example.com',
            role: UserRole.ADMIN,
            first_name: 'Paul',
            last_name: 'Durand',
            is_active: false,
            has_driving_license: false
        };

        expect(UserMapper.toDomain(dto).picturePath).toBeUndefined();
    });

    it('should map a CreateUserDto to an API payload', () => {
        const dto: CreateUserDto = {
            email: 'jean@example.com',
            password: 'password123',
            role: UserRole.VOLUNTEER,
            firstName: 'Jean',
            lastName: 'Dupont',
            hasDrivingLicense: true
        };

        expect(UserMapper.toCreatePayload(dto)).toEqual({
            email: 'jean@example.com',
            password: 'password123',
            role: UserRole.VOLUNTEER,
            first_name: 'Jean',
            last_name: 'Dupont',
            has_driving_license: true
        });
    });

    it('should map an UpdateUserDto to an API payload', () => {
        const dto: UpdateUserDto = {
            email: 'jean.updated@example.com',
            role: UserRole.MANAGER,
            firstName: 'Jean',
            lastName: 'Dupont',
            hasDrivingLicense: false,
            isActive: false
        };

        expect(UserMapper.toUpdatePayload(dto)).toEqual({
            email: 'jean.updated@example.com',
            role: UserRole.MANAGER,
            first_name: 'Jean',
            last_name: 'Dupont',
            has_driving_license: false,
            is_active: false
        });
    });
});