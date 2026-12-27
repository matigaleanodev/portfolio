import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Aparición única al entrar en pantalla. El HTML prerenderizado queda visible: solo se oculta,
 * ya en el navegador, lo que todavía está debajo del pliegue. El valor es el retardo en ms.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  readonly appReveal = input<number | ''>('');

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let observer: IntersectionObserver | undefined;
    inject(DestroyRef).onDestroy(() => observer?.disconnect());

    afterNextRender(() => {
      if (
        typeof IntersectionObserver !== 'function' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== false ||
        element.getBoundingClientRect().top < window.innerHeight
      ) {
        return;
      }

      element.classList.add('reveal-pending');
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          element.style.animationDelay = `${this.appReveal() || 0}ms`;
          element.classList.replace('reveal-pending', 'reveal-in');
          element.addEventListener('animationend', function done(event) {
            if (event.target !== element) return;
            element.classList.remove('reveal-in');
            element.style.animationDelay = '';
            element.removeEventListener('animationend', done);
          });
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      observer.observe(element);
      // Lo que recibe foco se muestra ya: nunca se opera un control transparente.
      element.addEventListener(
        'focusin',
        () => {
          observer?.disconnect();
          element.classList.remove('reveal-pending', 'reveal-in');
        },
        { once: true },
      );
    });
  }
}
