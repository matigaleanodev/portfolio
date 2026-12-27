import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private observer?: ResizeObserver;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
    afterNextRender(() => {
      if (typeof ResizeObserver !== 'function') return;
      // Cambios de tamaño (fuente, viewport): el indicador se acomoda sin animar.
      this.observer = new ResizeObserver(() => this.movePill(false));
      this.observer.observe(this.nav().nativeElement);
    });
  }

  /** `routerLinkActive` avisa enlace por enlace: se mide cuando los dos ya cambiaron. */
  placePill(): void {
    // El observador solo existe en el navegador: al prerenderizar no hay nada que medir.
    if (!this.observer) return;
    queueMicrotask(() => this.movePill(true));
  }

  private movePill(animate: boolean): void {
    const nav = this.nav().nativeElement;
    const active = nav.querySelector<HTMLElement>('a.is-active');
    // Sin vista activa (ficha de proyecto) o sin layout todavía, queda el fondo del enlace.
    if (!active?.offsetWidth) {
      nav.classList.remove('header-nav--pill');
      delete nav.dataset['dir'];
      return;
    }

    const left = active.offsetLeft;
    const previous = nav.classList.contains('header-nav--pill')
      ? parseFloat(nav.style.getPropertyValue('--pill-left'))
      : left;
    if (!animate) delete nav.dataset['dir'];
    else if (left !== previous) nav.dataset['dir'] = left > previous ? 'right' : 'left';

    nav.style.setProperty('--pill-left', `${left}px`);
    nav.style.setProperty('--pill-right', `${nav.clientWidth - left - active.offsetWidth}px`);
    nav.classList.add('header-nav--pill');
  }
}
