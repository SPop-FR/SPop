import { ApplicationInitStatus } from '@angular/core';
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { of } from 'rxjs';

import { App } from './app';
import { appConfig } from './app.config';
import { AuthService } from './core/services/auth.service';

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;

  let authServiceMock: {
    initializeSession: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authServiceMock = {
      initializeSession: vi.fn().mockReturnValue(of(undefined))
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        ...appConfig.providers,
        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]
    }).compileComponents();

    await TestBed.inject(ApplicationInitStatus).donePromise;

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the authentication session at bootstrap', () => {
    expect(authServiceMock.initializeSession).toHaveBeenCalledTimes(1);
  });
});