import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';
import { PermissionService } from './permission.service';
import { Permission } from '../models/permission.model';
import { User, UserRole } from '../models/user.model';

describe('PermissionService', () => {
    let service: PermissionService;
    let currentUser: User | null;
    let login: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        currentUser = null;
        login = vi.fn();

        TestBed.configureTestingModule({
            providers: [
                PermissionService,
                {
                    provide: AuthService,
                    useValue: {
                        currentUser: () => currentUser,
                        login
                    }
                }
            ]
        });

        service = TestBed.inject(PermissionService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should deny all permissions when no user is authenticated', () => {
        expect(service.has(Permission.READ_USERS)).toBe(false);
        expect(service.has(Permission.READ_BENEFICIARIES)).toBe(false);
        expect(service.has(Permission.MANAGE_MARAUDES)).toBe(false);
    });

    it('should grant all permissions to an admin', () => {
        currentUser = createUser('admin', Object.values(Permission));

        for (const permission of Object.values(Permission)) {
            expect(service.has(permission)).toBe(true);
        }
    });

    it('should not infer permissions from the mirrored role', () => {
        currentUser = createUser('admin', []);

        expect(service.has(Permission.UPDATE_USER)).toBe(false);
    });

    it('should grant only the expected permissions to a manager', () => {
        currentUser = createUser('manager', [
            Permission.READ_USERS,
            Permission.READ_TEAMS,
            Permission.READ_MARAUDES,
            Permission.MANAGE_MARAUDES,
            Permission.READ_BENEFICIARIES,
            Permission.MANAGE_BENEFICIARIES
        ]);

        expect(service.has(Permission.READ_USERS)).toBe(true);
        expect(service.has(Permission.READ_TEAMS)).toBe(true);
        expect(service.has(Permission.READ_MARAUDES)).toBe(true);
        expect(service.has(Permission.MANAGE_MARAUDES)).toBe(true);
        expect(service.has(Permission.READ_BENEFICIARIES)).toBe(true);
        expect(service.has(Permission.MANAGE_BENEFICIARIES)).toBe(true);

        expect(service.has(Permission.CREATE_USER)).toBe(false);
        expect(service.has(Permission.UPDATE_USER)).toBe(false);
        expect(service.has(Permission.DELETE_USER)).toBe(false);
        expect(service.has(Permission.MANAGE_TEAMS)).toBe(false);
    });

    it('should grant only the expected permissions to a volunteer', () => {
        currentUser = createUser('volunteer', [
            Permission.READ_MARAUDES,
            Permission.READ_BENEFICIARIES
        ]);

        expect(service.has(Permission.READ_MARAUDES)).toBe(true);
        expect(service.has(Permission.READ_BENEFICIARIES)).toBe(true);

        expect(service.has(Permission.READ_USERS)).toBe(false);
        expect(service.has(Permission.READ_TEAMS)).toBe(false);
        expect(service.has(Permission.MANAGE_MARAUDES)).toBe(false);
        expect(service.has(Permission.MANAGE_BENEFICIARIES)).toBe(false);
    });

    it('should return admin users as the default route for an admin', () => {
        currentUser = createUser('admin', [Permission.READ_USERS]);

        expect(service.getDefaultRoute()).toBe('/admin/users');
    });

    it('should return admin users as the default route for a manager', () => {
        currentUser = createUser('manager', [Permission.READ_USERS]);

        expect(service.getDefaultRoute()).toBe('/admin/users');
    });

    it('should return beneficiaries as the default route for a volunteer', () => {
        currentUser = createUser('volunteer', [
            Permission.READ_BENEFICIARIES
        ]);

        expect(service.getDefaultRoute()).toBe('/beneficiaries');
    });

    it('should start login and return server-error route when no user is authenticated', () => {
        expect(service.getDefaultRoute()).toBe('/error/server-error');
        expect(login).toHaveBeenCalledWith(window.location.origin);
    });

    it('should return server-error route when user has no landing permission', () => {
        currentUser = createUser('volunteer', []);

        expect(service.getDefaultRoute()).toBe('/error/server-error');
        expect(login).not.toHaveBeenCalled();
    });
});

function createUser(role: UserRole, permissions: Permission[]): User {
    return {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'user@spop.fr',
        role,
        firstName: 'Jean',
        lastName: 'Dupont',
        isActive: true,
        hasDrivingLicense: false,
        picturePath: null,
        permissions
    };
}