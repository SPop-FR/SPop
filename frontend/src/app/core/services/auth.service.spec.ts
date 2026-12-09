import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { AuthService, LoginResponse } from './auth.service';
import { environment } from '../../../environments/environment';
import { withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../interceptors/auth-interceptor';

describe('AuthService', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor])
        ),
        provideHttpClientTesting()
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    const service = TestBed.inject(AuthService);

    expect(service).toBeTruthy();

  });

  it('should start unauthenticated when no token exists', () => {
    const service = TestBed.inject(AuthService);

    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);

  });

  it('should restore the token from localStorage', () => {
    localStorage.setItem('access_token', 'stored-token');

    const service = TestBed.inject(AuthService);

    expect(service.token()).toBe('stored-token');
    expect(service.isAuthenticated()).toBe(true);

  });

  it('should send the login request with the expected form data', () => {
    const service = TestBed.inject(AuthService);

    const response: LoginResponse = {
      access_token: 'new-token',
      token_type: 'bearer',
      expires_in: 3600
    };

    service.login('jean@spop.fr', 'secret').subscribe();

    const request = httpMock.expectOne(
      `${environment.apiUrl}/auth/login`
    );

    expect(request.request.method).toBe('POST');

    expect(
      request.request.headers.get('Content-Type')
    ).toBe('application/x-www-form-urlencoded');

    const body = new URLSearchParams(
      request.request.body as string
    );

    expect(body.get('grant_type')).toBe('password');
    expect(body.get('username')).toBe('jean@spop.fr');
    expect(body.get('password')).toBe('secret');

    request.flush(response);

  });

  it('should store the access token after a successful login', () => {
    const service = TestBed.inject(AuthService);

    const response: LoginResponse = {
      access_token: 'new-token'
    };

    service.login('jean@spop.fr', 'secret').subscribe();

    const request = httpMock.expectOne(
      `${environment.apiUrl}/auth/login`
    );

    request.flush(response);

    expect(service.token()).toBe('new-token');
    expect(service.isAuthenticated()).toBe(true);
    expect(localStorage.getItem('access_token')).toBe('new-token');

  });

  it('should not store a token when login fails', () => {
    const service = TestBed.inject(AuthService);

    service.login('jean@spop.fr', 'wrong-password').subscribe({
      error: () => undefined
    });

    const request = httpMock.expectOne(
      `${environment.apiUrl}/auth/login`
    );

    request.flush(
      {
        detail: 'Incorrect email or password'
      },
      {
        status: 401,
        statusText: 'Unauthorized'
      }
    );

    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('access_token')).toBeNull();

  });

  it('should load the current user', () => {
    const service = TestBed.inject(AuthService);

    const response = {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: 'admin',
      first_name: 'Jean',
      last_name: 'Dupont',
      is_active: true,
      has_driving_license: true,
      picture_path: null
    };

    service.loadCurrentUser().subscribe(user => {
      expect(user).toEqual({
        id: '00000000-0000-0000-0000-000000000001',
        email: 'admin@spop.fr',
        role: 'admin',
        firstName: 'Jean',
        lastName: 'Dupont',
        isActive: true,
        hasDrivingLicense: true,
        picturePath: null
      });
    });

    const request = httpMock.expectOne(
      `${environment.apiUrl}/users/me`
    );

    expect(request.request.method).toBe('GET');

    request.flush(response);

    expect(service.currentUser()).toEqual({
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: 'admin',
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    });
  });

  it('should start without a current user', () => {
    const service = TestBed.inject(AuthService);

    expect(service.currentUser()).toBeNull();
  });

  it('should not load the current user when no token exists', () => {
    const service = TestBed.inject(AuthService);

    service.initializeSession().subscribe();

    expect(service.currentUser()).toBeNull();
    httpMock.expectNone(`${environment.apiUrl}/users/me`);
  });

  it('should load the current user when a token exists', () => {
    localStorage.setItem('access_token', 'stored-token');

    const service = TestBed.inject(AuthService);

    service.initializeSession().subscribe();

    const request = httpMock.expectOne(
      `${environment.apiUrl}/users/me`
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization')).toBe(
      'Bearer stored-token'
    );

    request.flush({
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: 'admin',
      first_name: 'Jean',
      last_name: 'Dupont',
      is_active: true,
      has_driving_license: true,
      picture_path: null
    });

    expect(service.currentUser()).toEqual({
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@spop.fr',
      role: 'admin',
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    });
  });

  it('should clear the session when loading the current user fails', () => {
    localStorage.setItem('access_token', 'invalid-token');

    const service = TestBed.inject(AuthService);

    service.initializeSession().subscribe();

    const request = httpMock.expectOne(
      `${environment.apiUrl}/users/me`
    );

    request.flush(
      {
        detail: 'Could not validate credentials'
      },
      {
        status: 401,
        statusText: 'Unauthorized'
      }
    );

    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('should clear the token when logging out', () => {
    localStorage.setItem('access_token', 'stored-token');

    const service = TestBed.inject(AuthService);

    expect(service.token()).toBe('stored-token');
    expect(service.isAuthenticated()).toBe(true);

    service.logout();

    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('access_token')).toBeNull();

  });
});