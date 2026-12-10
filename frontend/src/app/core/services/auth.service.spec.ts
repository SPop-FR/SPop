import { TestBed } from '@angular/core/testing';
import {
    HttpTestingController,
    provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import Keycloak from 'keycloak-js';

import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';
import { Permission } from '../models/permission.model';
import { User, UserDto, UserRole } from '../models/user.model';

describe('AuthService', () => {
    let service: AuthService;
    let httpMock: HttpTestingController;
    let keycloakMock: {
        token: string | undefined;
        login: ReturnType<typeof vi.fn>;
        logout: ReturnType<typeof vi.fn>;
    };

    const userDto: UserDto = {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'admin@spop.fr',
        role: UserRole.ADMIN,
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
        role: UserRole.ADMIN,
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
            login: vi.fn(),
            logout: vi.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                {
                    provide: Keycloak,
                    useValue: keycloakMock
                }
            ]
        });

        service = TestBed.inject(AuthService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpMock.verify());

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

    it('logs out when the current user request fails', async () => {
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
        expect(keycloakMock.logout).toHaveBeenCalledOnce();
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

    it('delegates authentication actions and token access to Keycloak', () => {
        keycloakMock.token = 'access-token';

        expect(service.token()).toBe('access-token');

        service.login();
        service.logout();

        expect(keycloakMock.login).toHaveBeenCalledOnce();
        expect(keycloakMock.logout).toHaveBeenCalledOnce();
    });
});
