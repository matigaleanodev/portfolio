import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Project } from '../../../models/project.model';
import { ArturiaArtComponent } from './arts/arturia-art.component';
import { DaywaveArtComponent } from './arts/daywave-art.component';
import { FoodlyNotesArtComponent } from './arts/foodly-notes-art.component';
import { MatinotasArtComponent } from './arts/matinotas-art.component';
import { ModoPlayaArtComponent } from './arts/modo-playa-art.component';
import { NoraArtComponent } from './arts/nora-art.component';

/**
 * Contenedor común de las cards del Bento: mismo espaciado, radio, jerarquía de texto, enlace y foco.
 * La composición visual de cada producto vive en su propio componente de arte (`arts/`).
 */
@Component({
  selector: 'app-bento-card',
  imports: [
    RouterLink,
    DaywaveArtComponent,
    ModoPlayaArtComponent,
    NoraArtComponent,
    FoodlyNotesArtComponent,
    MatinotasArtComponent,
    ArturiaArtComponent,
  ],
  templateUrl: './bento-card.component.html',
  styleUrl: './bento-card.component.css',
})
export class BentoCardComponent {
  readonly project = input.required<Project>();
  /** Las primeras tecnologías de la ficha: una referencia discreta, no un listado completo. */
  readonly stack = computed(() => this.project().stack.slice(0, 3));
}
