import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmNavigationMenuImports } from '@spartan-ng/helm/navigation-menu';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu, lucideX, lucideLogOut } from '@ng-icons/lucide';
import { Permission } from '../../models/permission.model';
import { PermissionService } from '../../services/permission.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { AuthService } from '../../services/auth.service';

interface NavigationItem {
  readonly label: string;
  readonly route: string;
  readonly permission: Permission;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, HlmNavigationMenuImports, NgIcon, HlmButtonImports],
  providers: [
    provideIcons({
      lucideMenu,
      lucideX,
      lucideLogOut,
    }),
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  private readonly permissionService = inject(PermissionService);
  protected readonly authService = inject(AuthService);

  readonly isMobileMenuOpen = signal(false);

  readonly adminItems: readonly NavigationItem[] = [
    {
      label: 'Utilisateurs',
      route: '/admin/users',
      permission: Permission.READ_USERS,
    },
    {
      label: 'Équipes',
      route: '/admin/teams',
      permission: Permission.READ_TEAMS,
    },
  ];

  readonly maraudeItem: NavigationItem = {
    label: 'Maraudes',
    route: '/admin/maraudes',
    permission: Permission.READ_MARAUDES,
  };

  readonly beneficiaryItem: NavigationItem = {
    label: 'Bénéficiaires',
    route: '/beneficiaries',
    permission: Permission.READ_BENEFICIARIES,
  };

  hasPermission(permission: Permission): boolean {
    return this.permissionService.has(permission);
  }

  hasAnyPermission(items: readonly NavigationItem[]): boolean {
    return items.some((item) => this.hasPermission(item.permission));
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((isOpen) => !isOpen);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }
}
