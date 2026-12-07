# Project Catalog

Plantilla base reusable para aplicaciones de catálogo/e-commerce, construida con Next.js App Router (full-stack integrado).

## Stack Tecnológico

- **Framework**: Next.js 16 (App Router, RSC, Server Actions)
- **Lenguaje**: TypeScript (strict: true)
- **Base de Datos**: PostgreSQL + Prisma ORM
- **Autenticación**: JWT (httpOnly cookies) + bcrypt + Passport
- **Autorización**: comprobación de rol administrador en servidor; Casbin disponible para extender
- **Validación**: Zod
- **UI**: Tailwind CSS + Shadcn/UI
- **Testing**: Jest + React Testing Library
- **Infraestructura**: Docker (multi-stage), docker compose

## Inicio Rápido

### Instalación Simple con Docker (recomendado)

```bash
# Clonar el repositorio
git clone <repo-url>
cd project-catalog

# Levantar todo (PostgreSQL + App + migraciones + seed)
docker compose up -d
```

Eso es suficiente para un entorno local funcional en la primera instalación.

El compose por defecto hace esto automáticamente:

- Levanta PostgreSQL
- Construye la imagen de desarrollo si hace falta
- Ejecuta la inicialización del entorno (`setup`) en cada arranque
- Aplica migraciones Prisma pendientes
- Ejecuta el seed inicial
- Inicia Next.js en modo desarrollo
- Monta el código fuente para reflejar cambios sin rebuild manual

## Flujo Recomendado con Docker

Para desarrollo diario, la idea no es reconstruir todo cada vez.

### 1. Primer arranque del proyecto

```bash
docker compose up -d
```

Esto construye la imagen si no existe, prepara la base de datos, corre migraciones, ejecuta el seed y levanta la app.

### 2. Arranque normal en el día a día

```bash
docker compose up -d
```

Si la imagen ya existe y no cambiaste dependencias ni Dockerfile, este comando
reutiliza la imagen y los contenedores. `setup` vuelve a comprobar dependencias,
aplicar migraciones pendientes y ejecutar el seed idempotente.

### 3. Cuándo usar `--build`

Usa rebuild solo cuando cambie alguna de estas cosas:

- `package.json`, `pnpm-lock.yaml` o `pnpm-workspace.yaml`
- `Dockerfile`
- dependencias del sistema dentro de la imagen

```bash
docker compose up -d --build
```

### 4. Cuándo correr migraciones manualmente

Si cambias `prisma/schema.prisma` y generas una nueva migración en desarrollo:

```bash
docker compose exec app pnpm exec prisma migrate dev
```

Si solo quieres aplicar migraciones ya existentes:

```bash
docker compose exec app pnpm exec prisma migrate deploy
```

### 5. Cuándo correr seed manualmente

Si cambias el contenido de `prisma/seed.ts` o quieres reinsertar datos demo:

```bash
docker compose exec app pnpm run db:seed
```

### 6. Ver logs

Para revisar logs:

```bash
docker compose logs -f app
```

### 7. Detener el entorno

```bash
docker compose down
```

El volumen de PostgreSQL se conserva al detener el entorno. Las dependencias
de desarrollo también usan un volumen compartido, actualizado por `setup` al
reconstruir la imagen. No uses `docker compose down -v` si necesitas conservar
los datos: elimina los volúmenes del proyecto.

Un arranque repetido reutiliza los contenedores y la imagen cuando no hay
cambios; reconstruir puede dejar imágenes o caché antiguas en disco. La RAM de
los contenedores se libera al detenerlos; los volúmenes, imágenes y logs ocupan
disco. Para inspeccionarlos sin eliminar nada:

```bash
docker compose ps -a
docker stats --no-stream
docker system df
```

### Resumen práctico

- `docker compose up -d`: levantar entorno normalmente
- `docker compose up -d --build`: reconstruir imagen cuando cambien dependencias o Dockerfile
- `docker compose exec app pnpm exec prisma migrate dev`: crear/aplicar migraciones nuevas en desarrollo
- `docker compose exec app pnpm run db:seed`: reejecutar seed manualmente
- `docker compose logs -f app`: revisar logs

Si cambias dependencias o el Dockerfile, reconstruye:

```bash
docker compose up -d --build
```

### Desarrollo Local (sin Docker para la app)

Usa Node.js 24 LTS y pnpm 12.23.0. Si tienes Corepack, activa la versión
de pnpm indicada en `package.json` con `corepack enable`.
Las sustituciones de dependencias transitivas en `pnpm-workspace.yaml` mitigan
avisos de seguridad; algunas cambian versiones mayores, por lo que deben
revisarse y probarse al actualizar Prisma, Casbin o Jest. El paquete privado
`docker/prisma-cli` permite usar esas mismas versiones en las migraciones de
la imagen de producción.

```bash
# Instalar dependencias
pnpm install --frozen-lockfile

# Levantar solo PostgreSQL con Docker
docker compose up db -d

# Copiar variables de entorno
cp .env.example .env

# Generar cliente Prisma y ejecutar migraciones
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm run db:seed

# Iniciar servidor de desarrollo
pnpm run dev
```

