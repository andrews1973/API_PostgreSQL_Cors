# API de Productos y Servicios

API REST desarrollada con **Node.js, Express 5 y PostgreSQL (Supabase)** para gestionar
**productos** y **servicios**. Expone un CRUD completo, documentación interactiva con
Swagger/OpenAPI y está preparada para desplegarse en **Render**.

- Todos los endpoints viven bajo el prefijo `/api/v1`.
- Las respuestas son siempre JSON con la forma `{ ok, msg, ...datos }`.
- CORS configurable mediante `CORS_ORIGIN`.
- Conexión a base de datos mediante `DATABASE_URL` (Supabase) o variables `DB_*` (local).

---

## Tabla de contenidos

1. [Qué incluye](#qué-incluye)
2. [Stack tecnológico](#stack-tecnológico)
3. [Requisitos previos](#requisitos-previos)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Puesta en marcha](#puesta-en-marcha)
   - [1. Clonar e instalar](#1-clonar-e-instalar)
   - [2. Configurar variables de entorno](#2-configurar-variables-de-entorno)
   - [3. Crear las tablas en la base de datos](#3-crear-las-tablas-en-la-base-de-datos)
   - [4. Comprobar la conexión](#4-comprobar-la-conexión)
   - [5. Arrancar el servidor](#5-arrancar-el-servidor)
6. [Scripts de npm](#scripts-de-npm)
7. [Endpoints de la API](#endpoints-de-la-api)
   - [Formato de respuesta](#formato-de-respuesta)
   - [Productos](#productos)
   - [Servicios](#servicios)
   - [Ejemplos con curl](#ejemplos-con-curl)
8. [Documentación Swagger](#documentación-swagger)
9. [Colección de Postman](#colección-de-postman)
10. [Despliegue en Render](#despliegue-en-render)
11. [Solución de problemas](#solución-de-problemas)
12. [Versionado](#versionado)

---

## Qué incluye

- CRUD completo de **productos** (`GET`, `POST`, `PUT`, `DELETE`).
- CRUD completo de **servicios** (`GET`, `POST`, `PUT`, `DELETE`).
- Validaciones básicas:
  - `nombre` obligatorio al crear (`400` si falta).
  - No se permiten nombres duplicados (`409` si ya existe).
  - Descripción opcional: si se omite se guarda `"Sin descripción"`.
  - En las actualizaciones, los campos omitidos conservan su valor.
- Documentación interactiva en `/api-docs/` generada desde `docs/openapi.yaml`.
- Middleware de seguridad con `helmet` y configuración de `cors`.
- Script de diagnóstico de base de datos (`npm run db:check`).
- Script SQL idempotente para crear las tablas (`supabase/schema.sql`).

---

## Stack tecnológico

| Componente | Versión / paquete |
| --- | --- |
| Runtime | Node.js **>= 22** |
| Framework HTTP | Express `^5.3.0` |
| Base de datos | PostgreSQL (Supabase o local) |
| Cliente PostgreSQL | `pg` `^8.23.1` |
| Documentación | `swagger-ui-express` + `js-yaml` (OpenAPI 3.0.3) |
| Seguridad / CORS | `helmet`, `cors` |
| Configuración | `dotenv` |
| Desarrollo | `nodemon` |

El proyecto usa **ES Modules** (`"type": "module"` en `package.json`).

---

## Requisitos previos

- **Node.js 22 o superior** y `npm`.
- Una base de datos PostgreSQL, en cualquiera de estas dos modalidades:
  - **Supabase** (recomendado para producción): cadena del **Session pooler** (IPv4),
    con formato `postgresql://...?...sslmode=require`.
  - **PostgreSQL local**: host, puerto, usuario, contraseña y base de datos.

Comprueba tu versión de Node:

```bash
node -v
npm -v
```

---

## Estructura del proyecto

```
API_PostgreSQL_Cors/
├── docs/
│   ├── openapi.yaml           # Contrato OpenAPI 3.0.3 de la API
│   └── VERSIONING.md          # Política de versionado (SemVer)
├── postman/
│   └── API-Progress.postman_collection.json
├── scripts/
│   └── check-db.js            # Diagnóstico de conexión y tablas
├── src/
│   ├── app.js                 # Arranque, middlewares, rutas y Swagger
│   ├── bbdd/
│   │   └── consultas.js       # Consultas SQL parametrizadas
│   ├── config/
│   │   └── pg-connect.js      # Pool de conexiones a PostgreSQL
│   ├── controller/
│   │   ├── productoController.js
│   │   └── sevicioController.js
│   ├── models/
│   │   ├── ProductoModel.js
│   │   └── ServicioModel.js
│   ├── public/
│   │   └── index.html
│   └── routes/
│       ├── productosRoutes.js
│       └── serviciosRoutes.js
├── supabase/
│   └── schema.sql             # Creación de las tablas productos y servicios
├── .env.example               # Plantilla de variables de entorno
├── package.json
└── README.md
```

Flujo de una petición:

```
Ruta → Controlador (validaciones) → Modelo (query SQL) → PostgreSQL
     ← Modelo (rows) ← Controlador (JSON + status) ←
```

---

## Puesta en marcha

### 1. Clonar e instalar

```bash
git clone <URL_DEL_REPOSITORIO>
cd API_PostgreSQL_Cors
npm install
```

### 2. Configurar variables de entorno

Copia la plantilla y rellena los valores reales:

```bash
cp .env.example .env
```
<<<<<<< HEAD

En Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

Contenido de `.env`:

```dotenv
# Puerto HTTP del servidor
PORT=3000

# Origen permitido por CORS (frontend)
CORS_ORIGIN=http://localhost:5173

# Opción A (recomendada): cadena de conexión PostgreSQL / Supabase
DATABASE_URL=postgresql://USUARIO:PASSWORD@HOST:PUERTO/postgres?sslmode=require

# Opción B: conexión local (solo se usa si DATABASE_URL está vacía o no es válida)
DB_USER=
DB_HOST=
DB_DATABASE=
DB_PASSWORD=
DB_PORT=5432
```

**Prioridad de conexión:** si `DATABASE_URL` empieza por `postgresql://` o `postgres://`,
se usa esa cadena con SSL. En caso contrario, se usan las variables `DB_*`.

> Nunca subas el archivo `.env` al repositorio: ya está excluido en `.gitignore`.

### 3. Crear las tablas en la base de datos

**Con Supabase:**

1. Abre tu proyecto en [Supabase](https://supabase.com).
2. Ve a **SQL Editor**.
3. Pega el contenido de `supabase/schema.sql` y pulsa **Run**.

**Con PostgreSQL local:**

```bash
psql -U <usuario> -d <base_de_datos> -f supabase/schema.sql
```

El script es idempotente: crea las tablas `productos` y `servicios` solo si no existen
y no borra datos.

### 4. Comprobar la conexión

```bash
npm run db:check
```

Este comando (solo lectura) muestra la base de datos, el usuario, la versión de
PostgreSQL y el número de filas de cada tabla. Si falta alguna tabla o la conexión
falla, indica cómo solucionarlo.

### 5. Arrancar el servidor

**Modo desarrollo** (reinicio automático con `nodemon`):

=======
Incluye `PORT`, `CORS_ORIGIN` (lista de orígenes separados por coma), `DATABASE_URL` (Supabase) y las variables `DB_*` para la conexión local.
3 ejecuta en la terminal
>>>>>>> a01f9ab (añadido nuevos metodos cors)
```bash
npm run dev
```

**Modo producción:**

```bash
npm start
```

Si todo va bien verás:

```
Servidor escuchando en http://localhost:3000
```

Abre la documentación interactiva en:

```
http://localhost:3000/api-docs/
```

---

## Scripts de npm

| Script | Comando | Descripción |
| --- | --- | --- |
| `npm run dev` | `nodemon node src/app.js` | Servidor en desarrollo con recarga automática |
| `npm start` | `node src/app.js` | Servidor en modo producción |
| `npm run db:check` | `node scripts/check-db.js` | Verifica conexión y esquema de la base de datos |
| `npm test` | — | No hay tests implementados todavía |

---

## Endpoints de la API

Base URL local: `http://localhost:3000`

| Método | Ruta | Descripción | Códigos |
| --- | --- | --- | --- |
| `GET` | `/api/v1/productos` | Lista todos los productos | `200`, `500` |
| `GET` | `/api/v1/productos/:id` | Producto por ID | `200`, `404`, `500` |
| `POST` | `/api/v1/productos` | Crea un producto | `201`, `400`, `409`, `500` |
| `PUT` | `/api/v1/productos/:id` | Actualiza un producto | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/v1/productos/:id` | Elimina un producto | `200`, `404`, `500` |
| `GET` | `/api/v1/servicios` | Lista todos los servicios | `200`, `500` |
| `GET` | `/api/v1/servicios/:id` | Servicio por ID | `200`, `404`, `500` |
| `POST` | `/api/v1/servicios` | Crea un servicio | `201`, `400`, `409`, `500` |
| `PUT` | `/api/v1/servicios/:id` | Actualiza un servicio | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/v1/servicios/:id` | Elimina un servicio | `200`, `404`, `500` |

### Formato de respuesta

**Éxito:**

```json
{
  "ok": true,
  "msg": "Producto encontrado correctamente.",
  "producto": [
    { "id": 1, "nombre": "Producto 1", "descripcion": "Esto es el producto 1" }
  ]
}
```

**Error:**

```json
{
  "ok": false,
  "msg": "No se ha encontrado ningún producto con ese ID."
}
```

> Nota: los endpoints `GET /:id`, `PUT /:id` y `DELETE /:id` devuelven el registro
> dentro de un **array**, mientras que `POST` devuelve un **objeto** en `producto` /
> `servicio`.

### Productos

**Listar**

```http
GET /api/v1/productos
```

**Obtener por ID**

```http
GET /api/v1/productos/1
```

**Crear**

```http
POST /api/v1/productos
Content-Type: application/json

{
  "nombre": "Producto 1",
  "descripcion": "Esto es el producto 1"
}
```

- `nombre` es obligatorio.
- `descripcion` es opcional.
- Respuesta `201` con el producto creado.
- `400` si falta `nombre`; `409` si el nombre ya existe.

**Actualizar (parcial)**

```http
PUT /api/v1/productos/1
Content-Type: application/json

{
  "descripcion": "Nueva descripción"
}
```

- Debes enviar al menos `nombre` o `descripcion`.
- Los campos omitidos conservan su valor.
- `400` si no envías ningún campo; `404` si el ID no existe.

**Eliminar**

```http
DELETE /api/v1/productos/1
```

Devuelve el producto eliminado en `productoEliminado` o `404` si no existe.

### Servicios

Los endpoints son idénticos, sustituyendo `productos` por `servicios` y los nombres de
las propiedades de respuesta (`servicio`, `servicioActualizado`, `servicioEliminado`):

```http
GET    /api/v1/servicios
GET    /api/v1/servicios/1
POST   /api/v1/servicios
PUT    /api/v1/servicios/1
DELETE /api/v1/servicios/1
```

### Ejemplos con curl

```bash
# Listar productos
curl http://localhost:3000/api/v1/productos

# Crear un producto
curl -X POST http://localhost:3000/api/v1/productos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Producto 1","descripcion":"Esto es el producto 1"}'

# Obtener un producto por ID
curl http://localhost:3000/api/v1/productos/1

# Actualizar solo la descripción
curl -X PUT http://localhost:3000/api/v1/productos/1 \
  -H "Content-Type: application/json" \
  -d '{"descripcion":"Nueva descripción"}'

# Eliminar un producto
curl -X DELETE http://localhost:3000/api/v1/productos/1
```

En PowerShell, `curl` es un alias de `Invoke-WebRequest`; usa `curl.exe` si necesitas
el comportamiento real de curl.

---

## Documentación Swagger

La API sirve Swagger UI en:

```
http://localhost:3000/api-docs/
```

El contrato se carga desde `docs/openapi.yaml` (OpenAPI 3.0.3, versión de contrato
`0.1.0`). Desde la interfaz puedes probar todos los endpoints directamente.

El endpoint `/api-docs/` también se usa como **health check** en Render.

---

## Colección de Postman

En `postman/API-Progress.postman_collection.json` hay una colección con peticiones de
ejemplo. Para usarla:

1. Abre Postman.
2. **Import** → selecciona el archivo JSON.
3. Ajusta la variable de URL base a `http://localhost:3000` si es necesario.

---

## Despliegue en Render

La aplicación ya está preparada para Render: escucha en `process.env.PORT` (con `3000`
como alternativa en local), conecta con Supabase mediante `DATABASE_URL` y configura
CORS con `CORS_ORIGIN`.

### 1. Requisitos previos

- Repositorio del proyecto en GitHub.
- Proyecto de Supabase con las tablas `productos` y `servicios` creadas a partir de
  `supabase/schema.sql`.
- Cadena de conexión del **Session pooler** de Supabase (IPv4).

### 2. Crear el servicio en Render

1. Render Dashboard → **New** → **Web Service**.
2. Conecta el repositorio del proyecto.
3. Configura:

   | Campo | Valor |
   | --- | --- |
   | Runtime | Node |
   | Build Command | `npm ci` |
   | Start Command | `npm start` |
   | Health Check Path | `/api-docs/` |

4. No definas `PORT`: Render la inyecta automáticamente y la aplicación ya la utiliza.

### 3. Variables de entorno en Render

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | URI del Session pooler de Supabase (incluye `?sslmode=require`) |
| `CORS_ORIGIN` | Lista de orígenes separados por coma, p. ej. `http://localhost:5173,https://mi-frontend.onrender.com` |
| `NODE_ENV` | `production` (opcional) |

No subas credenciales al repositorio: `.env` está excluido en `.gitignore` y
`.env.example` solo contiene valores de ejemplo.

### 4. Verificación tras el despliegue

- En los logs debe aparecer `Servidor escuchando...`.
- `GET https://<servicio>.onrender.com/api/v1/productos` debe responder `200`.
- La documentación debe cargar en `https://<servicio>.onrender.com/api-docs/`.
- Desde el frontend desplegado, las peticiones no deben mostrar errores de CORS.

---

<<<<<<< HEAD
## Solución de problemas
=======
- `getaddrinfo ENOTFOUND db.<ref>.supabase.co`: estás usando la conexión directa (solo IPv6).
  Usa la URI del **Session pooler**.
- `relation "productos" does not exist`: ejecuta `supabase/schema.sql` en el SQL Editor de
  Supabase.
- CORS bloqueado: el origen debe coincidir exactamente con uno de los de `CORS_ORIGIN`
  (esquema, dominio y sin barra final; `localhost` y `127.0.0.1` son distintos).
- En el plan gratuito, el servicio se suspende por inactividad y la primera petición puede
  tardar unos segundos.
>>>>>>> a01f9ab (añadido nuevos metodos cors)

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `getaddrinfo ENOTFOUND db.<ref>.supabase.co` | Conexión directa de Supabase (solo IPv6) | Usa la URI del **Session pooler** (IPv4) |
| `relation "productos" does not exist` | Faltan las tablas | Ejecuta `supabase/schema.sql` en el SQL Editor de Supabase |
| CORS bloqueado desde el frontend | `CORS_ORIGIN` no coincide | Debe ser el origen exacto (esquema + dominio, sin barra final) |
| `DATABASE_URL no es una cadena PostgreSQL` | Se pegó una URL `https://` en lugar de `postgresql://` | Copia la *Connection string → URI* del Session pooler |
| El servidor no arranca por el puerto | Puerto ocupado | Cambia `PORT` en `.env` |
| Primera petición lenta en Render (plan gratuito) | El servicio se suspende por inactividad | Es normal; la primera petición tarda unos segundos |
| `npm run db:check` falla | Credenciales, host o tablas incorrectas | Revisa `.env` y ejecuta `supabase/schema.sql` |

---

## Versionado

El proyecto sigue **Semantic Versioning 2.0.0**. Los detalles están en
[`docs/VERSIONING.md`](docs/VERSIONING.md).

| Dónde | Campo | Qué versiona | Valor actual |
| --- | --- | --- | --- |
| `docs/openapi.yaml` | `info.version` | Contrato de la API | `0.1.0` |
| `docs/openapi.yaml` | `openapi` | Versión de la especificación OpenAPI | `3.0.3` |
| `package.json` | `version` | Versión del paquete npm | `1.0.0` |

Mientras el MAJOR sea `0`, la API se considera no estable.
