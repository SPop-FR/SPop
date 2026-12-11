import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../services/user.service';
import { CreateUserDto, UpdateUserDto, UserQuery, UserRole } from './user.model';

@Injectable({ providedIn: 'root' })
export class UserStore {
    private readonly userService = inject(UserService);

    readonly query = signal<UserQuery>({
        page: 0,
        pageSize: 50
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

    private readonly rolesResource = rxResource({
        stream: () => this.userService.getRoles(),
        defaultValue: []
    });

    readonly roles = this.rolesResource.value;
    readonly rolesError = this.rolesResource.error;

    private readonly usersResource = rxResource({
        params: () => this.query(),

        stream: ({ params }) =>
            this.userService.getUsers(params),

        defaultValue: []
    });

    readonly users = this.usersResource.value;

    readonly isLoading =
        this.usersResource.isLoading;

    // -------------------------
    // Filtrage
    // -------------------------

    readonly filteredUsers = computed(() => {
        const users = this.users();

        const search =
            this.search()
                .trim()
                .toLowerCase();

        const role = this.roleFilter();
        const license = this.drivingLicenseFilter();
        const status = this.statusFilter();

        return users.filter(user => {
            const fullName =
                `${user.firstName} ${user.lastName}`
                    .toLowerCase();

            const matchesSearch =
                !search ||
                fullName.includes(search) ||
                user.email.toLowerCase().includes(search);

            const matchesRole =
                role === 'all' ||
                user.role === role;

            const matchesLicense =
                license === 'all' ||
                (license === 'with' &&
                    user.hasDrivingLicense) ||
                (license === 'without' &&
                    !user.hasDrivingLicense);

            const matchesStatus =
                status === 'all' ||
                (status === 'active' &&
                    user.isActive) ||
                (status === 'inactive' &&
                    !user.isActive);

            return (
                matchesSearch &&
                matchesRole &&
                matchesLicense &&
                matchesStatus
            );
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
            await firstValueFrom(
                this.userService.createUser(dto)
            );

            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);
            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async updateUser(id: string, dto: UpdateUserDto): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.userService.updateUser(id, dto)
            );

            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);
            return false;
        } finally {
            this.isSubmitting.set(false);
        }
    }

    async deleteUser(id: string): Promise<boolean> {
        this.isSubmitting.set(true);
        this.error.set(null);

        try {
            await firstValueFrom(
                this.userService.deleteUser(id)
            );

            this.reload();

            return true;
        } catch (err) {
            this.handleError(err);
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

    private handleError(err: unknown): void {
        if (err instanceof HttpErrorResponse) {
            switch (err.status) {
                case 422:
                    this.error.set('Données invalides.');
                    break;

                case 409:
                    this.error.set(
                        'Cette adresse email est déjà utilisée.'
                    );
                    break;

                case 403:
                    this.error.set(
                        'Vous n’avez pas les permissions nécessaires.'
                    );
                    break;

                default:
                    this.error.set(
                        'Une erreur est survenue.'
                    );
            }
        } else {
            this.error.set(
                'Erreur réseau ou inconnue.'
            );
        }
    }
}