La app estará en [http://localhost:3000](http://localhost:3000).

### Credenciales de Seed

| Email | Password | Rol |
|-------|----------|-----|
| admin@project-catalog.com | Admin123! | admin |
| user@project-catalog.com | User123! | user |

## Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `pnpm run dev` | Servidor de desarrollo |
| `pnpm run build` | Build de producción |
| `pnpm run start` | Iniciar en producción |
| `pnpm run lint` | Linter ESLint |
| `pnpm test` | Ejecutar tests |
| `pnpm run test:coverage` | Tests con cobertura |
| `pnpm run test:integration` | Flujos HTTP con PostgreSQL de pruebas y build de producción |
| `pnpm run db:generate` | Generar cliente Prisma |
| `pnpm run db:migrate` | Ejecutar migraciones |
| `pnpm run db:seed` | Seed de datos iniciales |
| `pnpm run admin:bootstrap` | Crear el primer administrador desde una terminal interactiva |
| `pnpm run db:studio` | Prisma Studio (GUI) |
| `pnpm run docker:up` | Levantar Docker en modo desarrollo |
| `pnpm run docker:rebuild` | Reconstruir imagen y levantar Docker |
| `pnpm run docker:logs` | Ver logs de la app |
| `pnpm run docker:migrate` | Ejecutar `prisma migrate dev` dentro del contenedor |
| `pnpm run docker:migrate:deploy` | Aplicar migraciones existentes dentro del contenedor |
| `pnpm run docker:seed` | Ejecutar seed dentro del contenedor |
| `pnpm run docker:dev` | Alias de `docker:up` |
| `pnpm run docker:prod` | Levantar Docker en modo producción |
| `pnpm run docker:down` | Detener Docker |

## Pruebas y automatización

El workflow de GitHub ejecuta instalación reproducible, lint, TypeScript,
pruebas, auditoría, build, migraciones y pruebas de integración con PostgreSQL.
También comprueba un arranque Docker Compose desde una copia limpia. Para que
estas comprobaciones sean obligatorias antes de integrar cambios, configura la
protección de la rama en GitHub después de que el workflow se ejecute.

La cobertura global incluye todo `src/`. Los mínimos actuales son 40% para
sentencias, funciones y líneas, y 32% para ramas: son una **línea base
provisional**, no una garantía de seguridad ni el objetivo final. Sustituyen el
umbral anterior de 80%, que no se cumplía. Aumenta estos mínimos gradualmente
con pruebas de comportamiento, especialmente de autorización, errores y CRUD.
Las pruebas HTTP de integración se ejecutan por separado y no aportan al
porcentaje de cobertura unitaria.

Para ejecutar integración localmente, prepara una base PostgreSQL **aislada**
llamada `project_catalog_test`, sin datos importantes, y configura su URL:

```bash
export TEST_DATABASE_URL='postgresql://test:test@localhost:5432/project_catalog_test?schema=public'
DATABASE_URL="$TEST_DATABASE_URL" pnpm exec prisma migrate deploy
pnpm run build
pnpm run test:integration
```

La suite crea y elimina sus propios registros y arranca temporalmente un
servidor local. Nunca uses una base de desarrollo compartida o de producción.

## Estructura de Carpetas

```
project-catalog/
├── config/casbin/          # Modelo y políticas RBAC
├── docker/                 # SQL de inicialización
├── prisma/                 # Schema, migraciones, seed
├── public/                 # Assets estáticos
├── src/
│   ├── _components/        # Componentes globales compartidos
│   │   ├── layout/         # Header, Footer
│   │   └── ui/             # Button, Modal (Shadcn-ready)
│   ├── _hooks/             # Hooks globales (useAuth)
│   ├── _lib/               # Lógica de negocio
│   │   ├── auth/           # JWT, Passport, Casbin, Session
│   │   ├── db/             # Cliente Prisma
│   │   ├── security/       # Rate limiting
│   │   └── utils/          # Validadores Zod, manejo errores
│   ├── app/
│   │   ├── (public)/       # Rutas públicas (home, login)
│   │   ├── (admin)/        # Rutas admin protegidas
│   │   │   └── admin/
│   │   │       ├── dashboard/
│   │   │       ├── users/  # CRUD usuarios (colocation)
│   │   │       └── products/ # Placeholder futuro
│   │   └── api/            # API REST modular
│   │       ├── auth/       # login, logout, register, me
│   │       ├── users/      # CRUD usuarios
│   │       └── roles/      # Listado roles
│   └── middleware.ts       # Guards globales de autenticación
├── tests/                  # Tests unitarios, componentes, integración
├── Dockerfile              # Multi-stage build
├── docker-compose.yml      # Desarrollo (default)
├── docker-compose.prod.yml # Producción
└── docker-compose.dev.yml  # Compatibilidad legacy
```

## Seguridad

- **Passwords**: Hash con bcrypt (12 rounds)
- **JWT**: Tokens de corta expiración en cookies httpOnly/Secure/SameSite
- **Sesiones**: al cambiar una contraseña se invalidan todas las sesiones de ese usuario.
- **Autorización**: las API administrativas y el panel comprueban la sesión activa y el rol actual en la base de datos. Casbin dispone de políticas configurables, pero todavía no se usa para autorizar las rutas.
- **Validación**: Zod en todos los inputs (anti-injection)
- **Rate Limiting**: login y registro usan contadores compartidos en PostgreSQL. Por defecto todos los clientes comparten el mismo límite; solo habilita IP individual detrás de un proxy confiable.
- **CSRF**: las solicitudes que modifican `/api/` requieren una cabecera `Origin` que coincida con el origen de la aplicación.
- **Headers**: X-Content-Type-Options, X-Frame-Options, HSTS, etc.
- **Middleware**: redirige solicitudes sin cookie; la firma y la sesión se comprueban en el servidor, no en el middleware.
- **Catálogo público**: `/catalogo` muestra únicamente productos activos; es de solo lectura y muestra precios en MXN.

Esta plantilla aún no está lista para exposición pública. Antes del despliegue,
configura un proxy HTTPS, secretos y una base de datos privada, elimina las
cuentas de demostración y revisa las vulnerabilidades pendientes de dependencias.
El límite de intentos no sustituye un WAF ni protege por sí solo contra ataques
distribuidos o bloqueos deliberados.

## Deploy a Producción

### Vercel

El despliegue en Vercel no se ha validado con esta configuración de seguridad.
Antes de usarlo, hay que adaptar y verificar el origen HTTPS, la conexión privada
a PostgreSQL, las migraciones y la identificación confiable de IP del cliente.

### Docker Producción

La configuración de producción escucha únicamente en `127.0.0.1:3000` y no
publica PostgreSQL. Necesita un proxy HTTPS en el mismo host, certificado TLS,
secretos únicos y una base de datos de producción sin usuarios demo. El proyecto
Compose y el volumen de producción son distintos de los de desarrollo; los
datos existentes no se migran automáticamente.

Crea un archivo privado de variables, por ejemplo `.env.production`, fuera del
control de versiones, con `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`,
`DATABASE_URL`, `JWT_SECRET` y `APP_ORIGIN`. `DATABASE_URL` debe apuntar al
host `db:5432` y usar las mismas credenciales de PostgreSQL, codificando los
caracteres especiales de la URL. `JWT_SECRET` debe ser aleatorio y tener al
menos 32 bytes; `APP_ORIGIN` debe ser el origen HTTPS exacto, por ejemplo
`https://tienda.ejemplo.com`, sin ruta ni barra final. No reutilices `.env` de
desarrollo ni ejecutes `pnpm run db:seed` en producción.

Una base de datos nueva solo recibe el esquema. Tras iniciar la aplicación y
aplicar las migraciones, crea el primer administrador desde una terminal:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml \
  --profile bootstrap run --rm --build bootstrap
```

El comando solicita la contraseña sin mostrarla y crea los roles `admin` y
`user`. Rechaza la ejecución si ya existe un administrador, aunque esté
desactivado; no sirve para recuperar cuentas. No pongas la contraseña en
argumentos, variables de entorno ni entradas redirigidas. El servicio temporal
requiere acceso de lectura a los archivos locales de la plantilla y conexión
privada a la base de datos. El comando local `pnpm run admin:bootstrap` utiliza
`DATABASE_URL` y también exige una terminal interactiva.

El proxy debe **sobrescribir**, no añadir ni reenviar sin verificar, la cabecera
`X-Real-IP` con la IP del cliente. Tras comprobar esa configuración, establece
`TRUST_PROXY_IP=true` en el archivo privado. Si se habilita sin una IP válida,
login y registro fallan de forma segura; sin ella todos los clientes comparten
un límite, apropiado solo para pruebas locales. Si el proxy está detrás de otro
balanceador, configura primero la cadena de proxies confiables; no confíes en
cabeceras que el cliente pueda controlar. Limita la exposición de la red local y
aplica controles adicionales en el proxy/WAF.

Las peticiones `POST`, `PUT`, `PATCH` y `DELETE` a `/api/` deben incluir
`Origin` igual a `APP_ORIGIN` en producción (o al origen local en desarrollo).
Los clientes no basados en navegador también deben proporcionarlo.

```bash
# Build y levantar
docker compose --env-file .env.production -f docker-compose.prod.yml up --build -d

# Ver logs
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f app
```

## Extender la Plantilla

Esta plantilla está diseñada para ser fork-eada. Para agregar un nuevo módulo (ej: productos):

1. Crear modelo en `prisma/schema.prisma`
2. Agregar rutas API en `src/app/api/products/`
3. Agregar páginas en `src/app/(admin)/admin/products/`
4. Agregar políticas Casbin en `config/casbin/policy.csv`
5. Agregar validadores Zod en `src/_lib/utils/validators.ts`
6. Agregar tests en `tests/`

## Licencia

MIT
