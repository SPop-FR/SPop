import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, Router } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import {
  AutoRefreshTokenService,
  INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
  includeBearerTokenInterceptor,
  provideKeycloak,
  UserActivityService,
  withAutoRefreshToken,
} from 'keycloak-angular';
import Keycloak from 'keycloak-js';
import { firstValueFrom } from 'rxjs';
import { client } from '@/client/client.gen';
import { provideHeyApiClient } from '@/client/client/client.gen';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';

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
