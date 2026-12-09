import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Permission } from '../models/permission.model';
import { UserRole } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class PermissionService {
    private readonly authService = inject(AuthService);

    private readonly rolePermissions: Record<UserRole, readonly Permission[]> = {
        [UserRole.ADMIN]: [
            Permission.CREATE_USER,
            Permission.READ_USERS,
            Permission.UPDATE_USER,
            Permission.DELETE_USER,

            Permission.READ_TEAMS,
            Permission.MANAGE_TEAMS,

            Permission.READ_MARAUDES,
            Permission.MANAGE_MARAUDES,

            Permission.READ_BENEFICIARIES,
            Permission.MANAGE_BENEFICIARIES
        ],

        [UserRole.MANAGER]: [
            Permission.READ_USERS,
            Permission.READ_TEAMS,

            Permission.READ_MARAUDES,
            Permission.MANAGE_MARAUDES,

            Permission.READ_BENEFICIARIES,
            Permission.MANAGE_BENEFICIARIES
        ],

        [UserRole.VOLUNTEER]: [
            Permission.READ_MARAUDES,
            Permission.READ_BENEFICIARIES
        ]
    };

    public has(permission: Permission): boolean {
        const user = this.authService.currentUser();

        if (!user) {
            return false;
        }

        return this.rolePermissions[user.role].includes(permission);
    }

    public getDefaultRoute(): string {
        const user = this.authService.currentUser();
        if (!user) {
            this.authService.login();
            return '';
        }

        if (this.has(Permission.READ_USERS)) {
            return '/admin/users';
        }

        if (this.has(Permission.READ_BENEFICIARIES)) {
            return '/beneficiaries';
        }

        this.authService.login();
        return '';
    }
}