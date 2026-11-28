import { TestBed } from '@angular/core/testing';
import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';

import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() =>
      authInterceptor(req, next)
    );

  let authService: {
    token: ReturnType<typeof vi.fn>;
  };

  let next: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    authService = {
      token: vi.fn()
    };

    next = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: authService
        }
      ]
    });

  });

  it('should forward the request unchanged when there is no token', () => {
    authService.token.mockReturnValue(null);

    const request = new HttpRequest(
      'GET',
      '/api/users'
    );

    interceptor(
      request,
      next as HttpHandlerFn
    );

    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith(request);

  });

  it('should add the bearer token to the request', () => {
    authService.token.mockReturnValue('test-token');

    const request = new HttpRequest(
      'GET',
      '/api/users'
    );

    interceptor(
      request,
      next as HttpHandlerFn
    );

    expect(next).toHaveBeenCalledOnce();

    const interceptedRequest =
      next.mock.calls[0][0] as HttpRequest<unknown>;

    expect(
      interceptedRequest.headers.get('Authorization')
    ).toBe('Bearer test-token');

    expect(interceptedRequest).not.toBe(request);

  });
});