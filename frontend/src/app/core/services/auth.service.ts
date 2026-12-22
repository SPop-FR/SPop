import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { from, map, Observable, of } from 'rxjs';
import { CurrentUserResponse, UsersService } from '@/client';
import Keycloak from 'keycloak-js';

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersApi = inject(UsersService);
  private readonly keycloak = inject(Keycloak);
  private readonly router = inject(Router);

  private readonly _currentUser = signal<CurrentUserResponse | null>(null);

  public readonly currentUser = this._currentUser.asReadonly();

  public loadCurrentUser(): Observable<CurrentUserResponse | undefined> {
    return from(this.usersApi.readCurrentUser({ throwOnError: false })).pipe(
      map((result) => {
        const { data, error, response } = result as {
          data?: CurrentUserResponse;
          error?: unknown;
          response?: { status?: number };
        };
        if (error !== undefined || !data) {
          this._currentUser.set(null);
          const status = response?.status;
          const detail =
            typeof error === 'object' &&
            error !== null &&
            'detail' in error &&
            typeof error.detail === 'string'
              ? error.detail
              : '';
          if (status === 401) {
            if (detail.toLowerCase().includes('log back in')) this.reloadPage();
            else this.router.navigate(['/error', 'unauthorized']);
          } else if (status === 403) {
            this.router.navigate(['/error', 'forbidden']);
          } else {
            this.router.navigate(['/error', 'server-error']);
          }
          return undefined;
        }

        this._currentUser.set(data);
        return data;
      }),
    );
  }

  protected reloadPage(): void {
    window.location.reload();
  }

  public initializeSession(): Observable<void> {
    if (!this.token()) return of(undefined);

    return this.loadCurrentUser().pipe(map(() => undefined));
  }

  public login(redirectUri?: string): void {
    this.keycloak.login({ redirectUri });
  }

  public logout(redirectUri?: string): void {
    this.keycloak.logout({ redirectUri });
  }

  public authenticated(): boolean {
    return this.keycloak.authenticated;
  }

  public token(): string | undefined {
    return this.keycloak.token;
  }
}
