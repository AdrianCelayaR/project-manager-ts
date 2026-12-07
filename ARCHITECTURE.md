# Arquitectura - Project Catalog

## Visión General

Project Catalog sigue una arquitectura **feature-based con colocation**, aprovechando Next.js App Router para full-stack integrado.

El catálogo público en `/catalogo` consulta únicamente productos activos y es
de solo lectura. El primer administrador se aprovisiona mediante un comando
interactivo, separado de los seeds de demostración y de las rutas HTTP.

```
┌──────────────────────────────────────────────────┐
│                    Cliente                        │
│  ┌────────────┐  ┌──────────┐  ┌──────────────┐ │
│  │ Public      │  │ Login    │  │ Admin Panel  │ │
│  │ (Home)      │  │ Page     │  │ (Dashboard,  │ │
│  │             │  │          │  │  Users CRUD) │ │
│  └─────┬──────┘  └────┬─────┘  └──────┬───────┘ │
└────────┼───────────────┼───────────────┼─────────┘
         │               │               │
    ┌────▼───────────────▼───────────────▼────┐
    │           Middleware                    │
    │  • Redirección si falta cookie          │
    │  • No decide permisos                   │
    └────────────────┬────────────────────────┘
                     │
    ┌────────────────▼────────────────────────┐
    │            API Routes                    │
    │  /api/auth/*  │  /api/users/*  │ /api/roles │
    │  • login      │  • CRUD        │ • list     │
    │  • logout     │  • Zod valid.  │            │
    │  • register   │  • RBAC check  │            │
    │  • me         │                │            │
    └────────────────┬────────────────────────┘
                     │
    ┌────────────────▼────────────────────────┐
    │           Business Logic (_lib)          │
    │  ┌──────┐ ┌───────┐ ┌────────┐ ┌─────┐ │
    │  │ auth │ │  db   │ │security│ │utils│ │
    │  │      │ │       │ │        │ │     │ │
    │  │JWT   │ │Prisma │ │Rate    │ │Zod  │ │
    │  │Casbin│ │Client │ │Limit   │ │Error│ │
    │  │Passwd│ │       │ │        │ │     │ │
    │  │Sessn │ │       │ │        │ │     │ │
    │  └──────┘ └───┬───┘ └────────┘ └─────┘ │
    └───────────────┼─────────────────────────┘
                    │
    ┌───────────────▼─────────────────────────┐
    │         PostgreSQL (Docker)              │
    │  ┌───────┐ ┌───────┐ ┌────────┐        │
    │  │ users │ │ roles │ │sessions│        │
    │  └───────┘ └───────┘ └────────┘        │
    └─────────────────────────────────────────┘
```

## Flujo de Autenticación

```
1. POST /api/auth/login
   ├── Zod valida email/password
   ├── Passport verifica credenciales (bcrypt)
   ├── JWT genera token (exp: 15m)
   ├── Session se guarda en BD
   └── Cookie httpOnly se establece

2. Solicitud a ruta protegida
   ├── Middleware comprueba si existe la cookie
   ├── El servidor verifica firma y expiración del JWT
   ├── Consulta la sesión, usuario activo y rol actual en BD
   └── Panel y API administrativas exigen rol admin

3. POST /api/auth/logout
   ├── Invalida session en BD
   └── Elimina cookie
```

## Modelo de Autorización (Casbin RBAC)

Las políticas siguientes están disponibles como punto de partida, pero las
rutas actuales no las aplican: la autorización exige el rol `admin` mediante
una comprobación explícita en el servidor. Login y registro usan límites
compartidos en PostgreSQL; el proxy debe proporcionar una IP confiable y un WAF
debe complementar esta protección frente a ataques distribuidos.

```
Roles:
  admin ──inherits──> user

Políticas:
  admin → /api/users (CRUD), /api/roles (GET), /admin/* (GET)
  user  → /api/auth/me (GET), /api/auth/logout (POST)
```

## Convenciones de Código

- **`_components/`**: Prefijo `_` = carpeta privada (no genera ruta)
- **`_hooks/`**: Hooks colocados junto al módulo que los usa
- **`_lib/`**: Lógica de negocio compartida
- **`(grupo)/`**: Route groups para aislamiento de layouts
- **Validadores**: Definidos centralmente en `_lib/utils/validators.ts`
- **Errors**: Manejado centralmente via `handleApiError()`

## Módulos Futuros (Placeholders)

| Módulo | Estado | Ubicación |
|--------|--------|-----------|
| Users | ✅ Implementado | `app/(admin)/admin/users/` |
| Products | 🔲 Placeholder | `app/(admin)/admin/products/` |
| Orders | 🔲 Planificado | `app/(admin)/admin/orders/` |
| Inventory | 🔲 Planificado | `app/(admin)/admin/inventory/` |
| Payments | 🔲 Planificado | `app/(admin)/admin/payments/` |
