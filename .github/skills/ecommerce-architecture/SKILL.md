---
name: ecommerce-architecture
description: Design, implement, or review backend architecture and business workflows for this Next.js ecommerce template, including catalog, inventory, orders, payments, authorization, and data integrity.
---

# Arquitectura de ecommerce

## Contexto y proceso

1. Revisa `ARCHITECTURE.md`, el esquema Prisma, las rutas y pruebas relacionadas antes de proponer cambios. El proyecto usa App Router, PostgreSQL, Prisma y validacion Zod; sigue la colocacion por funcionalidad existente.
2. Identifica actores, permisos, datos, estados, invariantes y operaciones involucradas. Distingue lo que ya existe de lo que se solicita implementar; no conviertas la plantilla en SaaS multitienda ni inventes funcionalidades.
3. Prefiere cambios pequeños y modulos cohesionados. Extrae logica de dominio compartida cuando exista una necesidad real, sin imponer carpetas ni capas nuevas para cada tarea.

## Limites de confianza

- Valida entradas externas en el servidor y verifica sesion y autorizacion actual para cada ruta, accion y consulta protegida. Los controles de UI y el middleware no son autorizacion.
- Limita los datos seleccionados y enviados al cliente; evita registrar o exponer secretos, credenciales o informacion personal. Maneja errores sin revelar detalles internos.
- Al implementar pedidos, calcula importes, descuentos, impuestos y disponibilidad a partir de datos confiables del servidor; no aceptes totales o precios del cliente como fuente de verdad. Define moneda, redondeo y representacion monetaria explicitos.

## Consistencia y operaciones externas

- Para inventario, define las reglas de reserva, expiracion, liberacion y confirmacion segun el flujo requerido. Usa actualizaciones condicionales atomicas o bloqueo apropiado dentro de transacciones y restricciones de base de datos para impedir sobreventa; una transaccion por si sola no garantiza esto.
- Para pedidos, pagos y webhooks, diseña idempotencia, estados validos, reintentos y recuperacion ante fallos. Verifica las firmas de webhooks sobre el cuerpo original segun el proveedor y rechaza mensajes invalidos.
- No supongas que una transaccion de base de datos incluye al proveedor externo. Define reconciliacion y consistencia ante respuestas duplicadas, tardias o fallidas, sin mantener bloqueos de BD durante llamadas de red.
- No caches datos privados, sesiones o permisos entre usuarios sin aislamiento e invalidacion demostrables. Cambia la estrategia de cache del catalogo solo si hace falta y verifica la API de la version de Next.js instalada.

## Verificacion

- Añade pruebas enfocadas en autorizacion, validacion, integridad y estados de error del cambio. Para stock y pagos, incluye concurrencia y eventos duplicados o fuera de orden cuando apliquen, usando una base de pruebas aislada.
- Ejecuta las comprobaciones pertinentes del proyecto con pnpm. Documenta supuestos, riesgos y funcionalidades aun no implementadas; ninguna skill garantiza seguridad o sustituye una revision.
