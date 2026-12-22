import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HlmToasterImports],
  template: `
    <router-outlet></router-outlet>
    <hlm-toaster />
  `,
})
export class App {}
