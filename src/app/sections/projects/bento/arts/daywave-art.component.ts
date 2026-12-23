import { Component } from '@angular/core';

/**
 * Daywave: la funda de estreno con el vinilo asomando detrás, bajo el doble filete ámbar que
 * abre cada vista del producto. Ilustración de producto basada en su arte de estreno (edición 001);
 * no usa portadas reales porque Daywave no las guarda: llegan de Spotify cuando hay edición.
 */
@Component({
  selector: 'app-daywave-art',
  template: `
    <div class="rule" aria-hidden="true"></div>
    <p class="pitch" aria-hidden="true">
      <span class="pitch__edition">Edición 001 · 1 de enero de 2027</span>
      <span class="pitch__line">Una canción<br />compartida<br />cada día.</span>
    </p>
    <div class="stage" aria-hidden="true">
      <svg class="vinyl" viewBox="0 0 120 120" focusable="false">
        <defs>
          <path id="dw-inscription" d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" />
        </defs>
        <circle cx="60" cy="60" r="56" class="vinyl__body" />
        <g class="vinyl__grooves">
          <circle cx="60" cy="60" r="49" />
          <circle cx="60" cy="60" r="31" />
          <circle cx="60" cy="60" r="27" />
        </g>
        <text class="vinyl__text">
          <textPath href="#dw-inscription" startOffset="0">
            DAYWAVE · EDICIÓN 001 · 1 DE ENERO DE 2027 · DAYWAVE · EDICIÓN 001 ·
          </textPath>
        </text>
        <circle cx="60" cy="60" r="21" class="vinyl__label" />
        <circle cx="60" cy="60" r="3.5" class="vinyl__body" />
      </svg>
      <div class="sleeve">
        <span class="sleeve__word">daywave</span>
        <span class="sleeve__folio">001</span>
      </div>
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
    }
    .rule {
      position: absolute;
      inset: 0 0 auto;
      height: 0.4rem;
      border-block: 3px solid var(--bn-amber);
      box-sizing: border-box;
    }
    .stage {
      --s: min(40cqw, 80cqh);
      position: absolute;
      top: 52%;
      right: 9cqw;
      width: var(--s);
      height: var(--s);
      transform: translateY(-50%);
    }
    .pitch {
      position: absolute;
      top: 1.75rem;
      left: 1.5rem;
      display: grid;
      gap: 0.75rem;
      margin: 0;
      color: var(--bn-ink);
    }
    .pitch__edition {
      color: var(--bn-accent);
      font: 600 0.75rem/1.4 var(--font-mono);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .pitch__line {
      font:
        500 clamp(1.5rem, 1.1rem + 1.4cqw, 2.25rem) / 1.05 'Newsreader Bento',
        Georgia,
        serif;
      letter-spacing: -0.02em;
      opacity: 0.92;
    }
    .vinyl {
      position: absolute;
      inset: 0;
      width: 94%;
      height: 94%;
      margin: 3% 0;
      border-radius: 50%;
      box-shadow: 0 0 0 1px var(--bn-edge);
      transform: translateX(calc(36% + var(--bn-on) * 5%)) rotate(calc(var(--bn-on) * 70deg));
      transition: transform 1.1s cubic-bezier(0.2, 0, 0, 1);
    }
    .vinyl__body {
      fill: var(--bn-record);
    }
    .vinyl__grooves {
      fill: none;
      stroke: var(--bn-groove);
      stroke-width: 1;
    }
    .vinyl__label {
      fill: var(--bn-label);
      stroke: var(--bn-amber);
      stroke-width: 2;
    }
    .vinyl__text {
      fill: var(--bn-inscription);
      font: 600 3.9px var(--font-sans);
      letter-spacing: 0.35px;
      opacity: 0.78;
    }
    .sleeve {
      position: absolute;
      inset: 0;
      container-type: inline-size;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
      padding: 9cqw;
      border-radius: 2px;
      background: var(--bn-sleeve);
      color: var(--bn-sleeve-ink);
      box-shadow: 0 0 0 1px var(--bn-edge);
    }
    .sleeve__word {
      font: 600 10cqw/1 var(--font-sans);
      letter-spacing: -0.02em;
    }
    .sleeve__folio {
      color: var(--bn-folio);
      font:
        500 46cqw/0.8 'Newsreader Bento',
        Georgia,
        serif;
      letter-spacing: -0.045em;
    }
    /* Solo cuando la card tiene aire arriba: a otros anchos o alturas chocaría con el título. */
    @container (max-width: 539px) {
      .pitch {
        display: none;
      }
    }
    @container (max-height: 499px) {
      .pitch {
        display: none;
      }
    }
    @media (max-width: 639px) {
      .stage {
        --s: min(58cqw, 78cqh);
        right: auto;
        left: 9cqw;
      }
    }
  `,
})
export class DaywaveArtComponent {}
