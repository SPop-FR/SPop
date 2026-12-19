import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { GenericError } from './generic-error';

describe('GenericError', () => {
  let component: GenericError;
  let fixture: ComponentFixture<GenericError>;
  let authServiceMock: { logout: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      logout: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GenericError],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(GenericError);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', '500 Server Error');
    fixture.componentRef.setInput('message', 'Une erreur est survenue.');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and render title and message', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('500 Server Error');
    expect(fixture.nativeElement.textContent).toContain('Une erreur est survenue.');
  });

  it('hides optional buttons by default and shows them when enabled', () => {
    expect(fixture.nativeElement.querySelectorAll('button').length).toBe(0);

    fixture.componentRef.setInput('homeButton', true);
    fixture.componentRef.setInput('logoutButton', true);
    fixture.detectChanges();

    const buttonsText = fixture.nativeElement.textContent;
    expect(buttonsText).toContain('Accueil');
    expect(buttonsText).toContain('Se déconnecter');
  });

  it('navigates home and delegates logout with origin redirectUri', () => {
    const replace = vi
      .spyOn(component as unknown as { redirectHome: () => void }, 'redirectHome')
      .mockImplementation(() => undefined);

    component.home();
    component.logout();

    expect(replace).toHaveBeenCalledOnce();
    expect(authServiceMock.logout).toHaveBeenCalledWith(window.location.origin);
  });
});
