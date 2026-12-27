import { Component } from '@angular/core';

/**
 * Arturia: capturas reales del cliente web en modo de prueba (conversación sintética), en el tema
 * Saber o Saber Alter según el del sistema, más la marca provisoria: un rombo con contorno dorado.
 * La identidad visual de Arturia es provisoria; esta composición se rehace cuando se cierre su sesión.
 */
@Component({
  selector: 'app-arturia-art',
  template: `
    <div class="stage" aria-hidden="true"></div>
    <svg class="rhombus" viewBox="0 0 160 200" aria-hidden="true" focusable="false">
      <path d="M80 -20 170 100 80 220 -10 100Z" />
    </svg>
    <figure class="shots">
      <picture class="desktop">
        <source
          media="(prefers-color-scheme: dark)"
          srcset="/assets/projects/bento/arturia-escritorio-oscuro.webp"
        />
        <img
          src="/assets/projects/bento/arturia-escritorio-claro.webp"
          alt="Captura de Arturia en escritorio: historial de conversaciones, ámbitos Personal y Laboral y una respuesta de ejemplo"
          width="960"
          height="600"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <picture class="phone">
        <source
          media="(prefers-color-scheme: dark)"
          srcset="/assets/projects/bento/arturia-movil-oscuro.webp"
        />
        <img
          src="/assets/projects/bento/arturia-movil-claro.webp"
          alt="Captura de Arturia en un teléfono con la conversación de ejemplo"
          width="300"
          height="649"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <figcaption>Captura de la app en modo de prueba</figcaption>
    </figure>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
    }
    .stage {
      position: absolute;
      inset: 0;
      background: var(--bn-stage, none);
    }
    .rhombus {
      position: absolute;
      top: 0;
      right: 36%;
      height: 100%;
      width: auto;
      fill: none;
      stroke: var(--bn-gold);
      stroke-width: 1.5;
      stroke-linejoin: round;
      opacity: 0.55;
      transform: rotate(calc(var(--bn-on) * 4deg));
      transition: transform calc(var(--bn-dur) * 1.5) var(--bn-ease);
    }
    .shots {
      position: absolute;
      inset: 0;
      margin: 0;
    }
    .desktop,
    .phone {
      position: absolute;
      display: block;
      overflow: hidden;
      border: 1px solid var(--bn-shot-line, var(--bn-line));
      border-radius: 0.75rem;
      background: var(--bn-panel);
      box-shadow: var(--bn-shot-shadow, 0 0.5rem 1.5rem rgb(32 43 64 / 0.16));
    }
    img {
      display: block;
      width: 100%;
      height: auto;
    }
    .desktop {
      top: 12%;
      left: 4%;
      width: min(68%, 34rem);
      transform: translateY(calc(var(--bn-on) * -4px));
      transition: transform var(--bn-dur) var(--bn-ease);
    }
    .phone {
      top: 20%;
      right: 6%;
      width: min(19%, 9.5rem);
      border-radius: 1.125rem;
      transform: translateY(calc(var(--bn-on) * 5px));
      transition: transform var(--bn-dur) var(--bn-ease);
      transition-delay: calc(var(--bn-on) * 150ms);
    }
    figcaption {
      position: absolute;
      right: 0.75rem;
      bottom: 0.625rem;
      padding: 0.125rem 0.5rem;
      border-radius: var(--radius-pill);
      background: var(--bn-panel);
      color: var(--bn-muted);
      font: 400 0.75rem/1.5 var(--font-mono);
    }
    @media (min-width: 640px) {
      .desktop {
        top: 14%;
        left: auto;
        right: 21%;
        width: 31%;
        max-width: 28rem;
      }
      .phone {
        top: 8%;
        bottom: auto;
        right: 5%;
        width: auto;
        height: 84%;
      }
      .phone img {
        width: auto;
        height: 100%;
      }
      .rhombus {
        right: 24%;
      }
    }
    @media (max-width: 639px) {
      .desktop {
        top: 8%;
        left: 4%;
        width: 74%;
      }
      .phone {
        top: 22%;
        right: 4%;
        width: 22%;
      }
      figcaption {
        display: none;
      }
    }
  `,
})
export class ArturiaArtComponent {}
