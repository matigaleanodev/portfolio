---
title: Arturia
slug: arturia
excerpt: "Un asistente personal de código abierto y autoalojado: iniciás sesión, elegís el ámbito Personal o Laboral y conversás con respuestas que llegan mientras se escriben."
productType: Asistente personal autoalojado
primarySignal: Chat con ámbitos y respuestas en streaming
proof: "El cliente web guarda un historial por ámbito, muestra las respuestas a medida que llegan, las retoma si se corta la conexión y permite detenerlas. Tiene temas claro y oscuro y un modo de prueba con datos sintéticos que funciona sin backend."
role: "Diseñé y desarrollé el cliente web y la API serverless, con la autenticación, el contrato entre ambos y la infraestructura en AWS."
architecture: "El cliente Angular solo habla con la API y con la interfaz alojada de Amazon Cognito, con código de autorización y PKCE. La API usa Lambda, API Gateway, DynamoDB y SQS FIFO, y entrega las respuestas por Server-Sent Events. AWS CDK define el hosting, la API y el pool de usuarios."
date: 2026-11-25
coverImage: /assets/arturia.webp
stack:
  - Angular
  - TypeScript
  - Tailwind CSS
  - AWS CDK
  - AWS Lambda
  - Amazon Cognito
links:
  - label: Repositorio del cliente
    url: https://github.com/matigaleanodev/arturia
    icon: code
    primary: true
  - label: Repositorio de la API
    url: https://github.com/matigaleanodev/arturia-api
    icon: code
    primary: false
featured: false
order: 6
---
