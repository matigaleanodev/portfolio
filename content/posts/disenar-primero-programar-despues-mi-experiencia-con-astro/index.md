---
title: "Diseñar primero, programar después: mi experiencia con Astro"
slug: disenar-primero-programar-despues-mi-experiencia-con-astro
excerpt: "Cómo fue mi primer proyecto con Astro, fuera de mi stack habitual y con el diseño guiando el desarrollo: de las portadas descartadas a la forma de escribir cada nota."
date: 2026-12-15
tags:
  - frontend
  - astro
  - ux
  - ui
  - architecture
canonicalUrl: https://matiasgaleano.dev/blog/disenar-primero-programar-despues-mi-experiencia-con-astro
coverImage: ./portada.webp
ogImage: https://media.matiasgaleano.dev/blog/disenar-primero-programar-despues-mi-experiencia-con-astro/og.png
draft: false
---

Matinotas es un cuaderno que publico en [notas.matiasgaleano.dev](https://notas.matiasgaleano.dev). Ahí escribo sobre lo que hago fuera del trabajo, con dibujos, papelitos y capturas anotadas al margen. No es un blog técnico; para eso está este.

Desde el principio lo pensé como un proyecto vistoso, con identidad propia y una forma de leer distinta a la de un blog. Esa intención llega hasta el README del repositorio, que está escrito en un tono informal a propósito, bastante lejos de cómo documento mis otros proyectos.

También fue la primera vez que trabajé con Astro, y la primera en la que el diseño guió el desarrollo. De eso quiero hablar acá: de cómo cambió mi forma de encarar un proyecto cuando lo primero que tenía que resolver no era la arquitectura, sino cómo se iba a ver y cómo se iba a leer.

## Lo que quería construir

La idea era que cada nota pudiera verse distinta. Una puede tener una captura con comentarios escritos a mano en el margen, otra un papelito pegado entre dos párrafos, otra un dibujo que se arma mientras bajás. Todo tenía que parecer del mismo cuaderno, sin que las notas fueran una plantilla con otro texto.

Lo demás lo dejé afuera a propósito: ni backend, ni base de datos, ni cuentas, ni CMS, ni comentarios. Una nota es un archivo Markdown con sus imágenes al lado, y publicarla es sumarla al repositorio y hacer un deploy.

Con eso claro, el mayor desafío del proyecto estaba en el diseño.

## Empezar por el diseño

Diseñar es una de las cosas que más me cuestan como desarrollador. Por eso, en esta etapa me apoyé en la inteligencia artificial para la investigación visual y los prototipos: me permitió explorar varias direcciones y trabajar sobre propuestas que me habría costado bastante más armar por mi cuenta. Las decisiones sobre qué me gustaba y qué descartaba siguieron siendo mías. Más adelante también delegué parte de los componentes y del código, y eso me dejó tiempo para lo que prefiero manejar de cerca: la administración del proyecto, las credenciales y los permisos para los despliegues, y las automatizaciones de GitHub.

La primera tanda fueron tres propuestas: un cuaderno, un tablero y una revista. Las descarté las tres. Compartían la misma estructura y lo único que cambiaba era el color y la tipografía, así que parecían un blog básico con otro tema aplicado. De ese descarte salió un criterio que usé el resto del proyecto: dos portadas tienen que poder distinguirse en escala de grises, sin logo, sin leer el texto y con la misma letra. Si no, la diferencia es decoración.

[![Las tres propuestas descartadas de la portada de Matinotas en escala de grises: cuaderno, tablero y revista. Las tres repiten la misma estructura, con el nombre arriba, una nota de Foodly Notes con su imagen y otra nota al costado.](./propuestas-descartadas.webp)](./propuestas-descartadas.webp)

Después vinieron pruebas con recortes de papel, capturas reales y gestos escritos a mano al margen de las imágenes. Llegué a dos refinamientos y me quedé con la composición de uno y el subrayado bicolor del otro; ese recorrido lo conté con más detalle en [Diseñar también es descartar](https://notas.matiasgaleano.dev/notas/disenar-tambien-es-descartar). La identidad terminó con pocas piezas: papel crema, tinta casi negra, un bordó, un amarillo de marcador, una serif para los títulos, otra para leer y una letra manuscrita para las anotaciones.

Recién con esa identidad definida empecé a pensar en serio en la implementación. En mis proyectos habituales el orden es casi siempre el inverso.

## Por qué Astro

Astro no fue lo primero que tuve en mente. Me lo crucé en un video de YouTube y desde entonces tenía ganas de probarlo. Matinotas me pareció el proyecto ideal: quería experimentar con una herramienta nueva y salir un poco de mi zona de confort.

Me gusta mucho Angular para desarrollar aplicaciones. Pero Matinotas me planteaba desafíos que no había tenido en otros proyectos, ni personales ni profesionales, donde el norte suele ser la lógica. Acá el norte era la composición, el contenido y el movimiento, y para eso Angular me quedaba grande.

El interés vino primero y la evaluación técnica, después. En el plan del proyecto, Angular quedó como alternativa viable. Ya lo había usado para algo parecido: este mismo blog está hecho con [Angular, Markdown y prerender](https://matiasgaleano.dev/blog/portfolio-static-first-angular-markdown-prerender). Pero ahí el pipeline de contenido lo armé yo: un script que convierte los posts en JSON antes del build. Para Matinotas eso significaba mantener una generación de contenido bastante más rica y prerenderizar páginas que después se hidratan, aunque casi todo lo que muestran sea texto fijo.

Astro figuraba como candidato preferente porque sus [colecciones de contenido](https://docs.astro.build/en/guides/content-collections/) y sus rutas estáticas resolvían eso sin que yo tuviera que construirlo. Dejé escrita una salida por si traía una fricción que no se compensaba. No hizo falta.

## Separar lo que dice una nota de cómo se ve

Elegir el framework fue la parte fácil. La decisión que más marcó la arquitectura vino directamente del diseño: si cada nota iba a tener papelitos, dibujos y capturas anotadas, ¿cómo se escriben esas cosas sin convertir la nota en código?

La opción obvia era MDX, que permite usar componentes dentro del Markdown. La probé, pero con el enfoque que estaba evaluando no me daba el control que buscaba: quería separar con claridad el contenido, la presentación y la ejecución de código, y validar cada nota antes de publicarla. En mis pruebas, una nota podía terminar ejecutando código y un componente con un valor inválido compilaba sin error. Escribir las notas como bloques en JSON tampoco me servía, porque los párrafos largos quedaban ilegibles.

Terminé separando las dos cosas. El texto es Markdown común. Los recursos visuales se declaran aparte, en el frontmatter, y en el cuerpo se ubican con una marca. Por ejemplo, un papelito entre dos párrafos:

```markdown
---
recursos:
  - id: la-pausa
    tipo: adhesiva
    texto: ¿Y si la charla fue lo mejor de la caminata?
---

Una aplicación así te diría que saliste una hora. La charla quedaría como una pausa.

[[recurso:la-pausa]]
```

Con eso alcanza. La nota puede elegir algunas variantes, como el color del papel, pero nunca dice cómo se dibuja ni cómo entra en pantalla. Cada tipo de recurso tiene campos definidos que se validan al compilar: si algo no cumple, la nota no se publica. En el README lo resumí así: la nota elige cuáles recursos usa y qué dicen; cómo se ven y cómo se mueven lo resuelve el sitio. Así cada página puede ser distinta sin dejar de parecer del mismo cuaderno.

Esa separación tiene un costo: declarar un recurso y ubicarlo son dos pasos. A cambio, el texto queda limpio y las decisiones visuales viven en un solo lugar.

[![El recorrido de una nota](/diagrams/matinotas-note-rendering.c90d24bdcc54.png)](/diagrams/matinotas-note-rendering.html)

[Explorar el recorrido de una nota](/diagrams/matinotas-note-rendering.html).

## Del prototipo al sitio

Un prototipo muestra una página con textos de muestra. El sitio tiene que aguantar cualquier nota que escriba después. Buena parte del trabajo fue convertir decisiones visuales en reglas que no se rompan con contenido real.

Los comentarios de una captura tienen que señalar el mismo lugar en cualquier ancho de pantalla, y en el celular no entran en el margen, así que pasan al flujo del texto. Los dibujos a mano no se estiran, por eso salen de un catálogo y sus rótulos tienen un largo máximo. Y la portada cambió respecto del prototipo para aguantar títulos largos y para tener algo que mostrar cuando todavía no hay notas.

[![La misma nota de Matinotas en escritorio y en celular. En escritorio, los comentarios escritos a mano están en los márgenes y señalan la captura con flechas; en el celular pasan debajo de la captura como una lista numerada.](./nota-escritorio-y-celular.webp)](./nota-escritorio-y-celular.webp)

[![La portada de referencia aprobada al lado de la portada publicada de Matinotas. Las dos conservan el nombre subrayado y el papelito amarillo; la publicada suma una línea bajo el menú y muestra una nota real destacada.](./portada-referencia-y-publicada.webp)](./portada-referencia-y-publicada.webp)

## El movimiento también es diseño

La animación no se sumó al final. Cada tipo de recurso tiene su forma de entrar: un papelito se asienta, una captura gira apenas, un marcador pinta, un trazo se dibuja. Elegí ritmos distintos a propósito, porque no tarda lo mismo un papel que se apoya que un comentario que se escribe.

Todas las vistas del sitio tienen alguna animación, pero ninguna depende de ella. El contenido se lee completo sin JavaScript; cuando está disponible, suma el movimiento y las interacciones. Y si alguien pidió [reducir el movimiento](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), todo aparece directamente en su estado final.

Hubo un caso en el que prioricé lo visual sobre una optimización. El dibujo principal de la portada entra con una demora que retrasa el momento en que la página se considera cargada. Acortarla mejoraba esa medición, pero cambiaba el ritmo de entrada que más me gustaba. Lo dejé como estaba.

## Trabajar desde otro lugar

Disfruté mucho trabajar con herramientas que no uso todos los días. Y disfruté todavía más poder ser creativo desde el diseño, en lugar de hacerlo, como casi siempre, desde la arquitectura o la resolución de problemas técnicos.

Normalmente encaro los problemas de forma lógica, estructurada y práctica. En Matinotas trabajé desde un lugar más creativo, pensando en cómo se siente leer el sitio, y fui pragmático con las decisiones que hacían falta para llegar al resultado que buscaba. Eso me dio otra mirada sobre la experiencia de usuario.

De mi forma habitual de trabajar conservé la organización del código: las páginas leen las notas a través de un único punto de acceso y de funciones puras, sin capas que el sitio no necesite, y la validación vive en el build. La diferencia es que esta vez no era el centro del proyecto.

Angular sigue siendo la herramienta que uso a diario, en el trabajo y en casi todos mis proyectos personales. Lo que me llevo de trabajar con Astro y con el diseño al frente es un criterio más amplio para encarar un proyecto cuando lo que más importa es cómo se ve y cómo se lee. Si querés ver cómo quedó este cuaderno, está en [notas.matiasgaleano.dev](https://notas.matiasgaleano.dev).
