import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmNavigationMenuImports } from '@spartan-ng/helm/navigation-menu';

import { Permission } from '../../models/permission.model';
import { PermissionService } from '../../services/permission.service';

interface NavigationItem {
  readonly label: string;
  readonly route: string;
  readonly permission: Permission;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    HlmNavigationMenuImports
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Navbar {
  private readonly permissionService = inject(PermissionService);

  readonly isMobileMenuOpen = signal(false);

  readonly adminItems: readonly NavigationItem[] = [
    {
      label: 'Utilisateurs',
      route: '/admin/users',
      permission: Permission.READ_USERS
    },
    {
      label: 'Équipes',
      route: '/admin/teams',
      permission: Permission.READ_TEAMS
    }
  ];

  readonly maraudeItem: NavigationItem = {
    label: 'Maraudes',
    route: '/admin/maraudes',
    permission: Permission.READ_MARAUDES
  };

  readonly beneficiaryItem: NavigationItem = {
    label: 'Bénéficiaires',
    route: '/beneficiaries',
    permission: Permission.READ_BENEFICIARIES
  };

  hasPermission(permission: Permission): boolean {
    return this.permissionService.has(permission);
  }

  hasAnyPermission(items: readonly NavigationItem[]): boolean {
    return items.some(item => this.hasPermission(item.permission));
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(isOpen => !isOpen);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }
}