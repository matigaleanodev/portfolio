import { Component } from '@angular/core';

/**
 * Foodly Notes: sus pantallas reales sobre la arena MOCA, con el trazo rosa corto que abre los
 * títulos en la app. La imagen es la captura oficial (inicio, lista de compras y tema oscuro).
 */
@Component({
  selector: 'app-foodly-notes-art',
  template: `
    <div class="bar" aria-hidden="true"></div>
    <figure class="screens">
      <img
        src="/assets/projects/bento/foodly-notes-pantallas.webp"
        alt="Capturas de Foodly Notes: recetas del día, lista de compras con ingredientes marcados y tema oscuro"
        width="1028"
        height="713"
        loading="lazy"
        decoding="async"
      />
      <figcaption>Capturas de la app</figcaption>
    </figure>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
    }
    .bar {
      position: absolute;
      inset: 0 0 auto;
      height: 0.5rem;
      background: linear-gradient(90deg, var(--bn-action), var(--bn-olive));
    }
    .screens {
      position: absolute;
      top: calc(50% + 0.25rem);
      right: 0;
      width: 54%;
      aspect-ratio: 1028 / 713;
      transform: translateY(-50%);
      margin: 0;
      -webkit-mask-image: linear-gradient(to right, transparent, black 22%);
      mask-image: linear-gradient(to right, transparent, black 22%);
    }
    .screens img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 32% 50%;
      transform: scale(calc(1 + var(--bn-on) * 0.05));
      transform-origin: 40% 50%;
      transition: transform calc(var(--bn-dur) * 1.2) var(--bn-ease);
    }
    .screens figcaption {
      position: absolute;
      right: 0.75rem;
      bottom: 0.625rem;
      padding: 0.125rem 0.5rem;
      border-radius: var(--radius-pill);
      background: var(--bn-surface);
      color: var(--bn-muted);
      font: 400 0.75rem/1.5 var(--font-mono);
    }
    @media (max-width: 639px) {
      .screens {
        inset: 0.5rem 0 0 0;
        width: 100%;
        aspect-ratio: auto;
        transform: none;
        -webkit-mask-image: none;
        mask-image: none;
      }
    }
  `,
})
export class FoodlyNotesArtComponent {}
