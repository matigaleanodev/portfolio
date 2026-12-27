import { expect, test, type Page } from '@playwright/test';

const pill = (page: Page) => page.locator('.header-nav__pill');
const link = (page: Page, name: string) => page.locator('.header-nav').getByRole('link', { name });

/** Registra la dirección que recibió cada transición: el atributo dura menos que un muestreo. */
async function recordDirections(page: Page): Promise<() => Promise<string[]>> {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { navSeen: seen });
    new MutationObserver(() => {
      const direction = document.documentElement?.dataset['nav'];
      if (direction) seen.push(direction);
    }).observe(document, { subtree: true, attributeFilter: ['data-nav'] });
  });
  return () => page.evaluate(() => (window as unknown as { navSeen: string[] }).navSeen);
}

async function pillMatches(page: Page, name: string): Promise<void> {
  await expect
    .poll(async () => {
      const [a, b] = await Promise.all([pill(page).boundingBox(), link(page, name).boundingBox()]);
      return Math.abs(a!.x - b!.x) + Math.abs(a!.width - b!.width);
    })
    .toBeLessThan(1);
}

for (const width of [390, 1280]) {
  test(`selector e ida y vuelta entre Inicio y Blog a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const directions = await recordDirections(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await pillMatches(page, 'Inicio');
    expect(await directions()).toEqual([]);
    expect(await pill(page).evaluate((el) => el.getAnimations().length)).toBe(0);

    await link(page, 'Blog').click();
    await expect(page).toHaveURL(/\/blog$/);
    await pillMatches(page, 'Blog');
    await link(page, 'Inicio').click();
    await pillMatches(page, 'Inicio');
    await page.goBack();
    await pillMatches(page, 'Blog');
    await link(page, 'Inicio').focus();
    await page.keyboard.press('Enter');
    await pillMatches(page, 'Inicio');

    expect(await directions()).toEqual(['forward', 'back', 'forward', 'back']);
    await expect(page.locator('html')).not.toHaveAttribute('data-nav');
  });
}

test('acceso directo al blog ubica el indicador sin animarlo', async ({ page }) => {
  await page.goto('/blog');
  await pillMatches(page, 'Blog');
  await expect(page.locator('.header-nav')).not.toHaveAttribute('data-dir');
});

test('navegar con la página desplazada no desliza el encabezado', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/blog');
  await page.waitForLoadState('networkidle');
  const card = page.locator('.blog-card').last();
  await card.scrollIntoViewIfNeeded();
  const header = page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const original = document.startViewTransition.bind(document);
        document.startViewTransition = (update) => {
          const transition = original(update);
          void transition.ready.then(() =>
            resolve(
              document
                .getAnimations()
                .filter((animation) =>
                  (animation.effect as KeyframeEffect).pseudoElement?.includes(
                    'group(site-header)',
                  ),
                ).length,
            ),
          );
          return transition;
        };
      }),
  );
  await card.locator('a').click();
  expect(await header).toBe(0);
});

for (const width of [390, 1280]) {
  test(`artículo y regreso deslizan y conservan la lectura a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const directions = await recordDirections(page);
    await page.goto('/blog');
    await page.waitForLoadState('networkidle');
    const card = page.locator('.blog-card').nth(4);
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(card).toHaveCSS('opacity', '1');
    // La posición de lectura es la del momento de abrir: el clic puede desplazar antes.
    await page.evaluate(() =>
      document.addEventListener(
        'click',
        (event) => {
          if ((event.target as Element).closest('.blog-card'))
            Object.assign(window, { readingAt: scrollY });
        },
        true,
      ),
    );
    const readingAt = () =>
      page.evaluate(() => (window as unknown as { readingAt: number }).readingAt);

    for (const back of [
      () => page.getByRole('link', { name: 'Volver al listado del blog' }).click(),
      () => page.goBack(),
    ]) {
      await card.locator('a').click();
      await expect(page).toHaveURL(/\/blog\/./);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      // Recargar el artículo vuelve a depender de la restauración del navegador.
      await expect.poll(() => page.evaluate(() => history.scrollRestoration)).toBe('auto');
      await back();
      await expect(page).toHaveURL(/\/blog$/);
      const expected = await readingAt();
      expect(expected).toBeGreaterThan(0);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(expected);
      // Sigue ahí después de que el navegador intente su propia restauración.
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => scrollY)).toBe(expected);
    }
    expect(await directions()).toEqual(['forward', 'back', 'forward', 'back']);
  });
}

test('recargar el artículo no pierde la posición del listado', async ({ page }) => {
  await page.goto('/blog');
  await page.waitForLoadState('networkidle');
  const card = page.locator('.blog-card').nth(4);
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await card.locator('a').focus();
  const before = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/blog\/./);
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.goBack();
  await expect(page).toHaveURL(/\/blog$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
});

test('el hero conserva sus dos filetes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const row = await page
    .locator('.hero')
    .evaluate((hero) => getComputedStyle(hero, '::after').gridRowStart);
  expect(row).toBe('3');
});

test('las secciones aparecen una vez al entrar en pantalla', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const contact = page.locator('.contact__body');
  await expect(contact).toHaveClass(/reveal-pending/);
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).not.toHaveClass(/reveal-/);
  await expect(contact).toHaveCSS('opacity', '1');
});

test('con movimiento reducido no hay transición ni contenido oculto', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const directions = await recordDirections(page);
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.reveal-pending')).toHaveCount(0);
  await link(page, 'Blog').click();
  await pillMatches(page, 'Blog');
  await expect(page.locator('.reveal-pending')).toHaveCount(0);
  expect(await directions()).toEqual([]);
});
