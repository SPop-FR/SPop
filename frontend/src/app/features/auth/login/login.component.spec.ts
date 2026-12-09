import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';

import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';
import { PermissionService } from '../../../core/services/permission.service';
import { UserRole } from '../../../core/models/user.model';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  let authService: {
    login: ReturnType<typeof vi.fn>;
    loadCurrentUser: ReturnType<typeof vi.fn>;
  };

  let permissionService: {
    getDefaultRoute: ReturnType<typeof vi.fn>;
  };

  let router: {
    navigate: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      login: vi.fn(),
      loadCurrentUser: vi.fn()
    };

    permissionService = {
      getDefaultRoute: vi.fn()
    };

    router = {
      navigate: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        {
          provide: AuthService,
          useValue: authService
        },
        {
          provide: Router,
          useValue: router
        },
        {
          provide: PermissionService,
          useValue: permissionService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with an invalid form', () => {
    expect(component.loginForm.invalid).toBe(true);
    expect(component.isLoading()).toBe(false);
    expect(component.errorMessage()).toBe('');
  });

  it('should not login when the form is invalid', () => {
    component.onSubmit();

    expect(authService.login).not.toHaveBeenCalled();
    expect(component.isLoading()).toBe(false);
  });

  it('should login with the form credentials when the form is valid', () => {
    authService.login.mockReturnValue(of({
      access_token: 'test-token'
    }));

    authService.loadCurrentUser.mockReturnValue(of({
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: UserRole.ADMIN,
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    }));

    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(authService.login).toHaveBeenCalledOnce();
    expect(authService.login).toHaveBeenCalledWith(
      'jean@spop.fr',
      'secret'
    );
  });

  it('should load the current user after a successful login', () => {
    authService.login.mockReturnValue(of({
      access_token: 'test-token'
    }));

    authService.loadCurrentUser.mockReturnValue(of({
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: UserRole.ADMIN,
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    }));

    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(authService.loadCurrentUser).toHaveBeenCalledOnce();
  });

  it('should navigate admin users after an admin login', () => {
    authService.login.mockReturnValue(of({
      access_token: 'test-token'
    }));

    authService.loadCurrentUser.mockReturnValue(of({
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: UserRole.ADMIN,
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    }));

    permissionService.getDefaultRoute.mockReturnValue('/admin/users');

    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(permissionService.getDefaultRoute).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/admin/users']);
  });

  it('should navigate manager to admin users', () => {
    authService.login.mockReturnValue(of({
      access_token: 'test-token'
    }));

    authService.loadCurrentUser.mockReturnValue(of({
      id: '00000000-0000-0000-0000-000000000002',
      email: 'manager@spop.fr',
      role: UserRole.MANAGER,
      firstName: 'Marie',
      lastName: 'Martin',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    }));

    permissionService.getDefaultRoute.mockReturnValue('/admin/users');

    component.loginForm.setValue({
      email: 'manager@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(permissionService.getDefaultRoute).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/admin/users']);
  });

  it('should navigate to beneficiaries after a volunteer login', () => {
    authService.login.mockReturnValue(of({
      access_token: 'test-token'
    }));

    authService.loadCurrentUser.mockReturnValue(of({
      id: '00000000-0000-0000-0000-000000000003',
      email: 'volunteer@spop.fr',
      role: UserRole.VOLUNTEER,
      firstName: 'Paul',
      lastName: 'Durand',
      isActive: true,
      hasDrivingLicense: false,
      picturePath: null
    }));

    permissionService.getDefaultRoute.mockReturnValue('/beneficiaries');

    component.loginForm.setValue({
      email: 'volunteer@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(permissionService.getDefaultRoute).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/beneficiaries']);
  });

  it('should stop loading when login fails', () => {
    authService.login.mockReturnValue(
      throwError(() => new Error('Unauthorized'))
    );

    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'wrong-password'
    });

    component.onSubmit();

    expect(component.isLoading()).toBe(false);
  });

  it('should stop loading when loading the current user fails', () => {
    authService.login.mockReturnValue(of({
      access_token: 'test-token'
    }));

    authService.loadCurrentUser.mockReturnValue(
      throwError(() => new Error('Unable to load current user'))
    );

    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(component.isLoading()).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should clear the previous error message when submitting a valid form', () => {
    authService.login.mockReturnValue(
      throwError(() => new Error('Unauthorized'))
    );

    component.errorMessage.set('Ancienne erreur');

    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    component.onSubmit();

    expect(component.errorMessage()).toBe('');
  });

  it('should disable the submit button when the form is invalid', () => {
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });

  it('should enable the submit button when the form is valid', () => {
    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(false);
  });

  it('should disable the submit button while loading', () => {
    component.loginForm.setValue({
      email: 'jean@spop.fr',
      password: 'secret'
    });

    component.isLoading.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });
});