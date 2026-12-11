# Publicación programada del blog

Preparar los posts en `content/posts/<slug>/index.md` con `date: 2026-10-15` y `draft: false` cuando estén listos. Mantener `draft: true` durante la revisión: los borradores nunca se publican automáticamente. `date` es un día calendario en `America/Argentina/Buenos_Aires`, no una hora por post. Los posts futuros se excluyen hasta la medianoche local; un push/deploy manual de ese día puede publicar antes de la ejecución diaria.

El build de contenido usa un único corte por ejecución y excluye posts futuros/borradores del índice, JSON de detalle, RSS, sitemap, conocimiento del chat y manifiesto de release. El prerender consume el índice filtrado. Los JSON de detalle generados se limpian antes de regenerar para retirar archivos viejos al reprogramar. `/blog/:slug` sigue siendo una ruta genérica de Angular; un post no publicado no tiene página/contenido generado y la navegación directa muestra el estado de error/no disponible existente. No hace falta controlar el reloj del navegador.

## Cadencia editorial

El hábito es publicar un post cada dos martes. Es una costumbre del calendario, no una regla técnica: el build no valida días de la semana ni intervalos, y un día sin post (por ejemplo, una fecha reservada para un artículo que todavía no existe) no necesita archivo ni tratamiento especial. Se reserva una fecha en el calendario editorial privado, nunca con un Markdown vacío o provisional en `content/posts/`.

## Vista previa local de borradores y programados

`npm start` genera el contenido con `node ./scripts/build-content.mjs --preview` y después inicia `ng serve`. En ese modo el listado y `/blog/:slug` muestran todos los posts (publicados, programados y borradores), con sus imágenes y diagramas, sin cambiar `date` ni `draft`. Los no publicados llevan una etiqueta discreta «Programado» o «Borrador» junto a la fecha; su URL, título y canónica no cambian.

La vista previa es opt-in y solo existe con esa opción explícita: `npm run build:content`, `npm run build`, CI y el workflow de deploy generan siempre producción. Aun en vista previa, RSS, sitemap y conocimiento del chat contienen solo posts publicados. Cada corrida deja su modo en `.generated/content-mode.json`. `build:app` y `build:release-manifest` ejecutan `scripts/assert-production-content.mjs` antes de compilar o armar el aviso por correo, y fallan si la última corrida fue de vista previa o si quedan índices, detalles o imágenes de posts no publicados. La solución es correr `npm run build:content`, que regenera todo desde cero: limpia los detalles, `public/diagrams/` y `public/blog-media/`.

Después de `npm start`, `src/assets/blog/posts.json`, los detalles y `public/` reflejan la vista previa: no commitearlos así. Correr `npm run build:content` antes de commitear. Las pruebas Playwright locales generan contenido de producción y levantan `ng serve` directamente.

## Imágenes propias de un post

Las imágenes de un artículo viven junto a su `index.md` y se referencian con ruta relativa (`![Alt](./captura.webp)`, también `coverImage: ./portada.webp`). `build:content` las copia solo para los posts incluidos en esa corrida a `public/blog-media/<slug>/<nombre>.<hash>.<ext>` (salida ignorada por git), reescribe las rutas y declara `width`/`height` leyendo la cabecera de PNG, JPEG o WebP. Una imagen faltante o fuera de la carpeta del post hace fallar el build. El hash permite la caché inmutable de Hosting.

## Despliegue y recuperación

`build-and-deploy.yml` valida el commit y corre diariamente a las 12:17 UTC (09:17 Argentina), con pushes a `main` o desde Run workflow sobre `main`. La ejecución diaria genera contenido y compara el hash del índice de posts y el commit fuente contra `/publication-state.json` del sitio público. Si ambos coinciden, omite la compilación Angular y el deploy a Firebase. Un cambio en los posts habilitados o en el commit dispara el deploy completo; comparar el commit también recupera deploys fallidos de código que no cambiaron los metadatos de posts. Los pushes y ejecuciones manuales siempre despliegan. Si la marca no existe, es inválida o no se puede consultar, se despliega en lugar de omitir una publicación sin evidencia. El primer deploy instala la marca, servida sin caché; no hace falta otro secreto ni servicio de almacenamiento.

Los pasos cloud siguen corriendo después de desplegar correctamente o verificar que ese mismo contenido/código está publicado, para reintentar un fallo de mail/conocimiento sin volver a desplegar Firebase. Las ejecuciones de deploy se serializan. GitHub puede demorar los schedules: se publica al completar Firebase, no en un minuto exacto. El cron se activa al integrar el workflow a la rama predeterminada `main`. Se reutilizan secretos y variables existentes de Firebase/AWS.

Orden: build → Firebase → `process-release` (OG y mail) → `publish-chat-knowledge`. Se controlan metadatos de invocación y estado de respuesta de las Lambdas; los fallos parciales hacen fallar el workflow. El conocimiento del chat se publica aunque falle `process-release`, siempre que la identidad AWS esté verificada, para que un aviso incompleto no lo deje vencer; las dos respuestas se suben para diagnóstico. El CLI invoca `process-release` una sola vez, con 70 segundos de lectura: un reintento solaparía dos publicaciones y la corrida siguiente retoma lo pendiente. Tras resolver el problema, ejecutar el workflow sobre la cabeza de `main`; las corridas de revisiones anteriores no publican (ver [reintentos y rollback](./deploy-workflow.es.md#revisión-vigente-reintentos-y-rollback)). El corte incluye posts vencidos; `notifiedAt` persistido omite notificaciones completadas. La deduplicación por destinatario depende del registro de envíos de `portfolio-api-cloud`; con una versión desplegada que no lo tenga, reintentar tras una entrega parcial puede duplicar mails.

Cloud rechaza fechas futuras/inválidas antes de procesar un release, enviar notificaciones con fecha o publicar conocimiento del chat. La API también filtra posts futuros/inválidos del contexto editorial, incluido el fallback local. La publicación normal depende del manifiesto del frontend desplegado, no del reloj de la API.

Desplegar primero las protecciones de cloud y API, y después integrar/desplegar el workflow del front y el contenido. Validar URL pública del post, índice, RSS y resultados cloud después de la primera ejecución programada. Las pruebas locales no despliegan ni envían mails.

Poner `draft: true` o una `date` futura retira un post existente en el próximo deploy, pero no revierte mails ni vistas. Cambiar la fecha de un slug ya notificado no vuelve a anunciarlo. Los posts nuevos con fecha pasada/actual se publican con el deploy normal de `main`. El historial del repositorio y los assets de imágenes no son un almacén privado de borradores; el texto futuro se excluye de los artifacts del sitio, no se oculta a quien lea el repositorio fuente.
