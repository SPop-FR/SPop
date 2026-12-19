import { Component, inject, input } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogOut, lucideHome } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink, NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucideLogOut, lucideHome })],
  selector: 'app-generic-error',
  styleUrl: './generic-error.scss',
  templateUrl: './generic-error.html',
})
export class GenericError {
  public readonly title = input.required<string>();
  public readonly message = input.required<string>();
  public readonly logoutButton = input<boolean>(false);
  public readonly homeButton = input<boolean>(false);

  protected readonly authService = inject(AuthService);

  logout() {
    this.authService.logout(window.location.origin);
  }

  home() {
    this.redirectHome();
  }

  protected redirectHome(): void {
    window.location.replace('/');
  }
}
