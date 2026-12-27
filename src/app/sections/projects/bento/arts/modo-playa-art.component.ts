import { Component } from '@angular/core';

/**
 * Modo Playa: el mar del tema oscuro de la app, su catálogo real asomando sobre la arena de la
 * barra de pestañas y una ola que los separa. La captura es de la interfaz publicada.
 */
@Component({
  selector: 'app-modo-playa-art',
  template: `
    <div class="sea" aria-hidden="true"></div>
    <svg
      class="swell"
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 40 C60 10 120 10 200 34 S340 56 400 24" />
      <path d="M0 52 C70 28 140 30 210 46 S340 60 400 40" />
    </svg>
    <figure class="shot">
      <img
        src="/assets/projects/bento/modo-playa-catalogo.webp"
        alt="Captura de Modo Playa: catálogo de alojamientos con foto, ciudad y precio por noche"
        width="700"
        height="620"
        loading="lazy"
        decoding="async"
      />
      <figcaption>Captura de la app</figcaption>
    </figure>
    <svg
      class="shore"
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 40 V22 C40 4 80 4 130 18 S230 40 290 22 S370 2 400 14 V40 Z" />
    </svg>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
    }
    .sea {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(120% 70% at 85% 0%, var(--bn-sea-mid), transparent 60%),
        linear-gradient(180deg, var(--bn-sea-mid) -20%, var(--bn-sea) 78%);
    }
    .swell {
      position: absolute;
      inset: auto 0 calc(var(--bn-sand-h, 0px) + 0.5rem);
      width: 130%;
      height: 3.5rem;
      fill: none;
      stroke: var(--bn-sea-light);
      stroke-width: 1.5;
      opacity: 0.45;
      transform: translateX(calc(var(--bn-on) * -9%));
      transition: transform var(--bn-dur) var(--bn-ease);
    }
    /* La segunda ola va a contramano de la primera. */
    .swell path:last-child {
      translate: calc(var(--bn-on) * 36px) 0;
      transition: translate var(--bn-dur) var(--bn-ease);
      transition-delay: calc(var(--bn-on) * 200ms);
    }
    .shot {
      position: absolute;
      top: 1.5rem;
      left: 50%;
      width: min(88%, 30rem);
      margin: 0;
      transform: translateX(-50%) translateY(calc(var(--bn-on) * -6px));
      transition: transform calc(var(--bn-dur) * 0.75) var(--bn-ease);
    }
    .shot img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 26px;
      box-shadow:
        0 0 0 1px rgb(143 207 232 / 0.35),
        0 18px 30px -16px rgb(0 0 0 / 0.8);
    }
    .shot figcaption {
      position: absolute;
      top: 0.625rem;
      left: 0.75rem;
      padding: 0.125rem 0.5rem;
      border-radius: var(--radius-pill);
      background: rgb(17 25 34 / 0.82);
      color: var(--bn-foam);
      font: 400 0.75rem/1.5 var(--font-mono);
    }
    .shore {
      position: absolute;
      inset: auto 0 calc(var(--bn-sand-h, 0px) - 1px);
      width: 100%;
      height: 1.75rem;
      fill: var(--bn-bg);
    }
    @media (max-width: 639px) {
      .shot {
        top: 1rem;
        width: min(86%, 22rem);
      }
    }
  `,
})
export class ModoPlayaArtComponent {}
