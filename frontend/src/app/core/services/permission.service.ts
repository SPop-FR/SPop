import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Permission } from '../models/permission.model';

@Injectable({
    providedIn: 'root'
})
export class PermissionService {
    private readonly authService = inject(AuthService);

    public has(permission: Permission): boolean {
        const user = this.authService.currentUser();

        return user?.permissions.includes(permission) ?? false;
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