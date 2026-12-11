import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { UserStore } from './user.store';
import { UserService } from '../services/user.service';
import { CreateUserDto, UpdateUserDto } from './user.model';

describe('UserStore', () => {
    let store: UserStore;

    let userServiceMock: {
        getUsers: ReturnType<typeof vi.fn>;
        getRoles: ReturnType<typeof vi.fn>;
        createUser: ReturnType<typeof vi.fn>;
        updateUser: ReturnType<typeof vi.fn>;
        deleteUser: ReturnType<typeof vi.fn>;
    };

    const users = [
        {
            id: '00000000-0000-0000-0000-000000000001',
            email: 'jean@example.com',
            role: 'volunteer',
            firstName: 'Jean',
            lastName: 'Dupont',
            isActive: true,
            hasDrivingLicense: true,
            picturePath: null
        },
        {
            id: '00000000-0000-0000-0000-000000000002',
            email: 'marie@example.com',
            role: 'manager',
            firstName: 'Marie',
            lastName: 'Martin',
            isActive: true,
            hasDrivingLicense: false,
            picturePath: null
        },
        {
            id: '00000000-0000-0000-0000-000000000003',
            email: 'paul@example.com',
            role: 'admin',
            firstName: 'Paul',
            lastName: 'Durand',
            isActive: false,
            hasDrivingLicense: false,
            picturePath: null
        }
    ];

    const createDto: CreateUserDto = {
        email: 'nouveau@example.com',
        password: 'password123',
        role: 'volunteer',
        firstName: 'Nouveau',
        lastName: 'Utilisateur',
        hasDrivingLicense: false
    };

    const updateDto: UpdateUserDto = {
        email: 'jean.updated@example.com',
        role: 'manager',
        firstName: 'Jean',
        lastName: 'Dupont',
        hasDrivingLicense: false,
        isActive: true
    };

    beforeEach(() => {
        userServiceMock = {
            getUsers: vi.fn(() => of(users)),
            getRoles: vi.fn(() => of([
                'volunteer',
                'manager',
                'admin'
            ])),
            createUser: vi.fn(() => of(users[0])),
            updateUser: vi.fn(() => of(users[0])),
            deleteUser: vi.fn(() => of(undefined))
        };

        TestBed.configureTestingModule({
            providers: [
                UserStore,
                {
                    provide: UserService,
                    useValue: userServiceMock
                }
            ]
        });

        store = TestBed.inject(UserStore);

        TestBed.tick();
    });

    describe('initial state', () => {
        it('should load users from the service', () => {
            expect(userServiceMock.getUsers).toHaveBeenCalledOnce();

            expect(store.users()).toEqual(users);
        });

        it('should initialize with default query and filters', () => {
            expect(store.query()).toEqual({
                page: 0,
                pageSize: 50
            });

            expect(store.search()).toBe('');
            expect(store.roleFilter()).toBe('all');
            expect(store.drivingLicenseFilter()).toBe('all');
            expect(store.statusFilter()).toBe('all');
        });

        it('should start with no error and no submission in progress', () => {
            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('filteredUsers', () => {
        it('should return all users when no filter is active', () => {
            expect(store.filteredUsers()).toEqual(users);
        });

        it('should filter users by name or email', () => {
            store.search.set('jean');

            expect(store.filteredUsers()).toEqual([
                users[0]
            ]);

            store.search.set('MARIE@EXAMPLE.COM');

            expect(store.filteredUsers()).toEqual([
                users[1]
            ]);
        });

        it('should filter users by role', () => {
            store.roleFilter.set('manager');

            expect(store.filteredUsers()).toEqual([
                users[1]
            ]);
        });

        it('should filter users by driving license', () => {
            store.drivingLicenseFilter.set('with');

            expect(store.filteredUsers()).toEqual([
                users[0]
            ]);

            store.drivingLicenseFilter.set('without');

            expect(store.filteredUsers()).toEqual([
                users[1],
                users[2]
            ]);
        });

        it('should filter users by active status', () => {
            store.statusFilter.set('active');

            expect(store.filteredUsers()).toEqual([
                users[0],
                users[1]
            ]);

            store.statusFilter.set('inactive');

            expect(store.filteredUsers()).toEqual([
                users[2]
            ]);
        });

        it('should combine multiple filters', () => {
            store.roleFilter.set('volunteer');
            store.drivingLicenseFilter.set('with');
            store.statusFilter.set('active');

            expect(store.filteredUsers()).toEqual([
                users[0]
            ]);
        });
    });

    describe('actions', () => {
        it('should create a user successfully and reload the list', async () => {
            const result = await store.createUser(createDto);

            expect(result).toBe(true);

            expect(userServiceMock.createUser)
                .toHaveBeenCalledOnce();

            expect(userServiceMock.createUser)
                .toHaveBeenCalledWith(createDto);

            TestBed.tick();

            expect(userServiceMock.getUsers)
                .toHaveBeenCalledTimes(2);

            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should update a user successfully and reload the list', async () => {
            const result = await store.updateUser('00000000-0000-0000-0000-000000000001', updateDto);

            expect(result).toBe(true);

            expect(userServiceMock.updateUser)
                .toHaveBeenCalledOnce();

            expect(userServiceMock.updateUser)
                .toHaveBeenCalledWith('00000000-0000-0000-0000-000000000001', updateDto);

            TestBed.tick();

            expect(userServiceMock.getUsers)
                .toHaveBeenCalledTimes(2);

            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should delete a user successfully and reload the list', async () => {
            const result = await store.deleteUser('00000000-0000-0000-0000-000000000001');

            expect(result).toBe(true);

            expect(userServiceMock.deleteUser)
                .toHaveBeenCalledOnce();

            expect(userServiceMock.deleteUser)
                .toHaveBeenCalledWith('00000000-0000-0000-0000-000000000001');

            TestBed.tick();

            expect(userServiceMock.getUsers)
                .toHaveBeenCalledTimes(2);

            expect(store.error()).toBeNull();
            expect(store.isSubmitting()).toBe(false);
        });

        it('should reset all filters', () => {
            store.search.set('jean');
            store.roleFilter.set('manager');
            store.drivingLicenseFilter.set('without');
            store.statusFilter.set('inactive');

            store.resetFilters();

            expect(store.search()).toBe('');
            expect(store.roleFilter()).toBe('all');
            expect(store.drivingLicenseFilter()).toBe('all');
            expect(store.statusFilter()).toBe('all');
        });
    });

    describe('error handling', () => {
        it.each([
            [422, 'Données invalides.'],
            [409, 'Cette adresse email est déjà utilisée.'],
            [403, 'Vous n’avez pas les permissions nécessaires.'],
            [500, 'Une erreur est survenue.']
        ])(
            'should map HTTP %s to the expected error message',
            async (status, expectedMessage) => {
                userServiceMock.createUser.mockReturnValue(
                    throwError(
                        () => new HttpErrorResponse({ status })
                    )
                );

                const result = await store.createUser(createDto);

                expect(result).toBe(false);
                expect(store.error()).toBe(expectedMessage);
                expect(store.isSubmitting()).toBe(false);
            }
        );

        it('should handle unknown errors', async () => {
            userServiceMock.createUser.mockReturnValue(
                throwError(() => new Error('Network error'))
            );

            const result = await store.createUser(createDto);

            expect(result).toBe(false);
            expect(store.error()).toBe('Erreur réseau ou inconnue.');
            expect(store.isSubmitting()).toBe(false);
        });
    });

    describe('reload', () => {
        it('should reload users from the service', () => {
            store.reload();

            TestBed.tick();

            expect(userServiceMock.getUsers)
                .toHaveBeenCalledTimes(2);
        });
    });
});