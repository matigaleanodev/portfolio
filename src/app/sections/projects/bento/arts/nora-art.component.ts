import { Component } from '@angular/core';

/**
 * Nora: el presupuesto que la app genera en PDF (salida real del motor de la app, con datos de
 * ejemplo) sobre el petróleo de su identidad, con los estados reales de un presupuesto.
 */
@Component({
  selector: 'app-nora-art',
  template: `
    <div class="panel" aria-hidden="true"></div>
    <ul class="states" aria-hidden="true">
      <li class="state state--draft">Borrador</li>
      <li class="state state--sent">Enviado</li>
    </ul>
    <figure class="sheet">
      <img
        src="/assets/projects/bento/nora-presupuesto.webp"
        alt="PDF de un presupuesto generado por Nora: cliente, materiales, mano de obra y total de 318.700 pesos"
        width="900"
        height="796"
        loading="lazy"
        decoding="async"
      />
    </figure>
    <p class="caption">PDF generado por la app</p>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
    }
    .panel {
      position: absolute;
      inset: var(--bn-reserve, 4.5rem) 0 0;
      background: var(--bn-brand);
    }
    .states {
      position: absolute;
      top: calc(var(--bn-reserve, 4.5rem) - 1.125rem);
      right: 1.5rem;
      z-index: 2;
      display: flex;
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .state {
      padding: 0.25rem 0.75rem;
      border-radius: var(--radius-pill);
      font: 600 0.8125rem/1.4 var(--font-sans);
      box-shadow: 0 0 0 1px var(--bn-line);
    }
    .state--draft {
      background: var(--bn-surface);
      color: var(--bn-ink);
    }
    /* El presupuesto se endereza y pasa a "Enviado". */
    .state--sent {
      translate: 0 calc(var(--bn-on) * -6px);
      transition: translate calc(var(--bn-dur) * 0.5) var(--bn-ease);
      transition-delay: calc(var(--bn-on) * 550ms);
      background: var(--bn-soft);
      color: var(--bn-brand);
    }
    .sheet {
      position: absolute;
      top: calc(var(--bn-reserve, 4.5rem) + 1.75rem);
      left: 50%;
      width: min(82%, 21rem);
      margin: 0;
      border-radius: 4px 4px 0 0;
      overflow: hidden;
      box-shadow: 0 14px 28px -14px rgb(0 0 0 / 0.55);
      transform: translateX(-50%) rotate(calc(-2.2deg * (1 - var(--bn-on))))
        translateY(calc(var(--bn-on) * -8px));
      transform-origin: 50% 100%;
      transition: transform var(--bn-dur) var(--bn-ease);
    }
    .sheet img {
      display: block;
      width: 100%;
      height: auto;
    }
    .caption {
      position: absolute;
      left: 1.5rem;
      bottom: 0.625rem;
      z-index: 2;
      margin: 0;
      padding: 0.125rem 0.5rem;
      border-radius: var(--radius-pill);
      background: var(--bn-brand);
      color: var(--bn-surface);
      font: 400 0.75rem/1.5 var(--font-mono);
    }
  `,
})
export class NoraArtComponent {}
