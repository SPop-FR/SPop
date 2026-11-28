import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, UserDto } from '../models/user.model';
import { UserMapper } from '../models/user.mapper';

export interface LoginResponse {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private static readonly TOKEN_KEY = 'access_token';

    private readonly formHeaders = new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
    });

    private readonly _token = signal<string | null>(localStorage.getItem(AuthService.TOKEN_KEY));

    public readonly token = this._token.asReadonly();
    public readonly isAuthenticated = computed(() => this.token() !== null);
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
        if (!this.token()) {
            return of(undefined);
        }

        return this.loadCurrentUser().pipe(
            map(() => undefined),
            catchError(() => {
                this.logout();
                return of(undefined);
            })
        );
    }

    public login(email: string, mdp: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(
            `${environment.apiUrl}/auth/login`,
            this.createLoginBody(email, mdp),
            { headers: this.formHeaders }
        ).pipe(
            tap(({ access_token }) => this.setToken(access_token))
        );
    }

    public logout(): void {
        this.clearToken();
        this._currentUser.set(null);
    }

    private createLoginBody(email: string, password: string): string {
        const body = new URLSearchParams();
        body.set('grant_type', 'password');
        body.set('username', email);
        body.set('password', password);
        return body.toString();
    }

    private setToken(token: string): void {
        localStorage.setItem(AuthService.TOKEN_KEY, token);
        this._token.set(token);
    }

    private clearToken(): void {
        localStorage.removeItem(AuthService.TOKEN_KEY);
        this._token.set(null);
    }
}