import { TestBed } from '@angular/core/testing';
import {
    HttpTestingController,
    provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import Keycloak from 'keycloak-js';

import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';
import { Permission } from '../models/permission.model';
import { User, UserDto } from '../models/user.model';

describe('AuthService', () => {
    let service: AuthService;
    let httpMock: HttpTestingController;
    let keycloakMock: {
        token: string | undefined;
        authenticated: boolean;
        login: ReturnType<typeof vi.fn>;
        logout: ReturnType<typeof vi.fn>;
    };
    let routerMock: {
        navigate: ReturnType<typeof vi.fn>;
    };

    const userDto: UserDto = {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'admin@spop.fr',
        role: 'admin',
        first_name: 'Jean',
        last_name: 'Dupont',
        is_active: true,
        has_driving_license: true,
        picture_path: null,
        permissions: Object.values(Permission)
    };

    const user: User = {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'admin@spop.fr',
        role: 'admin',
        firstName: 'Jean',
        lastName: 'Dupont',
        isActive: true,
        hasDrivingLicense: true,
        picturePath: null,
        permissions: Object.values(Permission)
    };

    beforeEach(() => {
        keycloakMock = {
            token: undefined,
            authenticated: false,
            login: vi.fn(),
            logout: vi.fn()
        };
        routerMock = {
            navigate: vi.fn().mockResolvedValue(true)
        };

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                {
                    provide: Keycloak,
                    useValue: keycloakMock
                },
                {
                    provide: Router,
                    useValue: routerMock
                }
            ]
        });

        service = TestBed.inject(AuthService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
        vi.unstubAllGlobals();
    });

    it('does not request a user when no token exists', async () => {
        await expect(
            firstValueFrom(service.initializeSession())
        ).resolves.toBeUndefined();

        expect(service.currentUser()).toBeNull();
        httpMock.expectNone(`${environment.apiUrl}/users/me`);
    });

    it('loads the current user during session initialization', async () => {
        keycloakMock.token = 'access-token';

        const initialized = firstValueFrom(service.initializeSession());
        const request = httpMock.expectOne(
            `${environment.apiUrl}/users/me`
        );

        expect(request.request.method).toBe('GET');
        request.flush(userDto);

        await expect(initialized).resolves.toBeUndefined();
        expect(service.currentUser()).toEqual(user);
    });

    it('clears current user and navigates to /error/unauthorized on 401 without logging out', async () => {
        keycloakMock.token = 'invalid-token';

        const initialized = firstValueFrom(service.initializeSession());
        const request = httpMock.expectOne(
            `${environment.apiUrl}/users/me`
        );
        request.flush(
            { detail: 'Could not validate credentials' },
            { status: 401, statusText: 'Unauthorized' }
        );

        await expect(initialized).resolves.toBeUndefined();
        expect(keycloakMock.logout).not.toHaveBeenCalled();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/error', 'unauthorized']);
        expect(service.currentUser()).toBeNull();
    });

    it('reloads the page on 401 when backend reports a new user needing fresh login', async () => {
        const reload = vi
            .spyOn(service as unknown as { reloadPage: () => void }, 'reloadPage')
            .mockImplementation(() => undefined);
        keycloakMock.token = 'new-user-token';

        const initialized = firstValueFrom(service.initializeSession());
        const request = httpMock.expectOne(
            `${environment.apiUrl}/users/me`
        );
        request.flush(
            { detail: 'New user. Need to log back in.' },
            { status: 401, statusText: 'Unauthorized' }
        );

        await expect(initialized).resolves.toBeUndefined();
        expect(reload).toHaveBeenCalledOnce();
        expect(routerMock.navigate).not.toHaveBeenCalled();
        expect(service.currentUser()).toBeNull();
    });

    it('navigates to /error/forbidden on 403', async () => {
        keycloakMock.token = 'disabled-user-token';

        const initialized = firstValueFrom(service.initializeSession());
        const request = httpMock.expectOne(
            `${environment.apiUrl}/users/me`
        );
        request.flush(
            { detail: 'The user account has been disabled.' },
            { status: 403, statusText: 'Forbidden' }
        );

        await expect(initialized).resolves.toBeUndefined();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/error', 'forbidden']);
        expect(service.currentUser()).toBeNull();
    });

    it('navigates to /error/server-error on 500', async () => {
        keycloakMock.token = 'token';

        const initialized = firstValueFrom(service.initializeSession());
        const request = httpMock.expectOne(
            `${environment.apiUrl}/users/me`
        );
        request.flush(
            { detail: 'Internal error' },
            { status: 500, statusText: 'Server Error' }
        );

        await expect(initialized).resolves.toBeUndefined();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/error', 'server-error']);
        expect(service.currentUser()).toBeNull();
    });

    it('loads and maps the current user', async () => {
        const loadedUser = firstValueFrom(service.loadCurrentUser());
        const request = httpMock.expectOne(
            `${environment.apiUrl}/users/me`
        );
        request.flush(userDto);

        await expect(loadedUser).resolves.toEqual(user);
        expect(service.currentUser()).toEqual(user);
    });

    it('delegates authentication actions, status, and token access to Keycloak', () => {
        keycloakMock.token = 'access-token';
        keycloakMock.authenticated = true;

        expect(service.token()).toBe('access-token');
        expect(service.authenticated()).toBe(true);

        service.login('https://app.local/');
        service.logout('https://app.local/');

        expect(keycloakMock.login).toHaveBeenCalledWith({
            redirectUri: 'https://app.local/'
        });
        expect(keycloakMock.logout).toHaveBeenCalledWith({
            redirectUri: 'https://app.local/'
        });
    });
});
