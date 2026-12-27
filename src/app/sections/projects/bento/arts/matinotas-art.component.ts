import { Component } from '@angular/core';

/**
 * Matinotas: una nota publicada tal como se lee en el sitio. Usa el título y el comienzo reales de
 * "Una canción por día" y los recursos del sitio: recorte bordó, subrayador, adhesiva y anotación
 * a mano con su flecha. Ilustración de producto compuesta con su lenguaje gráfico.
 */
@Component({
  selector: 'app-matinotas-art',
  template: `
    <div class="note" aria-hidden="true">
      <div class="cutout">
        <span class="cutout__meta">Proyecto · 8 dic 2026</span>
        <span class="cutout__title">Una canción por día</span>
      </div>
      <p class="sheet">
        Si cumplís años el primero de febrero, en Daywave te va a tocar
        <mark class="sheet__mark">la canción número 032</mark>.
      </p>
      <p class="hand hand--margin">la misma para todos</p>
      <svg class="arrow" viewBox="0 0 80 60" focusable="false">
        <path d="M6 8 C 30 4, 58 14, 62 46" />
        <path d="M50 38 L62 48 L68 32" />
      </svg>
      <div class="sticky">ahí sale la 001</div>
    </div>
    <span class="tag">Ilustración de una nota del sitio</span>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
    }
    .note {
      --w: min(47cqw, 24rem);
      position: absolute;
      top: 50%;
      right: 5cqw;
      width: var(--w);
      height: min(88cqh, 19rem);
      transform: translateY(-50%);
    }
    .cutout {
      position: absolute;
      top: 6%;
      left: 2%;
      right: 12%;
      display: grid;
      gap: 0.25rem;
      padding: 0.875rem 1.125rem 1rem;
      background: var(--bn-wine);
      color: var(--bn-paper-light);
      box-shadow: 0 0.25rem 1rem rgb(37 33 30 / 0.18);
      transform: rotate(-1.6deg) translateY(calc(var(--bn-on) * -3px));
      transition: transform calc(var(--bn-dur) * 0.6) var(--bn-ease);
    }
    .cutout__meta {
      font: 400 0.75rem/1.4 var(--font-mono);
      opacity: 0.9;
    }
    .cutout__title {
      font:
        400 clamp(1.5rem, 8cqw, 2.125rem) / 1 'Instrument Serif Bento',
        Georgia,
        serif;
    }
    .sheet {
      position: absolute;
      top: 40%;
      left: 6%;
      right: 4%;
      margin: 0;
      padding: 1rem 1.125rem 1.125rem;
      background: var(--bn-paper-light);
      color: var(--bn-ink);
      font:
        400 1rem/1.55 Georgia,
        serif;
      box-shadow: 0 0.25rem 1rem rgb(37 33 30 / 0.14);
      transform: rotate(0.9deg);
    }
    .sheet__mark {
      padding: 0 0.125rem;
      background: linear-gradient(var(--bn-highlight), var(--bn-highlight)) 0 85% /
        calc(60% + var(--bn-on) * 40%) 70% no-repeat;
      color: inherit;
      transition: background-size calc(var(--bn-dur) * 1.3) var(--bn-ease);
    }
    .hand {
      position: absolute;
      margin: 0;
      color: var(--bn-wine);
      font:
        700 1.375rem/1 'Caveat Bento',
        cursive;
      white-space: nowrap;
    }
    .hand--margin {
      bottom: 4%;
      left: 4%;
      transform: rotate(-3deg);
    }
    .arrow {
      display: none;
      position: absolute;
      top: 6%;
      right: 2%;
      width: 3rem;
      height: 2.25rem;
      fill: none;
      stroke: var(--bn-wine);
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      transform: scaleX(-1) rotate(-12deg);
    }
    .sticky {
      position: absolute;
      right: -1%;
      bottom: 2%;
      display: grid;
      place-items: center;
      width: 6.25rem;
      height: 5.5rem;
      padding: 0.5rem;
      background: var(--bn-sticky);
      color: var(--bn-wine);
      font:
        700 1.375rem/1.05 'Caveat Bento',
        cursive;
      text-align: center;
      box-shadow: 0 0.25rem 0.75rem rgb(37 33 30 / 0.22);
      transform: rotate(calc(3.5deg - var(--bn-on) * 3deg));
      transition: transform calc(var(--bn-dur) * 0.7) var(--bn-ease);
      transition-delay: calc(var(--bn-on) * 500ms);
    }
    .tag {
      position: absolute;
      right: 0.75rem;
      bottom: 0.5rem;
      padding: 0.125rem 0.5rem;
      border-radius: var(--radius-pill);
      background: var(--bn-paper-light);
      color: var(--bn-muted);
      font: 400 0.75rem/1.5 var(--font-mono);
    }
    @media (max-width: 639px) {
      .note {
        right: 0;
        left: 0;
        margin-inline: auto;
        --w: min(88cqw, 22rem);
      }
      .sheet {
        right: 4%;
        padding-bottom: 2.75rem;
      }
      .sticky {
        right: 0;
        bottom: -2%;
        width: 5rem;
        height: 4.25rem;
        font-size: 1.125rem;
      }
      .tag {
        display: none;
      }
    }
  `,
})
export class MatinotasArtComponent {}
