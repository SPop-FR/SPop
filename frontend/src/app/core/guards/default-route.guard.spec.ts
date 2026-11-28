import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router } from '@angular/router';

import { defaultRouteGuard } from './default-route.guard';
import { PermissionService } from '../services/permission.service';

describe('defaultRouteGuard', () => {
    const executeGuard: CanActivateFn = (...guardParameters) =>
        TestBed.runInInjectionContext(() =>
            defaultRouteGuard(...guardParameters)
        );

    let permissionService: {
        getDefaultRoute: ReturnType<typeof vi.fn>;
    };

    let router: {
        parseUrl: ReturnType<typeof vi.fn>;
    };

    beforeEach(() => {
        permissionService = {
            getDefaultRoute: vi.fn()
        };

        router = {
            parseUrl: vi.fn()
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

    it('should redirect to the default route provided by the permission service', () => {
        const urlTree = {
            route: '/admin/users'
        };

        permissionService.getDefaultRoute.mockReturnValue('/admin/users');
        router.parseUrl.mockReturnValue(urlTree);

        const result = executeGuard(
            {} as never,
            {} as never
        );

        expect(result).toBe(urlTree);
        expect(permissionService.getDefaultRoute).toHaveBeenCalled();
        expect(router.parseUrl).toHaveBeenCalledWith('/admin/users');
    });

    it('should redirect a volunteer to the beneficiaries route', () => {
        const urlTree = {
            route: '/beneficiaries'
        };

        permissionService.getDefaultRoute.mockReturnValue('/beneficiaries');
        router.parseUrl.mockReturnValue(urlTree);

        const result = executeGuard(
            {} as never,
            {} as never
        );

        expect(result).toBe(urlTree);
        expect(permissionService.getDefaultRoute).toHaveBeenCalled();
        expect(router.parseUrl).toHaveBeenCalledWith('/beneficiaries');
    });

    it('should redirect unauthenticated users to the login route', () => {
        const urlTree = {
            route: '/login'
        };

        permissionService.getDefaultRoute.mockReturnValue('/login');
        router.parseUrl.mockReturnValue(urlTree);

        const result = executeGuard(
            {} as never,
            {} as never
        );

        expect(result).toBe(urlTree);
        expect(permissionService.getDefaultRoute).toHaveBeenCalled();
        expect(router.parseUrl).toHaveBeenCalledWith('/login');
    });
});