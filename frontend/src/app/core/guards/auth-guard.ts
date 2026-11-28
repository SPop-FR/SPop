import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Sécurité UX et conformité stricte avec la documentation Angular (UrlTree au lieu de redirection impérative)
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
