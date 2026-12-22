import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { UsersService } from '@/client';
import { client } from '@/client/client.gen';
import { provideHeyApiClient } from '@/client/client/client.gen';
import { environment } from '../../../../../environments/environment';
import { CreateUserDto, UpdateUserDto } from './user.model';
import { UserStore } from './user.store';

describe('UserStore', () => {
  let store: UserStore;
  let httpTesting: HttpTestingController;
  let usersApiMock: {
    readUsers: ReturnType<typeof vi.fn>;
    readUserRoles: ReturnType<typeof vi.fn>;
    updateUser: ReturnType<typeof vi.fn>;
  };

  const userDtos = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'jean@example.com',
      role: 'volunteer',
      first_name: 'Jean',
      last_name: 'Dupont',
      is_active: true,
      has_driving_license: true,
      picture_path: null,
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'marie@example.com',
      role: 'manager',
      first_name: 'Marie',
      last_name: 'Martin',
      is_active: true,
      has_driving_license: false,
      picture_path: null,
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      email: 'paul@example.com',
      role: 'admin',
      first_name: 'Paul',
      last_name: 'Durand',
      is_active: false,
      has_driving_license: false,
      picture_path: null,
    },
  ];

  const users = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'jean@example.com',
      role: 'volunteer',
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null,
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'marie@example.com',
      role: 'manager',
      firstName: 'Marie',
      lastName: 'Martin',
      isActive: true,
      hasDrivingLicense: false,
      picturePath: null,
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      email: 'paul@example.com',
      role: 'admin',
      firstName: 'Paul',
      lastName: 'Durand',
      isActive: false,
      hasDrivingLicense: false,
      picturePath: null,
    },
  ];

  const createDto: CreateUserDto = {
    email: 'nouveau@example.com',
    password: 'password123',
    role: 'volunteer',
    firstName: 'Nouveau',
    lastName: 'Utilisateur',
    hasDrivingLicense: false,
  };

  const updateDto: UpdateUserDto = {
    email: 'jean.updated@example.com',
    role: 'manager',
    firstName: 'Jean',
    lastName: 'Dupont',
    hasDrivingLicense: false,
    isActive: true,
  };

  beforeEach(async () => {
    usersApiMock = {
      readUsers: vi.fn().mockResolvedValue({ data: userDtos }),
      readUserRoles: vi.fn().mockResolvedValue({ data: ['volunteer', 'manager', 'admin'] }),
      updateUser: vi.fn().mockResolvedValue({ data: userDtos[0] }),
    };

    TestBed.configureTestingModule({
      providers: [
        UserStore,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideHeyApiClient(client),
        {
          provide: UsersService,
          useValue: usersApiMock,
        },
      ],
    });

    store = TestBed.inject(UserStore);
    httpTesting = TestBed.inject(HttpTestingController);
    TestBed.tick();
    await vi.waitFor(() => expect(store.isLoading()).toBe(false));
  });

  afterEach(() => {
    httpTesting.verify();
  });

  describe('initial state', () => {
    it('should load users from the SDK', () => {
      expect(usersApiMock.readUsers).toHaveBeenCalledOnce();
      expect(store.users()).toEqual(userDtos);
    });

    it('should initialize with default query and filters', () => {
      expect(store.query()).toEqual({ page: 0, pageSize: 50 });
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
      expect(store.filteredUsers()).toEqual(userDtos);
    });

    it('should filter users by name or email', () => {
      store.search.set('jean');
      expect(store.filteredUsers()).toEqual([userDtos[0]]);

      store.search.set('MARIE@EXAMPLE.COM');
      expect(store.filteredUsers()).toEqual([userDtos[1]]);
    });

    it('should filter users by role', () => {
      store.roleFilter.set('manager');
      expect(store.filteredUsers()).toEqual([userDtos[1]]);
    });

    it('should filter users by driving license', () => {
      store.drivingLicenseFilter.set('with');
      expect(store.filteredUsers()).toEqual([userDtos[0]]);

      store.drivingLicenseFilter.set('without');
      expect(store.filteredUsers()).toEqual([userDtos[1], userDtos[2]]);
    });

    it('should filter users by active status', () => {
      store.statusFilter.set('active');
      expect(store.filteredUsers()).toEqual([userDtos[0], userDtos[1]]);

      store.statusFilter.set('inactive');
      expect(store.filteredUsers()).toEqual([userDtos[2]]);
    });

    it('should combine multiple filters', () => {
      store.roleFilter.set('volunteer');
      store.drivingLicenseFilter.set('with');
      store.statusFilter.set('active');
      expect(store.filteredUsers()).toEqual([userDtos[0]]);
    });
  });

  describe('actions', () => {
    it('should create a user successfully and reload the list', async () => {
      const promise = store.createUser(createDto);
      const req = await vi.waitFor(() => httpTesting.expectOne(`${environment.apiUrl}/users`));
      expect(req.request.method).toBe('POST');
      req.flush(userDtos[0]);

      const result = await promise;
      expect(result).toBe(true);
      TestBed.tick();
      expect(usersApiMock.readUsers).toHaveBeenCalledTimes(2);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should update a user successfully and reload the list', async () => {
      const result = await store.updateUser('00000000-0000-0000-0000-000000000001', updateDto);

      expect(result).toBe(true);
      expect(usersApiMock.updateUser).toHaveBeenCalledOnce();
      expect(usersApiMock.updateUser).toHaveBeenCalledWith({
        path: { user_id: '00000000-0000-0000-0000-000000000001' },
        body: {
          role: updateDto.role,
          has_driving_license: updateDto.hasDrivingLicense,
          is_active: updateDto.isActive,
        },
      });
      TestBed.tick();
      expect(usersApiMock.readUsers).toHaveBeenCalledTimes(2);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should delete a user successfully and reload the list', async () => {
      const promise = store.deleteUser('00000000-0000-0000-0000-000000000001');
      const req = await vi.waitFor(() =>
        httpTesting.expectOne(`${environment.apiUrl}/users/00000000-0000-0000-0000-000000000001`),
      );
      expect(req.request.method).toBe('DELETE');
      req.flush(null);

      const result = await promise;
      expect(result).toBe(true);
      TestBed.tick();
      expect(usersApiMock.readUsers).toHaveBeenCalledTimes(2);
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
      [500, 'Une erreur est survenue.'],
    ])('should map HTTP %s to the expected error message', async (status, expectedMessage) => {
      usersApiMock.updateUser.mockResolvedValueOnce({
        error: {},
        response: { status },
      });

      const result = await store.updateUser('00000000-0000-0000-0000-000000000001', updateDto);
      expect(result).toBe(false);
      expect(store.error()).toBe(expectedMessage);
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle unknown errors', async () => {
      usersApiMock.updateUser.mockRejectedValueOnce(new Error('Network error'));

      const result = await store.updateUser('00000000-0000-0000-0000-000000000001', updateDto);
      expect(result).toBe(false);
      expect(store.error()).toBe('Erreur réseau ou inconnue.');
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('reload', () => {
    it('should reload users from the SDK', () => {
      store.reload();
      TestBed.tick();
      expect(usersApiMock.readUsers).toHaveBeenCalledTimes(2);
    });
  });
});
