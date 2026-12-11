# portfolio

## Contexto de trabajo

Si existe un workspace con AGENTS.md en los directorios padre, leerlo explícitamente antes de editar y seguir sus referencias. Una raíz Git anidada puede impedir la herencia automática. Fuera de ese entorno, este archivo y el README deben ser suficientes para trabajar.

## Aplicación y contenido

- Angular standalone, Tailwind y prerender; frontend publicado mediante Firebase Hosting.
- Sitio y blog static-first: contenido editorial en content/posts y content/projects.
- npm run build:content valida Markdown/frontmatter y genera índices/HTML/metadata.
- Angular consume artefactos generados; no interpreta Markdown en runtime.
- Preservar SEO, URLs, canonical, RSS, sitemap y prerender de publicaciones.
- La API compatible resuelve contacto, chat y fachada de suscripciones.
- portfolio-cloud posee automatización editorial y almacenamiento de suscriptores.
- Este repo es fuente de verdad visual/editorial del ecosistema.

## Desarrollo y verificación

- npm ci instala; npm start prepara contenido en vista previa (incluye borradores y programados) e inicia Angular.
- Correr npm run build:content antes de commitear artefactos generados; build:app rechaza los de vista previa.
- npm run build compila contenido y aplicación; npm test ejecuta tests.
- npm run test:e2e verifica navegador cuando el cambio lo requiere.
- npm run build:diagrams regenera diagramas solo ante cambios intencionales de sus fuentes.
- Mantener specification, manifest, HTML y PNG sincronizados al regenerar diagramas.

## Ramas, CI y releases

- `dev` y `main` requieren PR, los checks `verify` y `branch-policy`, conversaciones resueltas y merge commit. `feat/*` y `fix/*` salen de `dev`; a `main` solo llega `release/X.Y.Z`. Sin push directo, force-push ni borrado.
- En `release/X.Y.Z`: `npm version X.Y.Z --no-git-tag-version --allow-same-version`, notas en `Docs/releases/vX.Y.Z.es.md` y `vX.Y.Z.md`, y `node scripts/release.mjs check release/X.Y.Z`.
- Al integrar en `main`: `release.yml` publica, `build-and-deploy.yml` valida y despliega, `sync-dev.yml` reconcilia `dev`. Detalle en Docs/deploy-workflow.

## Restricciones

- Integrar solo por PR con el merge nativo de GitHub (ver Docs/deploy-workflow). No activar auto-merge hacia main sin autorización expresa del propietario: integrar en main despliega.
- No introducir CMS ni API runtime para posts o proyectos estáticos.
- Respetar publicación programada y exclusión de borradores/fechas futuras.
- Validar cambios de contratos dinámicos contra la API y de publicación contra portfolio-cloud.
- No escribir artefactos generados a mano ni regenerarlos para una tarea documental ajena.
- Consultar README y Docs para arquitectura, desarrollo y entrega.
