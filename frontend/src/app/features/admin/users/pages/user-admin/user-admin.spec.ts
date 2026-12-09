import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { UserAdminComponent } from './user-admin';
import { UserStore } from '../../data/user.store';
import { User, UserRole } from '../../data/user.model';

describe('UserAdminComponent', () => {
  let component: UserAdminComponent;
  let fixture: ComponentFixture<UserAdminComponent>;

  const users = signal<User[]>([
    {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'jean@example.com',
      role: UserRole.VOLUNTEER,
      firstName: 'Jean',
      lastName: 'Dupont',
      isActive: true,
      hasDrivingLicense: true,
      picturePath: null
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'marie@example.com',
      role: UserRole.MANAGER,
      firstName: 'Marie',
      lastName: 'Martin',
      isActive: true,
      hasDrivingLicense: false,
      picturePath: null
    }
  ]);

  const userStoreMock = {
    users,
    filteredUsers: signal(users()),
    search: signal(''),
    roleFilter: signal<UserRole | 'all'>('all'),
    drivingLicenseFilter:
      signal<'all' | 'with' | 'without'>('all'),
    statusFilter:
      signal<'all' | 'active' | 'inactive'>('all'),
    isLoading: signal(false),
    error: signal<string | null>(null),
    isSubmitting: signal(false),
    createUser: vi.fn(() => Promise.resolve(true)),
    updateUser: vi.fn(() => Promise.resolve(true)),
    deleteUser: vi.fn(() => Promise.resolve(true))
  };

  const createData = {
    email: 'nouveau@example.com',
    password: 'password12345',
    role: UserRole.VOLUNTEER,
    firstName: 'Nouveau',
    lastName: 'Utilisateur',
    hasDrivingLicense: false
  };

  const updateData = {
    email: 'jean.updated@example.com',
    role: UserRole.MANAGER,
    firstName: 'Jean',
    lastName: 'Dupont',
    hasDrivingLicense: false,
    isActive: true
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    userStoreMock.error.set(null);
    userStoreMock.isSubmitting.set(false);

    await TestBed.configureTestingModule({
      imports: [UserAdminComponent],
      providers: [
        {
          provide: UserStore,
          useValue: userStoreMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserAdminComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('openEdit', () => {
    it('should select the user', () => {
      const user = users()[0];

      component.openEdit(user);

      expect(component.selectedUser()).toEqual(user);
    });

    it('should open the user dialog', () => {
      const openSpy = vi.fn();

      Object.defineProperty(component, 'userDialog', {
        value: () => ({
          open: openSpy
        })
      });

      component.openEdit(users()[0]);

      expect(openSpy).toHaveBeenCalledOnce();
    });
  });

  describe('submitUser in create mode', () => {
    it('should create a user successfully', async () => {
      await component.submitUser(createData);

      expect(userStoreMock.createUser)
        .toHaveBeenCalledOnce();

      expect(userStoreMock.createUser)
        .toHaveBeenCalledWith(createData);

      expect(component.selectedUser()).toBeNull();
    });

    it('should not create a user when an update DTO is received', async () => {
      await component.submitUser(updateData);

      expect(userStoreMock.createUser)
        .not.toHaveBeenCalled();

      expect(userStoreMock.updateUser)
        .not.toHaveBeenCalled();
    });
  });

  describe('submitUser in edit mode', () => {
    beforeEach(() => {
      component.selectedUser.set(users()[0]);
    });

    it('should update the selected user successfully', async () => {
      await component.submitUser(updateData);

      expect(userStoreMock.updateUser)
        .toHaveBeenCalledOnce();

      expect(userStoreMock.updateUser)
        .toHaveBeenCalledWith(
          users()[0].id,
          updateData
        );

      expect(component.selectedUser()).toBeNull();
    });

    it('should not update when a create DTO is received', async () => {
      await component.submitUser(createData);

      expect(userStoreMock.updateUser)
        .not.toHaveBeenCalled();

      expect(userStoreMock.createUser)
        .not.toHaveBeenCalled();

      expect(component.selectedUser())
        .toEqual(users()[0]);
    });

    it('should keep the selection when update fails', async () => {
      userStoreMock.updateUser
        .mockResolvedValueOnce(false);

      await component.submitUser(updateData);

      expect(component.selectedUser())
        .toEqual(users()[0]);
    });
  });

  describe('confirmDelete', () => {
    it('should select the user to delete', () => {
      const user = users()[1];

      component.confirmDelete(user);

      expect(component.userToDelete()).toEqual(user);
    });
  });

  describe('deleteUser', () => {
    it('should delete the selected user successfully', async () => {
      const closeSpy = vi.fn();

      component.userToDelete.set(users()[0]);

      await component.deleteUser({
        close: closeSpy
      });

      expect(userStoreMock.deleteUser)
        .toHaveBeenCalledOnce();

      expect(userStoreMock.deleteUser)
        .toHaveBeenCalledWith(users()[0].id);

      expect(component.userToDelete()).toBeNull();

      expect(closeSpy).toHaveBeenCalledOnce();
    });

    it('should not delete when no user is selected', async () => {
      const closeSpy = vi.fn();

      component.userToDelete.set(null);

      await component.deleteUser({
        close: closeSpy
      });

      expect(userStoreMock.deleteUser)
        .not.toHaveBeenCalled();

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should keep the selected user when deletion fails', async () => {
      const closeSpy = vi.fn();

      userStoreMock.deleteUser
        .mockResolvedValueOnce(false);

      component.userToDelete.set(users()[0]);

      await component.deleteUser({
        close: closeSpy
      });

      expect(component.userToDelete())
        .toEqual(users()[0]);

      expect(closeSpy).not.toHaveBeenCalled();
    });
  });
});