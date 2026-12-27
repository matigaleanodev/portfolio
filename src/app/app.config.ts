import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { onViewTransitionCreated } from './ui/view-transitions';
import { provideHttpClient } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(), provideRouter(
      routes,
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated }),
    ), provideClientHydration(withEventReplay())],
};
