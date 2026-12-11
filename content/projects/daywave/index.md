---
title: Daywave
slug: daywave
excerpt: "Una canción por día, la misma para todos, con una nota breve para escucharla de otra manera. El estreno editorial es el 1 de enero de 2027."
productType: Descubrimiento musical diario
primarySignal: Una canción compartida por día
proof: "El sitio ya está en línea con la vista previa del lanzamiento. Cuando arranque el 1/1/2027 va a mostrar la canción del día, un archivo cronológico y la reproducción con el reproductor oficial de Spotify, que solo se carga cuando el visitante lo pide."
role: "Diseñé y desarrollé el frontend público, el contrato con la API y el estado de espera previo al estreno."
architecture: "Angular standalone con TypeScript estricto y Tailwind, publicado como Worker de Cloudflare con recursos estáticos. La API serverless vive en AWS con Lambda, DynamoDB y CDK. La API decide la edición de cada día, no el navegador."
date: 2026-11-08
coverImage: /assets/daywave.webp
stack:
  - Angular
  - TypeScript
  - Tailwind CSS
  - Cloudflare Workers
  - AWS CDK
links:
  - label: Ver Daywave
    url: https://daywave.matiasgaleano.dev
    icon: play
    primary: true
  - label: Repositorio del sitio
    url: https://github.com/matigaleanodev/daywave
    icon: code
    primary: false
  - label: Repositorio de la API
    url: https://github.com/matigaleanodev/daywave-api
    icon: code
    primary: false
featured: false
order: 1
---
