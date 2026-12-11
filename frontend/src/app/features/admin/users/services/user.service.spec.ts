import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { UserService } from './user.service';
import { CreateUserDto, UpdateUserDto } from '../data/user.model';
import { environment } from '../../../../../environments/environment';

describe('UserService', () => {
    let service: UserService;
    let httpTesting: HttpTestingController;

    const api = `${environment.apiUrl}/users`;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                UserService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        });

        service = TestBed.inject(UserService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
    });

    it('should get users with the correct pagination parameters', () => {
        const response = [
            {
                id: '00000000-0000-0000-0000-000000000001',
                email: 'jean@example.com',
                role: 'volunteer',
                first_name: 'Jean',
                last_name: 'Dupont',
                is_active: true,
                has_driving_license: true,
                picture_path: null
            }
        ];

        service.getUsers({
            page: 2,
            pageSize: 10
        }).subscribe(users => {
            expect(users).toEqual([
                {
                    id: '00000000-0000-0000-0000-000000000001',
                    email: 'jean@example.com',
                    role: 'volunteer',
                    firstName: 'Jean',
                    lastName: 'Dupont',
                    isActive: true,
                    hasDrivingLicense: true,
                    picturePath: null
                }
            ]);
        });

        const request = httpTesting.expectOne(
            request =>
                request.url === api &&
                request.params.get('skip') === '20' &&
                request.params.get('limit') === '10'
        );

        expect(request.request.method).toBe('GET');

        request.flush(response);
    });

    it('should return an empty array when no users exist', () => {
        service.getUsers({
            page: 0,
            pageSize: 50
        }).subscribe(users => {
            expect(users).toEqual([]);
        });

        const request = httpTesting.expectOne(
            request =>
                request.url === api &&
                request.params.get('skip') === '0' &&
                request.params.get('limit') === '50'
        );

        expect(request.request.method).toBe('GET');

        request.flush([]);
    });

    it('should load role names without prefixes or labels', () => {
        const roles = ['volunteer', 'admin'];

        service.getRoles().subscribe(result => {
            expect(result).toEqual(roles);
        });

        const request = httpTesting.expectOne(`${api}/roles`);
        expect(request.request.method).toBe('GET');
        request.flush(roles);
    });

    it('should create a user with the correct payload and map the response', () => {
        const dto: CreateUserDto = {
            email: 'jean@example.com',
            password: 'password123',
            role: 'volunteer',
            firstName: 'Jean',
            lastName: 'Dupont',
            hasDrivingLicense: true
        };

        const response = {
            id: '00000000-0000-0000-0000-000000000001',
            email: 'jean@example.com',
            role: 'volunteer',
            first_name: 'Jean',
            last_name: 'Dupont',
            is_active: true,
            has_driving_license: true,
            picture_path: null
        };

        service.createUser(dto).subscribe(user => {
            expect(user).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                email: 'jean@example.com',
                role: 'volunteer',
                firstName: 'Jean',
                lastName: 'Dupont',
                isActive: true,
                hasDrivingLicense: true,
                picturePath: null
            });
        });

        const request = httpTesting.expectOne(api);

        expect(request.request.method).toBe('POST');
        expect(request.request.body).toEqual({
            email: 'jean@example.com',
            password: 'password123',
            role: 'volunteer',
            first_name: 'Jean',
            last_name: 'Dupont',
            has_driving_license: true
        });

        request.flush(response);
    });

    it('should update a user with the correct payload and map the response', () => {
        const dto: UpdateUserDto = {
            email: 'jean.updated@example.com',
            role: 'manager',
            firstName: 'Jean',
            lastName: 'Dupont',
            hasDrivingLicense: false,
            isActive: false
        };

        const response = {
            id: '00000000-0000-0000-0000-000000000001',
            email: 'jean.updated@example.com',
            role: 'manager',
            first_name: 'Jean',
            last_name: 'Dupont',
            is_active: false,
            has_driving_license: false,
            picture_path: null
        };

        service.updateUser('00000000-0000-0000-0000-000000000001', dto).subscribe(user => {
            expect(user).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                email: 'jean.updated@example.com',
                role: 'manager',
                firstName: 'Jean',
                lastName: 'Dupont',
                isActive: false,
                hasDrivingLicense: false,
                picturePath: null
            });
        });

        const request = httpTesting.expectOne(`${api}/00000000-0000-0000-0000-000000000001`);

        expect(request.request.method).toBe('PUT');
        expect(request.request.body).toEqual({
            email: 'jean.updated@example.com',
            role: 'manager',
            first_name: 'Jean',
            last_name: 'Dupont',
            has_driving_license: false,
            is_active: false
        });

        request.flush(response);
    });

    it('should delete a user', () => {
        service.deleteUser('00000000-0000-0000-0000-000000000001').subscribe(result => {
            expect(result).toBeNull();
        });

        const request = httpTesting.expectOne(`${api}/00000000-0000-0000-0000-000000000001`);

        expect(request.request.method).toBe('DELETE');

        request.flush(null);
    });
});