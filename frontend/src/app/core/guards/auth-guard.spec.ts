import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  RouterStateSnapshot
} from '@angular/router';
import Keycloak from 'keycloak-js';

import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() =>
      authGuard(...guardParameters)
    );

  let authService: {
    login: ReturnType<typeof vi.fn>;
  };
  let keycloakMock: {
    authenticated: boolean;
  };

  beforeEach(() => {
    authService = {
      login: vi.fn()
    };
    keycloakMock = {
      authenticated: false
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: authService
        },
        {
          provide: Keycloak,
          useValue: keycloakMock
        }
      ]
    });
  });

  it('should allow access when Keycloak authenticates the user', async () => {
    keycloakMock.authenticated = true;

    const result = await executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/admin/users' } as RouterStateSnapshot
    );

    expect(result).toBe(true);
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('should start Keycloak login when the user is not authenticated', async () => {
    const result = await executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/admin/users' } as RouterStateSnapshot
    );

    expect(result).toBe(false);
    expect(authService.login).toHaveBeenCalledOnce();
  });
});
