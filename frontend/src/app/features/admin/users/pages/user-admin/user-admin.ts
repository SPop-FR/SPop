import { Component, inject, signal, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis, lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { BrnDialog } from '@spartan-ng/brain/dialog';
import { UserStore } from '../../data/user.store';
import { User, UserRole } from '../../data/user.model';
import { UserFormComponent, UserFormSubmit } from '../../components/user-form/user-form';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { toast } from '@spartan-ng/brain/sonner';


@Component({
  selector: 'app-user-admin',
  standalone: true,

  imports: [
    UserFormComponent,
    HlmButtonImports,
    HlmInputImports,
    HlmTableImports,
    HlmDropdownMenuImports,
    HlmDialogImports,
    HlmAlertDialogImports,
    NgIcon
  ],

  providers: [
    provideIcons({
      lucideEllipsis,
      lucidePlus
    })
  ],

  templateUrl: './user-admin.html',
  styleUrl: './user-admin.scss'
})
export class UserAdminComponent {
  readonly userDialog = viewChild(BrnDialog);

  readonly store = inject(UserStore);
  readonly selectedUser = signal<User | null>(null);
  readonly userToDelete = signal<User | null>(null);
  readonly UserRole = UserRole;

  openEdit(user: User): void {
    this.selectedUser.set(user);
    this.userDialog()?.open();
  }

  async submitUser(data: UserFormSubmit): Promise<void> {
    const user = this.selectedUser();

    if (user) {
      if ('password' in data) {
        return;
      }

      const success = await this.store.updateUser(user.id, data);

      if (success) {
        toast.success('Utilisateur modifié', {
          description: 'Les informations ont été enregistrées.'
        });

        this.selectedUser.set(null);
        this.userDialog()?.close({});
      }
      else {
        toast.error('Modification impossible', {
          description: this.store.error() ?? 'Une erreur est survenue.'
        });
      }

      return;
    }

    if (!('password' in data)) {
      return;
    }

    const success = await this.store.createUser(data);

    if (success) {
      toast.success('Utilisateur créé', {
        description: 'Le compte a été créé avec succès.'
      });

      this.selectedUser.set(null);
      this.userDialog()?.close({});
    }
    else {
      toast.error('Création impossible', {
        description: this.store.error() ?? 'Une erreur est survenue.'
      });
    }
  }

  confirmDelete(user: User): void {
    this.userToDelete.set(user);
  }

  async deleteUser(ctx: { close: () => void }): Promise<void> {
    const user = this.userToDelete();

    if (!user) {
      return;
    }

    const success = await this.store.deleteUser(user.id);

    if (success) {
      toast.success('Utilisateur supprimé', {
        description: 'Le compte a été supprimé.'
      });

      this.userToDelete.set(null);
      ctx.close();
    }
    else {
      toast.error('Suppression impossible', {
        description: this.store.error() ?? 'Une erreur est survenue.'
      });
    }
  }
}