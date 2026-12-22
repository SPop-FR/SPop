import { computed, inject, Injectable, resource, signal } from '@angular/core';
import { UserResponse, UsersService } from '@/client';
import { client } from '@/client/client.gen';
import { CreateUserDto, UpdateUserDto, UserQuery, UserRole } from './user.model';

@Injectable({ providedIn: 'root' })
export class UserStore {
  private readonly usersApi = inject(UsersService);

  readonly query = signal<UserQuery>({
    page: 0,
    pageSize: 50,
  });

  // -------------------------
  // Filtres
  // -------------------------

  readonly search = signal('');

  readonly roleFilter = signal<UserRole | 'all'>('all');

  readonly drivingLicenseFilter = signal<'all' | 'with' | 'without'>('all');

  readonly statusFilter = signal<'all' | 'active' | 'inactive'>('all');

  // -------------------------
  // State
  // -------------------------

  readonly error = signal<string | null>(null);

  readonly isSubmitting = signal(false);

  private readonly rolesResource = resource({
    loader: async () => {
      const { data } = await this.usersApi.readUserRoles();
      return data ?? [];
    },
    defaultValue: [],
  });

  readonly roles = this.rolesResource.value;
  readonly rolesError = this.rolesResource.error;

  private readonly usersResource = resource({
    params: () => this.query(),
    loader: async ({ params }) => {
      const { data } = await this.usersApi.readUsers({
        query: {
          skip: params.page * params.pageSize,
          limit: params.pageSize,
        },
      });
      return data ?? [];
    },
    defaultValue: [],
  });

  readonly users = this.usersResource.value;

  readonly isLoading = this.usersResource.isLoading;

  // -------------------------
  // Filtrage
  // -------------------------

  readonly filteredUsers = computed(() => {
    const users = this.users();

    const search = this.search().trim().toLowerCase();

    const role = this.roleFilter();
    const license = this.drivingLicenseFilter();
    const status = this.statusFilter();

    return users.filter((user) => {
      const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();

      const matchesSearch =
        !search || fullName.includes(search) || user.email.toLowerCase().includes(search);

      const matchesRole = role === 'all' || user.role === role;

      const matchesLicense =
        license === 'all' ||
        (license === 'with' && user.has_driving_license) ||
        (license === 'without' && !user.has_driving_license);

      const matchesStatus =
        status === 'all' ||
        (status === 'active' && user.is_active) ||
        (status === 'inactive' && !user.is_active);

      return matchesSearch && matchesRole && matchesLicense && matchesStatus;
    });
  });

  // -------------------------
  // Actions
  // -------------------------

  reload(): void {
    this.usersResource.reload();
  }

  async createUser(dto: CreateUserDto): Promise<boolean> {
    this.isSubmitting.set(true);
    this.error.set(null);

    try {
      const result = await client.post<UserResponse, unknown, false>({
        url: '/api/users',
        body: {
          email: dto.email,
          password: dto.password,
          role: dto.role,
          first_name: dto.firstName,
          last_name: dto.lastName,
          has_driving_license: dto.hasDrivingLicense,
        },
      });
      const { error, response } = result as {
        error?: unknown;
        response?: { status?: number };
      };
      if (error !== undefined) {
        this.handleError(response?.status);
        return false;
      }

      this.reload();

      return true;
    } catch {
      this.handleError();
      return false;
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<boolean> {
    this.isSubmitting.set(true);
    this.error.set(null);

    try {
      const result = await this.usersApi.updateUser({
        path: { user_id: id },
        body: {
          role: dto.role,
          has_driving_license: dto.hasDrivingLicense,
          is_active: dto.isActive,
        },
      });
      const { error, response } = result as {
        error?: unknown;
        response?: { status?: number };
      };
      if (error !== undefined) {
        this.handleError(response?.status);
        return false;
      }

      this.reload();

      return true;
    } catch {
      this.handleError();
      return false;
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async deleteUser(id: string): Promise<boolean> {
    this.isSubmitting.set(true);
    this.error.set(null);

    try {
      const result = await client.delete<void, unknown, false>({
        url: '/api/users/{user_id}',
        path: { user_id: id },
      });
      const { error, response } = result as {
        error?: unknown;
        response?: { status?: number };
      };
      if (error !== undefined) {
        this.handleError(response?.status);
        return false;
      }

      this.reload();

      return true;
    } catch {
      this.handleError();
      return false;
    } finally {
      this.isSubmitting.set(false);
    }
  }

  resetFilters(): void {
    this.search.set('');
    this.roleFilter.set('all');
    this.drivingLicenseFilter.set('all');
    this.statusFilter.set('all');
  }

  private handleError(status?: number): void {
    switch (status) {
      case 422:
        this.error.set('Données invalides.');
        break;

      case 409:
        this.error.set('Cette adresse email est déjà utilisée.');
        break;

      case 403:
        this.error.set('Vous n’avez pas les permissions nécessaires.');
        break;

      case undefined:
        this.error.set('Erreur réseau ou inconnue.');
        break;

      default:
        this.error.set('Une erreur est survenue.');
    }
  }
}
