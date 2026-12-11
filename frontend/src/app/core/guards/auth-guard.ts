import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  CanActivateFn,
  UrlTree,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';

const isAccessAllowed = async (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
  authData: AuthGuardData,
): Promise<boolean | UrlTree> => {
  const authService = inject(AuthService);
  const { authenticated } = authData;
  if (authenticated) {
    return true;
  }
  authService.login();
  return false;
};
export const authGuard = createAuthGuard<CanActivateFn>(isAccessAllowed);
