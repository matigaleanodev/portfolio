import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

export type NavDirection = 'forward' | 'back' | 'page';

const path = (root: ActivatedRouteSnapshot) =>
  root.firstChild?.url.map((segment) => segment.path).join('/') ?? '';

const isPost = (route: string) => route.startsWith('blog/') && route !== 'blog/unsubscribe';

/** Inicio → Blog → artículo van de izquierda a derecha; el resto cambia sin eje horizontal. */
export function navDirection(from: string, to: string): NavDirection {
  if ((from === '' && to === 'blog') || (from === 'blog' && isPost(to))) return 'forward';
  if ((from === 'blog' && to === '') || (isPost(from) && to === 'blog')) return 'back';
  return 'page';
}

let latest: unknown;

export function onViewTransitionCreated({ transition, from, to }: ViewTransitionInfo): void {
  const fromPath = path(from);
  const toPath = path(to);
  // Saltar una transición rechaza `ready`: no es un error.
  transition.ready.catch(() => undefined);

  // Anclas y parámetros de la misma vista, y movimiento reducido: cambio instantáneo.
  if (fromPath === toPath || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition();
    return;
  }

  const root = document.documentElement;
  latest = transition;
  const scrollBefore = window.scrollY;
  root.style.removeProperty('--view-scroll-shift');
  void transition.ready.then(
    () => root.style.setProperty('--view-scroll-shift', `${window.scrollY - scrollBefore}px`),
    () => undefined,
  );
  root.dataset['nav'] = navDirection(fromPath, toPath);
  void transition.finished.finally(() => {
    // Una navegación encadenada ya escribió su propia dirección.
    if (latest === transition) delete root.dataset['nav'];
  });
}
