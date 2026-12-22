import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppShell } from './app-shell';
import { AuthService } from '../../services/auth.service';

describe('AppShell', () => {
  let component: AppShell;
  let fixture: ComponentFixture<AppShell>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            currentUser: () => null,
            login: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppShell);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the navbar', () => {
    const navbar = fixture.nativeElement.querySelector('app-navbar');

    expect(navbar).toBeTruthy();
  });

  it('should display the main content area', () => {
    const main = fixture.nativeElement.querySelector('main');

    expect(main).toBeTruthy();
  });

  it('should display the router outlet inside the main content area', () => {
    const main = fixture.nativeElement.querySelector('main');
    const routerOutlet = main?.querySelector('router-outlet');

    expect(routerOutlet).toBeTruthy();
  });

  it('should display the footer', () => {
    const footer = fixture.nativeElement.querySelector('app-footer');

    expect(footer).toBeTruthy();
  });
});
