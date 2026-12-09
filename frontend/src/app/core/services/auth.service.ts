import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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

    private readonly formHeaders = new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
    });

    private readonly _currentUser = signal<User | null>(null);

    public readonly currentUser = this._currentUser.asReadonly();

    public loadCurrentUser(): Observable<User> {
        return this.http
            .get<UserDto>(`${environment.apiUrl}/users/me`)
            .pipe(
                map(UserMapper.toDomain),
                tap(user => this._currentUser.set(user))
            );
    }

    public initializeSession(): Observable<void> {
        if (!this.token())
            return of(undefined);

        return this.loadCurrentUser().pipe(
            map(() => undefined),
            catchError(() => {
                this.logout();
                return of(undefined);
            })
        );
    }

    public login(): void {
        this.keycloak.login();
    }

    public logout(): void {
        this.keycloak.logout();
    }

    public token(): string | undefined {
        return this.keycloak.token;
    }
}