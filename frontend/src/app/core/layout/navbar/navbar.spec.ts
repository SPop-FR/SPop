import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Permission } from '../../models/permission.model';
import { PermissionService } from '../../services/permission.service';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  let permissionService: {
    has: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    permissionService = {
      has: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        {
          provide: PermissionService,
          useValue: permissionService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display all navigation links when all permissions are granted', () => {
    permissionService.has.mockReturnValue(true);

    fixture.detectChanges();
    openMobileMenu();

    expect(getNavigationLinks()).toEqual([
      'Utilisateurs',
      'Équipes',
      'Bénéficiaires',
      'Maraudes'
    ]);
  });

  it('should display only maraudes and beneficiaries when users and teams permissions are denied', () => {
    permissionService.has.mockImplementation(
      (permission: Permission) =>
        permission === Permission.READ_MARAUDES ||
        permission === Permission.READ_BENEFICIARIES
    );

    fixture.detectChanges();
    openMobileMenu();

    const links = getNavigationLinks();

    expect(links).toHaveLength(2);
    expect(links).toContain('Maraudes');
    expect(links).toContain('Bénéficiaires');
    expect(links).not.toContain('Utilisateurs');
    expect(links).not.toContain('Équipes');
  });

  it('should display no navigation links when no permission is granted', () => {
    permissionService.has.mockReturnValue(false);

    fixture.detectChanges();
    openMobileMenu();

    expect(getNavigationLinks()).toHaveLength(0);
  });

  it('should display the administration menu when an administration permission is granted', () => {
    permissionService.has.mockImplementation(
      (permission: Permission) =>
        permission === Permission.READ_USERS
    );

    fixture.detectChanges();

    const administrationTrigger = getNavigationMenuTriggers()
      .find(trigger => trigger.textContent?.trim() === 'Administration');

    expect(administrationTrigger).toBeTruthy();
  });

  it('should use the expected permissions for each navigation item', () => {
    permissionService.has.mockReturnValue(false);

    fixture.detectChanges();

    expect(permissionService.has).toHaveBeenCalledWith(
      Permission.READ_USERS
    );
    expect(permissionService.has).toHaveBeenCalledWith(
      Permission.READ_TEAMS
    );
    expect(permissionService.has).toHaveBeenCalledWith(
      Permission.READ_MARAUDES
    );
    expect(permissionService.has).toHaveBeenCalledWith(
      Permission.READ_BENEFICIARIES
    );
  });

  it('should use the expected routes for each navigation link', () => {
    permissionService.has.mockReturnValue(true);

    fixture.detectChanges();
    openMobileMenu();

    const links = getNavigationLinkElements();

    const routes = links.map(
      link => link.getAttribute('href')
    );

    expect(routes).toEqual([
      '/admin/users',
      '/admin/teams',
      '/beneficiaries',
      '/admin/maraudes'
    ]);
  });

  function getNavigationLinks(): string[] {
    return getNavigationLinkElements().map(
      link => link.textContent?.trim() ?? ''
    );
  }

  function getNavigationLinkElements(): HTMLAnchorElement[] {
    const links = fixture.nativeElement.querySelectorAll(
      'div.md\\:hidden [data-testid="nav-link"]'
    ) as NodeListOf<HTMLAnchorElement>;

    return Array.from(links);
  }

  function getNavigationMenuTriggers(): HTMLButtonElement[] {
    const triggers = fixture.nativeElement.querySelectorAll(
      '[hlmnavigationmenutrigger]'
    ) as NodeListOf<HTMLButtonElement>;

    return Array.from(triggers);
  }

  function openMobileMenu(): void {
    const mobileMenuButton = fixture.nativeElement.querySelector(
      'button[aria-label="Ouvrir le menu"]'
    ) as HTMLButtonElement | null;

    expect(mobileMenuButton).toBeTruthy();

    mobileMenuButton?.click();
    fixture.detectChanges();
  }
});