import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';

describe('LoginComponent', () => {
    let component: LoginComponent;
    let fixture: ComponentFixture<LoginComponent>;
    let authService: {
        login: ReturnType<typeof vi.fn>;
    };

    beforeEach(async () => {
        authService = {
            login: vi.fn()
        };

        await TestBed.configureTestingModule({
            imports: [LoginComponent],
            providers: [
                {
                    provide: AuthService,
                    useValue: authService
                }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LoginComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create with an invalid form', () => {
        expect(component).toBeTruthy();
        expect(component.loginForm.invalid).toBe(true);
    });

    it('should not start Keycloak login when the form is invalid', () => {
        component.onSubmit();

        expect(authService.login).not.toHaveBeenCalled();
        expect(component.isLoading()).toBe(false);
    });

    it('should start Keycloak login when the form is valid', () => {
        component.loginForm.setValue({
            email: 'jean@spop.fr',
            password: 'secret'
        });

        component.onSubmit();

        expect(authService.login).toHaveBeenCalledOnce();
        expect(authService.login).toHaveBeenCalledWith();
        expect(component.isLoading()).toBe(true);
        expect(component.errorMessage()).toBe('');
    });

    it('should clear an old error before starting login', () => {
        component.loginForm.setValue({
            email: 'jean@spop.fr',
            password: 'secret'
        });
        component.errorMessage.set('Ancienne erreur');

        component.onSubmit();

        expect(component.errorMessage()).toBe('');
    });

    it('should disable the submit button when the form is invalid', () => {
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
