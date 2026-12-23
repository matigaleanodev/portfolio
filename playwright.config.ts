import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  outputDir: '.generated/playwright-results',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: process.env['PORTFOLIO_BASE_URL'] ?? 'http://localhost:4200',
    browserName: 'chromium',
    channel: 'chromium',
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
    // Contra el build local el navegador no resuelve nombres externos: ninguna prueba toca producción.
    launchOptions:
      process.env['PORTFOLIO_E2E_BUILD'] === 'true'
        ? { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] }
        : {},
  },
  projects: [
    // El HTML tal como llega: contenido prerenderizado y contrato de Hosting, sin ejecutar la aplicación.
    { name: 'html', testMatch: /(prerender|hosting)\.spec\.ts$/ },
    { name: 'chromium', testIgnore: /(prerender|hosting)\.spec\.ts$/ },
  ],
  webServer: process.env['PORTFOLIO_BASE_URL']
    ? undefined
    : {
        // El build se sirve con el emulador de Hosting para probar la misma configuración que se publica.
        command: process.env['PORTFOLIO_E2E_BUILD'] === 'true'
          ? 'npm run serve:hosting'
          : // Las pruebas locales miran el contenido de producción, no la vista previa de `npm start`.
            // Sin watch ni live reload: un cambio de archivos durante la corrida recargaba la página y
            // rompía las pruebas que dependen del estado en memoria (p. ej. la búsqueda del blog).
            'npm run build:content && npx ng serve --host 0.0.0.0 --no-watch --no-live-reload',
        url: 'http://localhost:4200',
        reuseExistingServer: !process.env['CI'],
        timeout: 120000,
      },
});
