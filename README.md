# API de Productos y Servicios

API REST desarrollada con **Node.js, Express 5 y PostgreSQL (Supabase)** para gestionar
**productos**, **servicios** y **usuarios**. Expone un CRUD completo, autenticación con
JWT y roles, subida de imágenes a **Cloudinary**, documentación interactiva con
Swagger/OpenAPI y está preparada para desplegarse en **Render**.

- Todos los endpoints viven bajo el prefijo `/api/v1`.
- Las respuestas son siempre JSON con la forma `{ ok, msg, ...datos }`.
- Autenticación con JWT en cabecera `Authorization: Bearer` o en la cookie httpOnly `token`.
- Roles: `user` (lectura) y `admin` (lectura y escritura).
- Imágenes opcionales en productos y servicios, almacenadas en Cloudinary.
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
7. [Autenticación y roles](#autenticación-y-roles)
8. [Endpoints de la API](#endpoints-de-la-api)
   - [Formato de respuesta](#formato-de-respuesta)
   - [Sistema](#sistema)
   - [Autenticación](#autenticación)
   - [Usuarios](#usuarios)
   - [Productos](#productos)
   - [Servicios](#servicios)
   - [Imágenes con Cloudinary](#imágenes-con-cloudinary)
   - [Ejemplos con curl](#ejemplos-con-curl)
9. [Documentación Swagger](#documentación-swagger)
10. [Guía de estudio](#guía-de-estudio)
11. [Colección de Postman](#colección-de-postman)
12. [Despliegue en Render](#despliegue-en-render)
13. [Solución de problemas](#solución-de-problemas)
14. [Versionado](#versionado)

---

## Qué incluye

- CRUD completo de **productos** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- CRUD completo de **servicios** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- **Autenticación y usuarios**: registro, login, perfil, renovación de token y CRUD de usuarios.
- **Roles**: `user` solo lectura; `admin` lectura y escritura.
- **Subida de imágenes** opcional a Cloudinary en productos y servicios (máx. 5 MB).
- Endpoint público de salud `GET /health` y respuestas `404` en JSON.
- Validaciones básicas:
  - `nombre` obligatorio al crear (`400` si falta) y limitado a 150 caracteres.
  - No se permiten nombres duplicados (`409` si ya existe).
  - Descripción opcional al crear: si se omite se guarda `"Sin descripción"`.
  - `PUT` reemplaza el recurso completo (`nombre` y `descripcion` obligatorios).
  - `PATCH` actualiza parcialmente: los campos omitidos conservan su valor.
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
| Autenticación | `jsonwebtoken`, `bcryptjs`, `cookie-parser` |
| Validación | `express-validator` |
| Subida de archivos | `multer` (memoria) |
| Imágenes | `cloudinary` |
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
│   ├── VERSIONING.md          # Política de versionado (SemVer)
│   └── GUIA_ESTUDIO.md        # Guía de estudio del proyecto
├── helpers/
│   └── jwt.js                 # Firma y verificación de JWT
├── postman/
│   └── API-Progress.postman_collection.json
├── scripts/
│   └── check-db.js            # Diagnóstico de conexión y tablas
├── src/
│   ├── app.js                 # Arranque, middlewares, rutas, /health y Swagger
│   ├── bbdd/
│   │   └── consultas.js       # Consultas SQL parametrizadas
│   ├── config/
│   │   ├── cloudinary.js      # Subida y borrado de imágenes en Cloudinary
│   │   └── pg-connect.js      # Pool de conexiones a PostgreSQL
│   ├── controller/
│   │   ├── authController.js
│   │   ├── productoController.js
│   │   └── sevicioController.js
│   ├── midelwares/
│   │   ├── upload.js          # multer: campo "imagen", 5 MB, JPG/PNG/WEBP
│   │   ├── validateInputs.js
│   │   ├── validateJWT.js
│   │   └── validateRole.js
│   ├── models/
│   │   ├── ProductoModel.js
│   │   ├── ServicioModel.js
│   │   └── userModel.js
│   ├── public/
│   │   └── index.html
│   └── routes/
│       ├── authRoutes.js
│       ├── productosRoutes.js
│       └── serviciosRoutes.js
├── supabase/
│   └── schema.sql             # Tablas productos, servicios y users
├── .env.example               # Plantilla de variables de entorno
├── package.json
└── README.md
```

Flujo de una petición:

```
Ruta → validarJWT → validateRole → multer → validaciones → Controlador → Modelo → PostgreSQL
     ← JSON de respuesta ←
```

Las imágenes se suben a Cloudinary; en PostgreSQL solo se guarda `imagen_url` y el
`imagen_public_id` interno que permite borrarlas o reemplazarlas.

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

Variables principales:

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `PORT` | No | Puerto local (por defecto `3000`). En Render lo inyecta la plataforma. |
| `CORS_ORIGIN` | No | Orígenes permitidos separados por coma y sin barra final. |
| `DATABASE_URL` | Sí en producción | URI del Session pooler de Supabase. Tiene prioridad sobre `DB_*`. |
| `DB_USER`, `DB_HOST`, `DB_DATABASE`, `DB_PASSWORD`, `DB_PORT` | No | Conexión PostgreSQL local cuando no hay `DATABASE_URL`. |
| `SECRET_KEY` | Sí | Clave con la que se firman los JWT. Debe ser larga y aleatoria. |
| `CLOUDINARY_CLOUD_NAME` | Sí (imágenes) | Nombre de la cuenta de Cloudinary. |
| `CLOUDINARY_API_KEY` | Sí (imágenes) | API Key de Cloudinary. |
| `CLOUDINARY_API_SECRET` | Sí (imágenes) | API Secret. **Nunca** lo expongas en el frontend. |
| `CLOUDINARY_FOLDER` | No | Carpeta raíz de las imágenes (por defecto `pruebasapinode`). |
| `NODE_ENV` | No | `development` en local, `production` en Render. |

> Usa `SECRET_KEY`, no `JWT_SECRET`: es el nombre que lee `helpers/jwt.js`.

### 3. Crear las tablas en la base de datos

Ejecuta el contenido de `supabase/schema.sql` en el **SQL Editor** de Supabase (o en tu
PostgreSQL local). El script es idempotente e incluye las columnas `imagen_url` e
`imagen_public_id` de productos y servicios.

### 4. Comprobar la conexión

```bash
npm run db:check
```

### 5. Arrancar el servidor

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

## Autenticación y roles

La API usa **JWT**. Puedes enviarlo de dos formas:

- Cabecera `Authorization: Bearer <token>`.
- Cookie httpOnly `token`, creada automáticamente por `register`, `login` y `renew`.

| Endpoint | Público | `user` | `admin` |
| --- | --- | --- | --- |
| `POST /users/register` | ✅ | ✅ | ✅ |
| `POST /users/login` | ✅ | ✅ | ✅ |
| `GET /health` | ✅ | ✅ | ✅ |
| `GET /productos`, `GET /servicios` | ❌ | ✅ | ✅ |
| `GET /users/profile`, `GET /users/renew` | ❌ | ✅ | ✅ |
| `POST/PUT/PATCH/DELETE` de productos y servicios | ❌ | ❌ | ✅ |
| `GET/PUT/PATCH/DELETE /users` | ❌ | ❌ | ✅ |

- Sin token o con token inválido/caducado: `401`.
- Token válido pero rol insuficiente: `403`.
- El registro siempre crea usuarios con rol `user`. Para crear un `admin`, cámbialo
  directamente en la base de datos.

### Matriz de códigos de autenticación

| Situación | Código | `msg` de ejemplo |
| --- | --- | --- |
| No se envía token | `401` | `No hay token o el formato es incorrecto` |
| Token inválido o caducado | `401` | `Token no válido o caducado` |
| Token válido sin permisos | `403` | `El usuario con role user no tiene permisos para realizar esta acción` |

---

## Endpoints de la API

Base URL local: `http://localhost:3000`
Base URL en Render: `https://api-postgresql-cors.onrender.com`

**Autorización:** `público` = sin token; `user` = cualquier usuario autenticado;
`admin` = solo usuarios con rol `admin`. Un token ausente o inválido devuelve `401`;
un rol insuficiente devuelve `403`.

**Sistema**

| Método | Ruta | Descripción | Autorización | Códigos |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Estado de la API (sin consultar la BD) | público | `200` |

**Autenticación**

| Método | Ruta | Descripción | Autorización | Códigos |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/users/register` | Registra un usuario con rol `user` | público | `201`, `400`, `409`, `500` |
| `POST` | `/api/v1/users/login` | Inicia sesión y crea la cookie `token` | público | `200`, `400`, `401`, `404`, `500` |
| `GET` | `/api/v1/users/profile` | Perfil del usuario autenticado | `user` / `admin` | `200`, `401`, `403` |
| `GET` | `/api/v1/users/renew` | Renueva el JWT y la cookie | `user` / `admin` | `200`, `401` |

**Usuarios**

| Método | Ruta | Descripción | Autorización | Códigos |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/users` | Lista todos los usuarios | `admin` | `200`, `401`, `403`, `500` |
| `GET` | `/api/v1/users/:id` | Usuario por ID | `admin` | `200`, `401`, `403`, `404`, `500` |
| `PUT` | `/api/v1/users/:id` | Reemplaza un usuario (`name` y `email`) | `admin` | `200`, `400`, `401`, `403`, `404`, `409`, `500` |
| `PATCH` | `/api/v1/users/:id` | Actualiza parcialmente un usuario | `admin` | `200`, `400`, `401`, `403`, `404`, `409`, `500` |
| `DELETE` | `/api/v1/users/:id` | Elimina un usuario | `admin` | `200`, `401`, `403`, `404`, `500` |

**Productos**

| Método | Ruta | Descripción | Autorización | Códigos |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/productos` | Lista todos los productos | `user` / `admin` | `200`, `401`, `500` |
| `GET` | `/api/v1/productos/:id` | Producto por ID | `user` / `admin` | `200`, `401`, `404`, `500` |
| `POST` | `/api/v1/productos` | Crea un producto (imagen opcional) | `admin` | `201`, `400`, `401`, `403`, `409`, `500` |
| `PUT` | `/api/v1/productos/:id` | Reemplaza un producto | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `PATCH` | `/api/v1/productos/:id` | Actualiza parcialmente un producto | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/v1/productos/:id` | Elimina el producto y su imagen | `admin` | `200`, `401`, `403`, `404`, `500` |

**Servicios**

| Método | Ruta | Descripción | Autorización | Códigos |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/servicios` | Lista todos los servicios | `user` / `admin` | `200`, `401`, `500` |
| `GET` | `/api/v1/servicios/:id` | Servicio por ID | `user` / `admin` | `200`, `401`, `404`, `500` |
| `POST` | `/api/v1/servicios` | Crea un servicio (imagen opcional) | `admin` | `201`, `400`, `401`, `403`, `409`, `500` |
| `PUT` | `/api/v1/servicios/:id` | Reemplaza un servicio | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `PATCH` | `/api/v1/servicios/:id` | Actualiza parcialmente un servicio | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/v1/servicios/:id` | Elimina el servicio y su imagen | `admin` | `200`, `401`, `403`, `404`, `500` |

### Formato de respuesta

**Éxito:**

```json
{
  "ok": true,
  "msg": "Producto encontrado correctamente.",
  "producto": [
    {
      "id": 1,
      "nombre": "Producto 1",
      "descripcion": "Esto es el producto 1",
      "imagen_url": "https://res.cloudinary.com/demo/image/upload/v1/pruebasapinode/productos/abc.png",
      "imagen_public_id": "pruebasapinode/productos/abc"
    }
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

**Error de validación (`400`):**

```json
{
  "ok": false,
  "error": {
    "nombre": {
      "type": "field",
      "value": "",
      "msg": "El campo nombre es obligatorio",
      "path": "nombre",
      "location": "body"
    }
  }
}
```

> Nota: los endpoints `GET /:id`, `PUT /:id`, `PATCH /:id` y `DELETE /:id` devuelven el registro
> dentro de un **array**, mientras que `POST` devuelve un **objeto** en `producto` /
> `servicio`. `GET /api/v1/users` devuelve la lista en la propiedad `Users` (con mayúscula).

### Autenticación

**Registro**

```http
POST /api/v1/users/register
Content-Type: application/json

{
  "name": "Andres Dieguez",
  "email": "andres@ejemplo.com",
  "password": "contraseñaSegura123"
}
```

- `name`, `email` y `password` son obligatorios (`password` entre 8 y 72 caracteres).
- El rol siempre es `user`; el cliente no puede enviarlo.
- Devuelve `201` y crea la cookie httpOnly `token`.
- Fuera de producción, el body incluye también `token` para facilitar las pruebas.

**Login**

```http
POST /api/v1/users/login
Content-Type: application/json

{
  "email": "andres@ejemplo.com",
  "password": "contraseñaSegura123"
}
```

- Devuelve `200` con `usuario.uid`, `name`, `email` y `role`.
- `404` si el email no existe; `401` si la contraseña es incorrecta.

**Perfil** (requiere token)

```http
GET /api/v1/users/profile
Authorization: Bearer <token>
```

**Renovar token** (requiere token)

```http
GET /api/v1/users/renew
Authorization: Bearer <token>
```

Devuelve un JWT nuevo y actualiza la cookie. En producción el token **solo** viaja en la
cookie httpOnly; en desarrollo también aparece en el body para copiarlo en Postman.

### Usuarios

Todas las rutas requieren rol `admin`. El `PUT` exige `name` y `email`; el `PATCH` acepta
uno o ambos y no permite cambiar el rol ni la contraseña.

```http
GET    /api/v1/users
GET    /api/v1/users/30
PUT    /api/v1/users/30
PATCH  /api/v1/users/30
DELETE /api/v1/users/30
```

### Productos

**Listar**

```http
GET /api/v1/productos
Authorization: Bearer <token>
```

**Obtener por ID**

```http
GET /api/v1/productos/1
Authorization: Bearer <token>
```

**Crear** (`multipart/form-data`; la imagen es opcional)

```http
POST /api/v1/productos
Authorization: Bearer <token>
Content-Type: multipart/form-data; boundary=...

nombre=Producto 1
descripcion=Esto es el producto 1
imagen=<archivo JPG, PNG o WEBP>
```

- `nombre` es obligatorio.
- `descripcion` es opcional (se guarda `"Sin descripción"` si se omite).
- `imagen` es opcional: máximo **5 MB**, formatos **JPG, PNG y WEBP**.
- Respuesta `201` con el producto creado, incluida `imagen_url`.
- `400` si falta `nombre` o el archivo no es válido; `409` si el nombre ya existe.

**Reemplazar (completo)**

```http
PUT /api/v1/productos/1
Authorization: Bearer <token>
Content-Type: multipart/form-data; boundary=...

nombre=Producto actualizado
descripcion=Nueva descripción
imagen=<archivo opcional>
```

- `nombre` y `descripcion` son obligatorios.
- Si se envía una imagen nueva, la anterior se elimina de Cloudinary.
- `400` si falta alguno o está vacío; `404` si el ID no existe.

**Actualizar parcialmente**

```http
PATCH /api/v1/productos/1
Authorization: Bearer <token>
Content-Type: multipart/form-data; boundary=...

descripcion=Nueva descripción
```

- Debes enviar al menos `nombre`, `descripcion` o una imagen.
- Los campos omitidos conservan su valor (incluida la imagen actual).
- `400` si no envías nada o envías un campo vacío; `404` si el ID no existe.

**Eliminar**

```http
DELETE /api/v1/productos/1
Authorization: Bearer <token>
```

Devuelve el producto eliminado en `productoEliminado` o `404` si no existe. También borra
su imagen de Cloudinary.

### Servicios

Los endpoints son idénticos, sustituyendo `productos` por `servicios` y los nombres de
las propiedades de respuesta (`servicio`, `servicioActualizado`, `servicioEliminado`):

```http
GET    /api/v1/servicios
GET    /api/v1/servicios/1
POST   /api/v1/servicios
PUT    /api/v1/servicios/1
PATCH  /api/v1/servicios/1
DELETE /api/v1/servicios/1
```

### Imágenes con Cloudinary

- Las imágenes se envían en el campo `imagen` de un `multipart/form-data`.
- Se guardan en Cloudinary dentro de `CLOUDINARY_FOLDER/productos` o
  `CLOUDINARY_FOLDER/servicios`.
- En PostgreSQL solo se almacenan `imagen_url` (URL pública) e `imagen_public_id`
  (identificador interno para poder borrarla).
- Al reemplazar una imagen se elimina la anterior; al borrar el registro se elimina su
  imagen.
- Límites: **1 archivo**, **5 MB**, tipos `image/jpeg`, `image/png` e `image/webp`.
- En el frontend, **no** fijes `Content-Type` a mano: el navegador debe añadir el
  `boundary` de multipart. Ejemplo:

```js
const datos = new FormData();
datos.append("nombre", "Producto 1");
datos.append("descripcion", "Esto es el producto 1");
datos.append("imagen", archivo); // <input type="file">

await fetch("http://localhost:3000/api/v1/productos", {
  method: "POST",
  credentials: "include", // envía la cookie httpOnly
  headers: { Authorization: `Bearer ${token}` }, // alternativa a la cookie
  body: datos, // sin Content-Type manual
});
```

### Ejemplos con curl

```bash
# Guarda el token en una variable (login en desarrollo)
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"andres@ejemplo.com","password":"contraseñaSegura123"}' \
  | jq -r .token)

# Estado de la API (público)
curl http://localhost:3000/health

# Listar productos (autenticado)
curl http://localhost:3000/api/v1/productos \
  -H "Authorization: Bearer $TOKEN"

# Crear un producto sin imagen (JSON)
curl -X POST http://localhost:3000/api/v1/productos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Producto 1","descripcion":"Esto es el producto 1"}'

# Crear un producto con imagen (multipart)
curl -X POST http://localhost:3000/api/v1/productos \
  -H "Authorization: Bearer $TOKEN" \
  -F "nombre=Producto 2" \
  -F "descripcion=Producto con imagen" \
  -F "imagen=@foto.png"

# Obtener un producto por ID
curl http://localhost:3000/api/v1/productos/1 \
  -H "Authorization: Bearer $TOKEN"

# Reemplazar un producto (nombre y descripción obligatorios)
curl -X PUT http://localhost:3000/api/v1/productos/1 \
  -H "Authorization: Bearer $TOKEN" \
  -F "nombre=Producto 1" \
  -F "descripcion=Nueva descripción"

# Actualizar solo la descripción
curl -X PATCH http://localhost:3000/api/v1/productos/1 \
  -H "Authorization: Bearer $TOKEN" \
  -F "descripcion=Nueva descripción"

# Eliminar un producto
curl -X DELETE http://localhost:3000/api/v1/productos/1 \
  -H "Authorization: Bearer $TOKEN"
```

En PowerShell, `curl` es un alias de `Invoke-WebRequest`; usa `curl.exe` si necesitas
el comportamiento real de curl. `jq` es opcional: en Windows puedes copiar el `token` del
body del login manualmente.

---

## Documentación Swagger

La API sirve Swagger UI en:

```
http://localhost:3000/api-docs/
```

El contrato se carga desde `docs/openapi.yaml` (OpenAPI 3.0.3, versión de contrato
`0.2.0`). Desde la interfaz puedes probar todos los endpoints directamente: pulsa
**Authorize** e introduce el JWT para las rutas protegidas.

`GET /health` es el endpoint que se usa como **health check** en Render (no consulta la
base de datos).

Cualquier ruta inexistente responde `404` en JSON:

```json
{
  "ok": false,
  "msg": "Ruta no encontrada: GET /api/v1/no-existe"
}
```

---

## Guía de estudio

En [`docs/GUIA_ESTUDIO.md`](docs/GUIA_ESTUDIO.md) hay un documento de apoyo para
entender el proyecto desde dentro: arquitectura por capas, flujo de una petición,
explicación archivo por archivo con fragmentos comentados, base de datos,
autenticación, imágenes, variables de entorno, depuración y glosario.

Está pensada para leerse de fuera hacia dentro: `src/app.js` → rutas → middlewares →
controladores → modelos → `consultas.js` → configuración → `schema.sql`.

---

## Colección de Postman

En `postman/API-Progress.postman_collection.json` hay una colección con peticiones de
ejemplo. Para usarla:

1. Abre Postman.
2. **Import** → selecciona el archivo JSON.
3. Configura las variables de colección:
   - `baseUrl`: `http://localhost:3000` o `https://api-postgresql-cors.onrender.com`.
   - `token`: se rellena solo al ejecutar **Auth → Login**; el script de la petición lo
     copia desde el body (en desarrollo) o desde la cabecera `Set-Cookie`.

La colección incluye las carpetas **Auth** (register, login, profile, renew),
**Usuarios** (CRUD) y **Productos** / **Servicios** (CRUD). Las peticiones de escritura
usan `Body → form-data` con el campo `imagen` de tipo **File**.

> Recuerda que en Render el body del login no incluye `token` (`NODE_ENV=production`).
> Postman puede leer la cookie `token` de la respuesta y guardarla en la variable
> `token`; revisa la pestaña **Cookies** del dominio si necesitas copiarla a mano.

---

## Despliegue en Render

La aplicación ya está preparada para Render: escucha en `process.env.PORT` (con `3000`
como alternativa en local), conecta con Supabase mediante `DATABASE_URL` y configura
CORS con `CORS_ORIGIN`.

### 1. Requisitos previos

- Repositorio del proyecto en GitHub.
- Proyecto de Supabase con las tablas `productos`, `servicios` y `users` creadas a partir
  de `supabase/schema.sql`.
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
   | Health Check Path | `/health` |

4. No definas `PORT`: Render la inyecta automáticamente y la aplicación ya la utiliza.

### 3. Variables de entorno en Render

| Variable | Valor |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | URI del Session pooler de Supabase (incluye `?sslmode=require`) |
| `SECRET_KEY` | Clave larga y aleatoria para firmar los JWT |
| `CORS_ORIGIN` | Lista de orígenes separados por coma, p. ej. `http://localhost:5173,https://mi-frontend.onrender.com` |
| `CLOUDINARY_CLOUD_NAME` | Nombre de la cuenta de Cloudinary |
| `CLOUDINARY_API_KEY` | API Key de Cloudinary |
| `CLOUDINARY_API_SECRET` | API Secret de Cloudinary (privado) |
| `CLOUDINARY_FOLDER` | `pruebasapinode` (o la carpeta que uses) |

No definas `PORT`: Render la inyecta. No subas credenciales al repositorio: `.env` está
excluido en `.gitignore` y `.env.example` solo contiene valores de ejemplo.

> **Cookies entre dominios:** si el frontend está en otro dominio (por ejemplo
> `https://mi-frontend.onrender.com`), la cookie `token` no se enviará con
> `sameSite: "strict"` / `"lax"`. Para ese caso hay que usar `sameSite: "none"` +
> `secure: true` (solo HTTPS) o enviar el token con `Authorization: Bearer`.

### 4. Verificación tras el despliegue

- En los logs debe aparecer `Servidor escuchando...`.
- `GET https://<servicio>.onrender.com/health` debe responder `200` con
  `{ "ok": true, "msg": "API operativa" }`.
- `GET https://<servicio>.onrender.com/api/v1/productos` sin token debe responder `401`
  (la lectura también requiere autenticación).
- Tras hacer login, el CRUD y la subida de imágenes deben funcionar.
- La documentación debe cargar en `https://<servicio>.onrender.com/api-docs/`.
- Desde el frontend desplegado, las peticiones no deben mostrar errores de CORS.

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `getaddrinfo ENOTFOUND db.<ref>.supabase.co` | Conexión directa de Supabase (solo IPv6) | Usa la URI del **Session pooler** (IPv4) |
| `relation "productos" does not exist` | Faltan las tablas | Ejecuta `supabase/schema.sql` en el SQL Editor de Supabase |
| CORS bloqueado desde el frontend | `CORS_ORIGIN` no coincide | Debe ser el origen exacto (esquema + dominio, sin barra final) |
| `DATABASE_URL no es una cadena PostgreSQL` | Se pegó una URL `https://` en lugar de `postgresql://` | Copia la *Connection string → URI* del Session pooler |
| El servidor no arranca por el puerto | Puerto ocupado | Cambia `PORT` en `.env` |
| Primera petición lenta en Render (plan gratuito) | El servicio se suspende por inactividad | Es normal; la primera petición tarda unos segundos |
| `npm run db:check` falla | Credenciales, host o tablas incorrectas | Revisa `.env` y ejecuta `supabase/schema.sql` |
| `401` con un token que funcionaba antes | `SECRET_KEY` distinta entre entornos o token caducado | Usa la misma clave o vuelve a hacer login |
| `400` al subir una imagen válida | `Content-Type: multipart/form-data` puesto a mano sin `boundary` | Deja que Postman/el navegador lo generen |
| `500` al subir imágenes | Variables `CLOUDINARY_*` ausentes o incorrectas | Revisa la configuración de Cloudinary en Render |

---

## Versionado

El proyecto sigue **Semantic Versioning 2.0.0**. Los detalles están en
[`docs/VERSIONING.md`](docs/VERSIONING.md).

| Dónde | Campo | Qué versiona | Valor actual |
| --- | --- | --- | --- |
| `docs/openapi.yaml` | `info.version` | Contrato de la API | `0.2.0` |
| `docs/openapi.yaml` | `openapi` | Versión de la especificación OpenAPI | `3.0.3` |
| `package.json` | `version` | Versión del paquete npm | `1.0.0` |

Mientras el MAJOR sea `0`, la API se considera no estable.
