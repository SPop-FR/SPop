import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth-guard';
import { defaultRouteGuard } from './core/guards/default-route.guard';
import { permissionGuard } from './core/guards/permission-guard';
import { Permission } from './core/models/permission.model';

export const routes: Routes = [
  {
    path: 'error',
    children: [
      {
        path: 'server-error',
        loadComponent: () =>
          import('./core/errors/server-error/server-error').then((m) => m.ServerError),
      },
      {
        path: 'forbidden',
        loadComponent: () =>
          import('./core/errors/forbidden/forbidden').then((m) => m.Forbidden),
      },
      {
        path: 'unauthorized',
        loadComponent: () =>
          import('./core/errors/unauthorized/unauthorized').then((m) => m.Unauthorized),
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/app-shell/app-shell').then((m) => m.AppShell),
    children: [
      {
        path: '',
        canActivate: [defaultRouteGuard],
        pathMatch: 'full',
        children: [],
      },

      {
        path: 'admin/users',
        canActivate: [permissionGuard],
        data: {
          permission: Permission.READ_USERS,
        },
        loadComponent: () =>
          import('./features/admin/users/pages/user-admin/user-admin').then(
            (m) => m.UserAdminComponent,
          ),
      },

      {
        path: 'admin/teams',
        canActivate: [permissionGuard],
        data: {
          permission: Permission.READ_TEAMS,
        },
        loadComponent: () =>
          import('./features/admin/teams/pages/team-admin/team-admin').then(
            (m) => m.TeamAdminComponent,
          ),
      },

      {
        path: 'admin/maraudes',
        canActivate: [permissionGuard],
        data: {
          permission: Permission.READ_MARAUDES,
        },
        loadComponent: () =>
          import('./features/admin/maraudes/pages/maraude-admin/maraude-admin').then(
            (m) => m.MaraudeAdminComponent,
          ),
      },

      {
        path: 'beneficiaries',
        canActivate: [permissionGuard],
        data: {
          permission: Permission.READ_BENEFICIARIES,
        },
        loadComponent: () =>
          import('./features/beneficiaries/pages/beneficiary-list/beneficiary-list').then(
            (m) => m.BeneficiaryListComponent,
          ),
      },

      {
        path: 'beneficiaries/:id',
        canActivate: [permissionGuard],
        data: {
          permission: Permission.READ_BENEFICIARIES,
        },
        loadComponent: () =>
          import('./features/beneficiaries/pages/beneficiary-profile/beneficiary-profile').then(
            (m) => m.BeneficiaryProfileComponent,
          ),
      },

      {
        path: '**',
        canActivate: [defaultRouteGuard],
        children: [],
      },
    ],
  },
];
