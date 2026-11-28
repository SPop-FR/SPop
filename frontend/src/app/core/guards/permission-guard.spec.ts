import { TestBed } from '@angular/core/testing';
import {
    ActivatedRouteSnapshot,
    CanActivateFn,
    Router
} from '@angular/router';

import { permissionGuard } from './permission-guard';
import { Permission } from '../models/permission.model';
import { PermissionService } from '../services/permission.service';

describe('permissionGuard', () => {
    const executeGuard: CanActivateFn = (...guardParameters) =>
        TestBed.runInInjectionContext(() =>
            permissionGuard(...guardParameters)
        );

    let permissionService: {
        has: ReturnType<typeof vi.fn>;
    };

    let router: {
        createUrlTree: ReturnType<typeof vi.fn>;
    };

    beforeEach(() => {
        permissionService = {
            has: vi.fn()
        };

        router = {
            createUrlTree: vi.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                {
                    provide: PermissionService,
                    useValue: permissionService
                },
                {
                    provide: Router,
                    useValue: router
                }
            ]
        });
    });

    it('should allow access when the required permission is granted', () => {
        permissionService.has.mockReturnValue(true);

        const route = {
            data: {
                permission: Permission.READ_USERS
            }
        } as unknown as ActivatedRouteSnapshot;

        const result = executeGuard(
            route,
            {} as never
        );

        expect(result).toBe(true);
        expect(permissionService.has).toHaveBeenCalledWith(
            Permission.READ_USERS
        );
        expect(router.createUrlTree).not.toHaveBeenCalled();
    });

    it('should deny access when the required permission is missing', () => {
        const urlTree = {
            redirectTo: '/'
        };

        permissionService.has.mockReturnValue(false);
        router.createUrlTree.mockReturnValue(urlTree);

        const route = {
            data: {
                permission: Permission.READ_USERS
            }
        } as unknown as ActivatedRouteSnapshot;

        const result = executeGuard(
            route,
            {} as never
        );

        expect(result).toBe(urlTree);
        expect(permissionService.has).toHaveBeenCalledWith(
            Permission.READ_USERS
        );
        expect(router.createUrlTree).toHaveBeenCalledWith(['/']);
    });

    it('should allow access when no permission is required', () => {
        const route = {
            data: {}
        } as unknown as ActivatedRouteSnapshot;

        const result = executeGuard(
            route,
            {} as never
        );

        expect(result).toBe(true);
        expect(permissionService.has).not.toHaveBeenCalled();
        expect(router.createUrlTree).not.toHaveBeenCalled();
    });

    it('should deny access when the permission service denies access', () => {
        permissionService.has.mockReturnValue(false);

        const route = {
            data: {
                permission: Permission.MANAGE_TEAMS
            }
        } as unknown as ActivatedRouteSnapshot;

        const result = executeGuard(
            route,
            {} as never
        );

        expect(result).not.toBe(true);
        expect(permissionService.has).toHaveBeenCalledWith(
            Permission.MANAGE_TEAMS
        );
    });
});