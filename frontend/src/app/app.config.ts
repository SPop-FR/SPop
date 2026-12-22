import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import { routes } from './app.routes';
import {
  AutoRefreshTokenService,
  INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
  includeBearerTokenInterceptor,
  provideKeycloak,
  UserActivityService,
  withAutoRefreshToken,
} from 'keycloak-angular';
import { environment } from '../environments/environment';
import { AuthService } from './core/services/auth.service';
import { client } from '@/client/client.gen';
import { provideHeyApiClient } from '@/client/client/client.gen';
import Keycloak from 'keycloak-js';
import { firstValueFrom } from 'rxjs';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const appConfig: ApplicationConfig = {
  providers: [
    //provideZonelessChangeDetection(),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideSpartanHlm(),
    provideKeycloak({
      config: {
        url: environment.keycloak.url,
        realm: environment.keycloak.realm,
        clientId: environment.keycloak.clientId,
      },
      features: [
        withAutoRefreshToken({
          onInactivityTimeout: 'logout',
          sessionTimeout: 60000,
        }),
      ],
      providers: [AutoRefreshTokenService, UserActivityService],
    }),
    {
      provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
      useValue: [
        {
          urlPattern: new RegExp(`^${escapeRegExp(environment.apiUrl)}(/.*)?$`, 'i'),
        },
      ],
    },
    provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
    provideHeyApiClient(client),
    provideAppInitializer(async () => {
      const keycloak = inject(Keycloak);
      const auth = inject(AuthService);
      const router = inject(Router);

      await keycloak
        .init({
          onLoad: 'check-sso',
          silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        })
        .catch(() => {
          router.navigate(['/error', 'server-error']);
        });

      await firstValueFrom(auth.initializeSession());
    }),
  ],
};
