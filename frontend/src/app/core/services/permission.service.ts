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
            this.authService.login(window.location.origin);
            return '/error/server-error';
        }

        if (this.has(Permission.READ_USERS)) {
            return '/admin/users';
        }

        if (this.has(Permission.READ_BENEFICIARIES)) {
            return '/beneficiaries';
        }

        return '/error/server-error';
    }
}