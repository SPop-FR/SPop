import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot
} from '@angular/router';

import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() =>
      authGuard(...guardParameters)
    );

  let authService: {
    isAuthenticated: ReturnType<typeof vi.fn>;
  };

  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authService = {
      isAuthenticated: vi.fn()
    };

    router = {
      createUrlTree: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: authService
        },
        {
          provide: Router,
          useValue: router
        }
      ]
    });
  });

  it('should allow access when the user is authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);

    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/admin/users' } as RouterStateSnapshot
    );

    expect(result).toBe(true);
    expect(router.createUrlTree).not.toHaveBeenCalled();
  });

  it('should redirect to login when the user is not authenticated', () => {
    const urlTree = {
      redirectTo: '/login'
    };

    authService.isAuthenticated.mockReturnValue(false);
    router.createUrlTree.mockReturnValue(urlTree);

    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/admin/users' } as RouterStateSnapshot
    );

    expect(result).toBe(urlTree);
    expect(router.createUrlTree).toHaveBeenCalledWith(
      ['/login'],
      {
        queryParams: {
          returnUrl: '/admin/users'
        }
      }
    );
  });

});
