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
  const { authenticated, grantedRoles } = authData;

  // TODO: Implement roles from keycloak
  // const requiredRole = route.data['role'];
  // if (!requiredRole) {
  //   return false;
  // }

  // const hasRequiredRole = (role: string): boolean =>
  //   Object.values(grantedRoles.resourceRoles).some((roles) => roles.includes(role));

  // if (authenticated && hasRequiredRole(requiredRole)) {
  //   return true;
  // }
  if (authenticated) {
    return true;
  }
  authService.login();
  return false;
};
export const authGuard = createAuthGuard<CanActivateFn>(isAccessAllowed);
