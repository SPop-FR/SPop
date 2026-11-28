import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { PermissionService } from '../services/permission.service';

export const defaultRouteGuard: CanActivateFn = () => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);

    return router.parseUrl(
        permissionService.getDefaultRoute()
    );
};