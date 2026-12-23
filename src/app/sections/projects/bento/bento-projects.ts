import { Project } from '../../../models/project.model';

/**
 * Productos con composición propia en el Bento, en el orden de prioridad editorial.
 * Un proyecto que no figure acá sigue en el catálogo (/projects/:slug, sitemap, chat y diagramas)
 * pero no ocupa un lugar en la portada.
 *
 * Para sumar un producto:
 * 1. agregar su slug acá, en su posición de prioridad;
 * 2. crear su componente de arte en `arts/` y sumarlo al `@switch` de `bento-card.component.html`;
 * 3. declarar su identidad en `bento-card.component.css` y su lugar en `projects.component.css`;
 * 4. registrarlo en DESIGN.md, "Identidad de producto en el Bento".
 *
 * Arturia usa una identidad provisoria (temas Saber y Saber Alter de su cliente, capturas del modo de
 * prueba). Cuando cierre su sesión de identidad visual hay que rehacer `arts/arturia-art.component.ts`
 * y el bloque `arturia` de `bento-card.component.css`.
 */
export const BENTO_PROJECT_SLUGS = [
  'daywave',
  'modo-playa',
  'nora',
  'foodly-notes',
  'matinotas',
  'arturia',
] as const;

export function bentoProjects(projects: readonly Project[]): Project[] {
  const order: readonly string[] = BENTO_PROJECT_SLUGS;
  return projects
    .filter((project) => order.includes(project.slug))
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}
