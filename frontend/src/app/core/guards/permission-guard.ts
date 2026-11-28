import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';

import { Permission } from '../models/permission.model';
import { PermissionService } from '../services/permission.service';

export const permissionGuard: CanActivateFn = (
    route: ActivatedRouteSnapshot
) => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);

    const permission = route.data['permission'] as Permission | undefined;

    if (!permission) {
        return true;
    }

    if (permissionService.has(permission)) {
        return true;
    }

    return router.createUrlTree(['/']);
};