import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, UserDto } from '../models/user.model';
import { UserMapper } from '../models/user.mapper';
import Keycloak from 'keycloak-js';

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly keycloak = inject(Keycloak);
  private readonly router = inject(Router);

  private readonly _currentUser = signal<User | null>(null);

  public readonly currentUser = this._currentUser.asReadonly();

  public loadCurrentUser(): Observable<User | undefined> {
    return this.http.get<UserDto>(`${environment.apiUrl}/users/me`).pipe(
      map(UserMapper.toDomain),
      tap((user) => this._currentUser.set(user)),
      catchError((error: HttpErrorResponse) => {
        this._currentUser.set(null);
        if (error.status === 401) {
          if (error.error["detail"].toLowerCase().includes('log back in'))
            this.reloadPage();
          else this.router.navigate(['/error', 'unauthorized']);
        } else if (error.status === 403) this.router.navigate(['/error', 'forbidden']);
        else this.router.navigate(['/error', 'server-error']);
        return of(undefined);
      })
    );
  }

  protected reloadPage(): void {
    window.location.reload();
  }

  public initializeSession(): Observable<void> {
    if (!this.token()) return of(undefined);

    return this.loadCurrentUser().pipe(
      map(() => undefined)
    );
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
