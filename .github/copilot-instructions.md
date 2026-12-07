# Project Catalog

- Usa la arquitectura existente de Next.js App Router, TypeScript, Prisma y PostgreSQL. Revisa `ARCHITECTURE.md` y el codigo cercano antes de crear modulos o cambiar rutas.
- Usa pnpm y el lockfile existente; no ejecutes instaladores remotos ni agregues dependencias, fuentes o servicios sin necesidad y sin revisar su procedencia.
- Separa la experiencia publica (`src/app/(public)`) del panel (`src/app/(admin)`): la primera prioriza claridad y conversion; el segundo, rapidez y facilidad de operacion.
- Reutiliza los tokens de `src/app/globals.css` y los componentes existentes cuando sea razonable. No fuerces un rediseño ni una dependencia de animacion.
- Mantén interfaces adaptables y accesibles: HTML semantico, teclado, foco visible, contraste, estados de carga/vacio/error y respeto a movimiento reducido.
- Valida entradas y autoriza cada operacion protegida en el servidor. No confies en el cliente ni en el middleware como unica barrera. No expongas secretos o datos privados.
- No apliques cache compartida a sesiones, permisos o datos privados sin una estrategia explicita de aislamiento e invalidacion. Comprueba las recomendaciones externas frente a la version y contexto del proyecto.
- Las funcionalidades de pedidos, pagos, reservas y multitienda no deben asumirse implementadas. Agregalas solo cuando se soliciten, con pruebas adecuadas.
