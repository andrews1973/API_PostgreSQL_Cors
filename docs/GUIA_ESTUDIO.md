# Guía de estudio del proyecto

> Documento de apoyo para entender y estudiar la **API de Productos y Servicios**.
> Está basado en el código real del repositorio, contrato OpenAPI `0.2.0`.
> Última revisión: 08/12/2026.

---

## Índice

1. [Cómo usar esta guía](#1-cómo-usar-esta-guía)
2. [Visión general](#2-visión-general)
3. [Estructura de carpetas](#3-estructura-de-carpetas)
4. [Arquitectura por capas](#4-arquitectura-por-capas)
5. [Flujo de una petición](#5-flujo-de-una-petición)
6. [Explicación archivo por archivo](#6-explicación-archivo-por-archivo)
7. [Base de datos](#7-base-de-datos)
8. [Autenticación y roles](#8-autenticación-y-roles)
9. [Imágenes con Cloudinary](#9-imágenes-con-cloudinary)
10. [Endpoints](#10-endpoints)
11. [Variables de entorno](#11-variables-de-entorno)
12. [Errores comunes y depuración](#12-errores-comunes-y-depuración)
13. [Glosario](#13-glosario)

---

## 1. Cómo usar esta guía

La guía está pensada para leerse **de fuera hacia dentro**, igual que viaja una petición:

1. `src/app.js` (entrada y configuración global).
2. `src/routes/` (qué URL llama a qué controlador).
3. `src/midelwares/` (autenticación, roles, validación y subida).
4. `src/controller/` (lógica HTTP y decisiones).
5. `src/models/` (acceso a datos).
6. `src/bbdd/consultas.js` (SQL).
7. `src/config/` (conexiones).
8. `supabase/schema.sql` (estructura de la base de datos).

Los fragmentos de código son **reales pero recortados**: sirven para fijar la idea, no sustituyen a abrir el archivo completo. Cada fragmento indica su ruta.

> Convención: los comentarios con `// →` son explicaciones añadidas para la guía; el resto del código es el del proyecto.

---

## 2. Visión general

### Qué hace la API

Una API REST para gestionar **productos**, **servicios** y **usuarios**, con:

- CRUD de productos y servicios.
- Registro, login, perfil y renovación de token.
- Roles: `user` (lectura) y `admin` (lectura y escritura).
- Subida opcional de una imagen por producto/servicio, almacenada en **Cloudinary**.
- Documentación interactiva con Swagger en `/api-docs/`.
- Despliegue en Render con base de datos en Supabase.

### Stack

| Pieza | Paquete / tecnología | Para qué |
| --- | --- | --- |
| Servidor HTTP | Express 5 | Rutas, middlewares, respuestas JSON |
| Base de datos | PostgreSQL (Supabase) | Persistencia |
| Cliente de BD | `pg` | Pool de conexiones y consultas |
| Autenticación | `jsonwebtoken` | Firmar y verificar JWT |
| Contraseñas | `bcryptjs` | Hash y comparación |
| Cookies | `cookie-parser` | Leer la cookie `token` |
| Validación | `express-validator` | Validar body y params |
| Subida | `multer` | Recibir el archivo en memoria |
| Imágenes | `cloudinary` | Almacenar y borrar imágenes |
| Documentación | `swagger-ui-express` + `js-yaml` | Servir OpenAPI |
| Seguridad HTTP | `helmet` | Cabeceras de seguridad |
| CORS | `cors` | Lista blanca de orígenes |
| Configuración | `dotenv` | Leer `.env` |

### Decisiones de diseño y por qué

| Decisión | Motivo |
| --- | --- |
| JWT en cookie httpOnly | JavaScript del navegador no puede leer el token: reduce el riesgo de XSS. También se acepta `Authorization: Bearer` para Postman/móvil. |
| Roles en el propio token | Cada petición autenticada evita consultar la tabla `users` para saber el rol. |
| Imagen en Cloudinary, no en la BD | PostgreSQL no está pensado para binarios grandes; Cloudinary da CDN, transformaciones y borrado. En la BD solo se guardan URL e identificador. |
| SQL directo, sin ORM | El proyecto es didáctico: se ve la consulta exacta y se practican parámetros `$1`, `$2`… |
| `imagen_public_id` en la BD | Es lo que permite borrar o reemplazar la imagen en Cloudinary; la URL sola no basta. |
| Endpoint `/health` sin BD | El health check de Render no debe fallar por un problema puntual de Supabase. |

---

## 3. Estructura de carpetas

```text
API_PostgreSQL_Cors/
├── docs/
│   ├── openapi.yaml               # Contrato OpenAPI 3.0.3 (versión 0.2.0)
│   ├── VERSIONING.md              # Política de versionado
│   └── GUIA_ESTUDIO.md            # Este documento
├── helpers/
│   └── jwt.js                     # generateJWT
├── postman/
│   └── API-Progress.postman_collection.json
├── scripts/
│   └── check-db.js                # Diagnóstico de conexión/tablas
├── src/
│   ├── app.js                     # Entrada: middlewares, rutas, Swagger, 404
│   ├── bbdd/
│   │   └── consultas.js           # Strings SQL por entidad
│   ├── config/
│   │   ├── cloudinary.js          # subir/borrar imágenes
│   │   └── pg-connect.js          # pool de PostgreSQL
│   ├── controller/
│   │   ├── authController.js
│   │   ├── productoController.js
│   │   └── sevicioController.js   # (sic: el archivo se llama así)
│   ├── midelwares/                # (sic: la carpeta se llama así)
│   │   ├── upload.js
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
│   └── schema.sql                 # Tablas, columnas y RLS
├── .env.example
├── package.json
└── README.md
```

### Responsabilidad de cada capa

| Capa | Responde a la pregunta | No debería |
| --- | --- | --- |
| Ruta | ¿Qué URL y método ejecutan qué? | Tener lógica de negocio |
| Middleware | ¿Quién puede pasar y con qué datos? | Hablar con la base de datos |
| Controlador | ¿Qué hago con la petición y qué respondo? | Escribir SQL |
| Modelo | ¿Cómo leo/escribo en la tabla? | Conocer `req`/`res` |
| `consultas.js` | ¿Cuál es el SQL exacto? | Ejecutarlo |
| `config/` | ¿Cómo me conecto a servicios externos? | Decidir reglas de negocio |

---

## 4. Arquitectura por capas

La petición atraviesa siempre estas capas:

```text
Cliente (Postman / frontend)
        │
        ▼
app.js  → CORS → helmet → parsers (JSON, urlencoded, cookies)
        │
        ▼
routes  → validarJWT → validateRole → multer → express-validator
        │
        ▼
controller → decide, sube imagen, responde JSON
        │
        ▼
model → pool.query(consulta, valores)
        │
        ▼
consultas.js (SQL) + pg-connect.js (pool)
        │
        ▼
PostgreSQL (Supabase)
```

La respuesta vuelve por el mismo camino, pero sin pasar otra vez por los middlewares: el controlador llama a `res.status(...).json(...)` y Express envía la respuesta.

---

## 5. Flujo de una petición

### Caso 1: `POST /api/v1/users/login`

1. **`app.js`**: CORS comprueba el origen; `express.json()` parsea el body; `cookie-parser` prepara `req.cookies`.
2. **`authRoutes.js`**: la ruta `POST /login` ejecuta los validadores de `email` y `password`, después `validateInputs` y por último `loginUser`.
3. **`validateInputs`**: si falta el email o no es válido, responde `400` y no llega al controlador.
4. **`loginUser`**:
   - `UsuarioModelo.findByEmailForLogin(email)` devuelve el usuario **con** `password`.
   - Si el array está vacío → `404`.
   - `bcrypt.compare(password, usuario.password)`: si no coincide → `401`.
   - `generateJWT(usuario)` crea el token con `id`, `name` y `role`.
   - `res.cookie("token", token, opciones)` guarda la cookie httpOnly.
   - En desarrollo, además devuelve `token` en el body; en producción, no.
5. Respuesta `200` con `usuario.uid`, `name`, `email` y `role`.

### Caso 2: `POST /api/v1/productos` con imagen

1. **CORS + parsers** como siempre (multipart lo procesa multer, no `express.json`).
2. **`productosRoutes.js`**, en este orden:
   1. `validarJWT`: exige token por Bearer o cookie. Si falta o no es válido → `401`.
   2. `validateRole("admin")`: si el rol no es admin → `403`.
   3. `subirImagen`: multer lee el campo `imagen` y lo deja en `req.file` (en memoria). Si el formato o el tamaño no son válidos → `400`.
   4. Validadores de `nombre` y `descripcion` + `validateInputs` → `400` si fallan.
3. **`createProduct`**:
   - Comprueba que `nombre` existe y que no hay otro producto con ese nombre (`409`).
   - Si hay `req.file`, sube el buffer a Cloudinary y obtiene `{ url, publicId }`.
   - Llama al modelo para insertar.
   - Si la inserción falla, borra de Cloudinary la imagen recién subida (evita huérfanas).
4. Respuesta `201` con el producto, incluidas `imagen_url` e `imagen_public_id`.

> **Detalle importante:** multer deja el archivo en **memoria**, no en disco. La subida a Cloudinary ocurre dentro del controlador, **después** de las validaciones. Por eso, si un validador falla, no queda ninguna imagen subida.

### Recorrido de errores

| Punto | Si falla | Respuesta |
| --- | --- | --- |
| CORS | Origen no permitido | El navegador bloquea (sin cabeceras CORS) |
| `validarJWT` | Sin token | `401` |
| `validarJWT` | Token inválido/caducado | `401` |
| `validateRole` | Rol insuficiente | `403` |
| `subirImagen` | Formato o tamaño | `400` |
| `validateInputs` | Datos inválidos | `400` |
| Controlador | No existe el recurso | `404` |
| Controlador | Nombre duplicado | `409` |
| Controlador/modelo | Error inesperado | `500` |

---

## 6. Explicación archivo por archivo

### 6.1. `src/app.js`

Es el punto de entrada. Aquí se decide **el orden** de todo lo demás.

```js
// src/app.js (resumen)
const app = express();
const port = process.env.PORT || 3000;

app.use(cors(corsOptions));      // 1. CORS antes que nada
app.use("/api-docs", ...);       // 2. Swagger antes de helmet (CSP)
app.use(helmet());               // 3. cabeceras de seguridad
app.use(express.urlencoded());
app.use(express.json());
app.use(cookieParser());

app.get("/health", ...);         // 4. health check público

app.use("/api/v1/productos", productosRoutes);
app.use("/api/v1/servicios", serviciosRoutes);
app.use("/api/v1/users", authRoutes);

app.use((req, res) => {          // 5. 404 JSON al final
    return res.status(404).json({
        ok: false,
        msg: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
});

app.listen(port, ...);
```

Puntos clave:

- **CORS** usa una lista blanca construida desde `CORS_ORIGIN`. Si no hay orígenes configurados, permite los locales (`localhost:5173` y `127.0.0.1:5173`). Las peticiones sin `Origin` (curl, Postman, mismo dominio) pasan.
- **`credentials: true`** es obligatorio para que el navegador envíe la cookie; por eso no se puede usar `origin: "*"`.
- **Swagger se monta antes de `helmet`** para que la política de seguridad por defecto no bloquee los scripts inline de Swagger UI.
- El **404 JSON** debe ir después de todas las rutas: si una petición llega hasta ahí, es que ninguna ruta la gestionó.
- `PORT` se lee de entorno porque Render lo inyecta.

### 6.2. `src/config/pg-connect.js`

Crea un **pool** de conexiones reutilizable.

```js
const databaseUrl = (process.env.DATABASE_URL || "").trim();
const esCadenaPostgres = /^postgres(ql)?:\/\//i.test(databaseUrl);

const configuracion = esCadenaPostgres
    ? {
        connectionString: databaseUrl,
        ssl: { rejectUnauthorized: false }, // Supabase exige SSL
    }
    : {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_DATABASE,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
    };

export const pool = new Pool(configuracion);
```

Puntos clave:

- Si `DATABASE_URL` empieza por `postgres://` o `postgresql://`, se usa esa conexión (Supabase/Render).
- Si no, se usan las variables `DB_*` (PostgreSQL local).
- Si `DATABASE_URL` existe pero no es una cadena PostgreSQL, avisa por consola y cae a la conexión local.
- `rejectUnauthorized: false` evita el error de certificado con el pooler de Supabase; es una concesión habitual en despliegues gestionados.
- El pool abre y reutiliza conexiones: no hay que hacer `connect()`/`end()` en cada consulta.

### 6.3. `src/config/cloudinary.js`

Dos funciones: subir y borrar.

```js
export function subirImagenCloudinary(file, carpeta) {
    return new Promise((resolve, reject) => {
        const carpetaDestino = `${process.env.CLOUDINARY_FOLDER}/${carpeta}`;

        const stream = cloudinary.uploader.upload_stream(
            { folder: carpetaDestino, resource_type: "image" },
            (error, resultado) => {
                if (error) return reject(error);
                resolve({
                    url: resultado.secure_url,
                    publicId: resultado.public_id,
                });
            },
        );

        stream.end(file.buffer); // buffer que dejó multer
    });
}
```

Puntos clave:

- `upload_stream` sube un **buffer** sin escribir un archivo temporal en disco.
- `folder` combina `CLOUDINARY_FOLDER` con `productos` o `servicios`.
- Se devuelve `secure_url` (HTTPS) y `public_id` (identificador interno).
- `borrarImagenCloudinary` es **best-effort**: si Cloudinary falla al borrar, solo se registra en consola y la operación principal continúa. Así no se rompe un `DELETE` de la BD porque el CDN tenga un problema.
- La API Secret **nunca** sale del servidor.

### 6.4. `src/midelwares/upload.js`

Configura multer y traduce sus errores a `400`.

```js
const upload = multer({
    storage: multer.memoryStorage(), // buffer en memoria
    limits: {
        fileSize: 5 * 1024 * 1024,  // 5 MB
        files: 1,
    },
    fileFilter(req, file, cb) {
        if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
            return cb(new Error("Formato no permitido. Usa imágenes JPG, PNG o WEBP."));
        }
        cb(null, true);
    },
});

export const subirImagen = (req, res, next) => {
    upload.single("imagen")(req, res, (error) => {
        if (error?.code === "LIMIT_FILE_SIZE") return res.status(400)...;
        if (error) return res.status(400)...;
        next();
    });
};
```

Puntos clave:

- **`memoryStorage`**: el archivo no toca el disco del servidor (Render tiene sistema de archivos efímero).
- **`single("imagen")`**: un único archivo en el campo `imagen` del formulario.
- **5 MB** y **JPG/PNG/WEBP**.
- Sin este middleware, un error de multer llegaría como `500`. Aquí se convierte en `400` con un mensaje útil.
- En peticiones JSON (sin archivo), multer simplemente deja pasar y `express.json()` ya habrá rellenado `req.body`.

### 6.5. `src/midelwares/validateJWT.js`

Autentica la petición.

```js
let token;
if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7);
} else {
    token = req.cookies?.token;
}

if (!token) return res.status(401).json({ ... });

try {
    const payload = jwt.verify(token, process.env.SECRET_KEY);
    req.usuario = {
        id: payload.id,
        name: payload.name,
        role: payload.role,
    };
    next();
} catch (error) {
    return res.status(401).json({ ok: false, msg: "Token no válido o caducado" });
}
```

Puntos clave:

- Acepta **dos vías**: cabecera `Authorization: Bearer <token>` o cookie `token`.
- `jwt.verify` comprueba tres cosas: firma, clave y caducidad.
- El payload verificado se guarda en `req.usuario`; los siguientes middlewares y el controlador lo ven durante esa petición.
- No se consulta la BD: el rol y el nombre vienen firmados dentro del token.
- Los dos mensajes de `401` son distintos: “no hay token” vs “token inválido o caducado”.

### 6.6. `src/midelwares/validateRole.js`

Autoriza por rol. Es una función que **devuelve** un middleware.

```js
export const validateRole = (...role) => {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ ok: false, msg: "No autenticado" });
        }

        const rolesPermitidos = role.map((r) => String(r).toLowerCase());
        const rolUsuario = String(req.usuario.role).toLowerCase();

        if (!rolesPermitidos.includes(rolUsuario)) {
            return res.status(403).json({ ... });
        }
        next();
    };
};
```

Puntos clave:

- Se usa como `validateRole("admin")` o `validateRole("user", "admin")`.
- **401** = no sé quién eres. **403** = sé quién eres, pero no tienes permiso.
- Debe ejecutarse **después** de `validarJWT`, porque necesita `req.usuario`.
- Normaliza a minúsculas para que `Admin` y `admin` cuenten igual.

### 6.7. `src/midelwares/validateInputs.js`

Recoge los errores que han dejado los validadores de `express-validator`.

```js
const errores = validationResult(req);

if (!errores.isEmpty()) {
    return res.status(400).json({
        ok: false,
        error: errores.mapped(), // errores agrupados por campo
    });
}

next();
```

Puntos clave:

- Debe ir **al final** del array de validadores de la ruta.
- `mapped()` devuelve un objeto por campo; `array()` devuelve una lista.
- La respuesta de error tiene una forma distinta al resto: `{ ok, error }` en vez de `{ ok, msg }`.

### 6.8. `helpers/jwt.js`

Genera el token.

```js
export const generateJWT = (usuario) => {
    return new Promise((resolve, reject) => {
        const payload = {
            id: usuario.id,
            name: usuario.name,
            role: usuario.role,
        };

        jwt.sign(
            payload,
            process.env.SECRET_KEY,
            { expiresIn: "2h" },
            (error, token) => {
                if (error) reject("Error al generar JWT");
                else resolve(token);
            },
        );
    });
};
```

Puntos clave:

- `payload`: datos que viajan en el token. **No está cifrado**, solo firmado: cualquiera puede leerlo; por eso no se mete la contraseña.
- `expiresIn: "2h"` añade automáticamente `exp` (caducidad) e `iat` (emisión).
- `SECRET_KEY` debe ser la misma en todos los entornos donde se validen los tokens. Si local y Render usan claves distintas, un token de uno no vale en el otro.
- **Nota de estudio**: `jwt.sign` es síncrono y podría devolver el token con `return`. El `new Promise` no aporta paralelismo; sirve para que `generateJWT` tenga la misma interfaz basada en `await` que `bcrypt` o PostgreSQL. En el archivo hay un comentario con la versión síncrona equivalente.

### 6.9. Rutas: `productosRoutes.js`, `serviciosRoutes.js`, `authRoutes.js`

Aquí se declara **quién puede entrar** y **en qué orden** se ejecutan los middlewares.

```js
// src/routes/productosRoutes.js
routerProductos.get("/", [validarJWT], getProducts);

routerProductos.post(
    "/",
    [
        validarJWT,          // 1. ¿autenticado?
        validateRole("admin"), // 2. ¿admin?
        subirImagen,         // 3. archivo opcional
        body("nombre")...,   // 4. validaciones
        body("descripcion")...,
        validateInputs,      // 5. recoge errores
    ],
    createProduct,
);
```

Puntos clave:

- **GET** de productos y servicios: solo `validarJWT` (cualquier rol autenticado).
- **POST/PUT/PATCH/DELETE**: `validarJWT` + `validateRole("admin")`.
- **PUT** exige `nombre` y `descripcion`; **PATCH** los valida solo si vienen.
- El ID siempre se valida como entero positivo (`isInt({ min: 1 })`).
- `subirImagen` va **antes** de los validadores de body para que multer rellene `req.body` en peticiones multipart.
- En `authRoutes.js`:
  - `POST /register` y `POST /login` son públicos.
  - `GET /profile` requiere `user` o `admin`.
  - `GET /renew` solo requiere token válido.
  - `GET /`, `GET /:id`, `PUT`, `PATCH` y `DELETE` requieren `admin`.

> **Detalle actual**: en `POST /productos` y `POST /servicios`, la ruta exige `descripcion`. Aunque la tabla tiene `DEFAULT 'Sin descripción'` y el modelo usa `COALESCE`, por HTTP no se puede omitir porque el validador la marca como obligatoria. Es un buen ejemplo de que la validación de la ruta y el valor por defecto de la BD son capas distintas.

### 6.10. Controladores

#### `productoController.js` y `sevicioController.js`

Siguen el mismo patrón. Lo importante es la gestión de la imagen.

**Crear:**

```js
let imagenPublicId = null; // para limpiar si la BD falla

const { nombre, descripcion } = req.body;
// ... comprobar duplicado ...

let imagenUrl = null;
if (req.file) {
    const imagen = await subirImagenCloudinary(req.file, "productos");
    imagenUrl = imagen.url;
    imagenPublicId = imagen.publicId;
}

const producto = await ProductoModelo.create(nombre, descripcion, imagenUrl, imagenPublicId);

// catch:
if (imagenPublicId) await borrarImagenCloudinary(imagenPublicId);
```

**Actualizar:**

```js
const datosActualizar = {
    nombre: req.body.nombre,
    descripcion: req.body.descripcion,
};

if (datosActualizar.nombre === undefined &&
    datosActualizar.descripcion === undefined &&
    !req.file) {
    return res.status(400).json({ ... });
}

const productoActual = await ProductoModelo.findById(id);
if (productoActual.length === 0) return res.status(404)...;

if (req.file) {
    const imagen = await subirImagenCloudinary(req.file, "productos");
    datosActualizar.imagen_url = imagen.url;
    datosActualizar.imagen_public_id = imagen.publicId;
}

const productoActualizado = await ProductoModelo.updateProductById(id, datosActualizar);

// Si la actualización falló y habíamos subido una imagen nueva, la borramos.
// Si fue bien, borramos la imagen antigua.
```

**Eliminar:**

```js
const productoEliminado = await ProductoModelo.deleteProductById(id);
if (productoEliminado.length === 0) return res.status(404)...;

await borrarImagenCloudinary(productoEliminado[0].imagen_public_id);
```

Puntos clave:

- Solo se aceptan como editables `nombre` y `descripcion`. El cliente **no** puede inyectar `imagen_url` o `imagen_public_id` a mano.
- `findById` antes de actualizar sirve para conocer la imagen anterior y poder borrarla.
- Si se sube imagen nueva pero la BD no actualiza ninguna fila, se borra la nueva para no dejarla huérfana.
- El `DELETE` usa `RETURNING *`: la fila borrada trae el `imagen_public_id` necesario para limpiar Cloudinary.
- La imagen antigua se borra **después** de que la BD confirme el cambio.

#### `authController.js`

- **`createUser`**: comprueba email duplicado (`409`), hashea con bcrypt (10 rondas), crea el usuario, genera token y cookie.
- **`loginUser`**: busca por email con contraseña (`findByEmailForLogin`), compara con bcrypt y genera token.
- **`getUsers`**: devuelve la lista en la propiedad **`Users`** (con mayúscula).
- **`getUserById`**: devuelve el usuario dentro de un **array**.
- **`updateUserById`**: solo `name` y `email`; exige al menos uno; `409` si el email ya existe.
- **`getUserProfile`**: devuelve `req.usuario`, es decir, lo que venía en el token.
- **`renewToken`**: genera un token nuevo con los mismos datos y actualiza la cookie.

Opciones de cookie:

| Acción | `sameSite` | `secure` | `httpOnly` | `maxAge` |
| --- | --- | --- | --- | --- |
| Registro | `lax` | solo en producción | sí | 2 h |
| Login | `strict` | solo en producción | sí | 2 h |
| Renew | `strict` | solo en producción | sí | 2 h |

> Si el frontend está en otro dominio, `strict`/`lax` impiden enviar la cookie. Para ese caso habría que usar `sameSite: "none"` + `secure: true`, o enviar el token con `Authorization: Bearer`.

### 6.11. Modelos

Los modelos encapsulan el acceso a datos. No conocen `req` ni `res`.

```js
export const ProductoModelo = {
    async findById(id) {
        const query = productosQueries.getProductById;
        const values = [id];
        const result = await pool.query(query, values);
        return result.rows;
    },

    async create(nombre, descripcion, imagenUrl, imagenPublicId) {
        const query = productosQueries.createProduct;
        const values = [nombre, descripcion, imagenUrl ?? null, imagenPublicId ?? null];
        const result = await pool.query(query, values);
        return result.rows[0]; // RETURNING * devuelve la fila creada
    },
};
```

Puntos clave:

- **`findAll` / `findByName` / `findById`** devuelven arrays (`result.rows`). Un array vacío significa “no existe”.
- **`create`** devuelve un objeto (`result.rows[0]`).
- **`update...` / `delete...`** devuelven arrays porque usan `RETURNING`.
- `?? null` convierte `undefined` en `null` para que PostgreSQL reciba un valor válido.
- El modelo no decide códigos HTTP: eso es del controlador.

`userModel.js` sigue el mismo patrón, pero nunca devuelve `password` salvo en `findByEmailForLogin`, que lo necesita para `bcrypt.compare`.

### 6.12. `src/bbdd/consultas.js`

Diccionario de SQL. Son **strings**, no funciones.

```js
export const productosQueries = {
    getProductById: `
        SELECT * FROM productos
        WHERE id = $1
    `,

    createProduct: `
        INSERT INTO productos (nombre, descripcion, imagen_url, imagen_public_id)
        VALUES ($1, COALESCE($2, 'Sin descripción'), $3, $4)
        RETURNING *;
    `,

    updateProductById: `
        UPDATE productos
        SET nombre = COALESCE($1, nombre),
            descripcion = COALESCE($2, descripcion),
            imagen_url = COALESCE($3, imagen_url),
            imagen_public_id = COALESCE($4, imagen_public_id)
        WHERE id = $5
        RETURNING *
    `,
};
```

Puntos clave:

- **Parámetros posicionales** `$1`, `$2`… y `pool.query(query, values)`: PostgreSQL escapa los valores. Nunca se concatena entrada del usuario en el SQL.
- **`COALESCE($1, nombre)`**: si llega `null`, conserva el valor anterior. Así un `PATCH` no borra lo que no se envía.
- **`RETURNING *`**: permite devolver la fila creada/actualizada/borrada sin una segunda consulta.
- `createProduct` usa `COALESCE($2, 'Sin descripción')` para el valor por defecto en la BD.
- El archivo está dividido en tres objetos: `productosQueries`, `serviciosQueries` y `usuariosQueries`.

---

## 7. Base de datos

### Tablas

```sql
CREATE TABLE IF NOT EXISTS public.productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT DEFAULT 'Sin descripción',
    imagen_url TEXT,
    imagen_public_id TEXT
);

CREATE TABLE IF NOT EXISTS public.servicios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT DEFAULT 'Sin descripción',
    imagen_url TEXT,
    imagen_public_id TEXT
);

CREATE TABLE IF NOT EXISTS public.users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Columnas de imagen

| Columna | Qué guarda | Quién la usa |
| --- | --- | --- |
| `imagen_url` | URL pública de Cloudinary | Frontend para mostrar la imagen |
| `imagen_public_id` | Identificador interno de Cloudinary | Backend para borrar/reemplazar |

### `ALTER TABLE` idempotentes

```sql
ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS imagen_url TEXT;
ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS imagen_public_id TEXT;
ALTER TABLE public.servicios ADD COLUMN IF NOT EXISTS imagen_url TEXT;
ALTER TABLE public.servicios ADD COLUMN IF NOT EXISTS imagen_public_id TEXT;
```

`IF NOT EXISTS` permite ejecutar el script varias veces sin error. Es útil para bases creadas antes de añadir las columnas.

### RLS en `users`

```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

- RLS (Row Level Security) bloquea el acceso directo con las claves públicas `anon`/`authenticated` de Supabase.
- No hay políticas definidas para `users`: nadie salvo el propietario puede leerla por la API REST de Supabase.
- La API sigue funcionando porque se conecta como `postgres`, propietario de las tablas, y RLS no se aplica al propietario.

### Detalle didáctico: duplicados

`productos.nombre` y `servicios.nombre` **no tienen `UNIQUE`** en el esquema. La comprobación de duplicados se hace en el controlador (`findByName`). Funciona en la práctica, pero dos peticiones simultáneas podrían pasar ambas la comprobación. Una restricción `UNIQUE` en la BD sería la garantía definitiva.

---

## 8. Autenticación y roles

### Anatomía de un JWT

Un JWT tiene tres partes separadas por puntos: `cabecera.payload.firma`.

Ejemplo de payload del proyecto:

```json
{
  "id": 30,
  "name": "Andres Dieguez",
  "role": "admin",
  "iat": 1796653184,
  "exp": 1796660384
}
```

- **`iat`**: cuándo se emitió (segundos).
- **`exp`**: cuándo caduca. `expiresIn: "2h"` lo calcula solo.
- La firma demuestra que nadie ha modificado el contenido, pero **no lo cifra**: se puede decodificar. Nunca metas contraseñas ni datos sensibles.

### Qué se guarda en cada sitio

| Dato | Dónde | Por qué |
| --- | --- | --- |
| Contraseña | BD, hasheada con bcrypt | Nunca se guarda en claro |
| `id`, `name`, `role` | Payload del JWT | Evita consultar la BD en cada petición |
| Token | Cookie httpOnly y/o `Authorization` | Cookie para navegador; cabecera para clientes |
| Imagen | Cloudinary | La BD solo guarda URL y `public_id` |

### Matriz de permisos

| Endpoint | Público | `user` | `admin` |
| --- | --- | --- | --- |
| `POST /users/register` | ✅ | ✅ | ✅ |
| `POST /users/login` | ✅ | ✅ | ✅ |
| `GET /health` | ✅ | ✅ | ✅ |
| `GET /productos`, `GET /servicios` | ❌ | ✅ | ✅ |
| `GET /users/profile`, `GET /users/renew` | ❌ | ✅ | ✅ |
| Escrituras de productos/servicios | ❌ | ❌ | ✅ |
| `GET/PUT/PATCH/DELETE /users` | ❌ | ❌ | ✅ |

### 401 vs 403

| Código | Significado | Cuándo ocurre en este proyecto |
| --- | --- | --- |
| `401` | No autenticado | Falta el token, está mal formado, la firma no coincide o ha caducado |
| `403` | Autenticado sin permiso | El rol del token no está en `validateRole(...)` |

### Efecto de `NODE_ENV`

| Con `NODE_ENV=production` | Consecuencia |
| --- | --- |
| `secure: true` en la cookie | Solo se envía por HTTPS (Render lo cumple) |
| El token no se devuelve en el body | Hay que usar la cookie o copiarlo de `Set-Cookie` |
| Menos logs internos de Express | Comportamiento de producción |

En local (`development`) el token se devuelve en el body de login/registro/renew para facilitar las pruebas en Postman.

---

## 9. Imágenes con Cloudinary

### Recorrido del archivo

```text
FormData (campo "imagen")
        │
        ▼
multer.memoryStorage()  → req.file.buffer (5 MB máx.)
        │
        ▼
validaciones de nombre/descripción
        │
        ▼
controlador: subirImagenCloudinary(req.file, "productos")
        │
        ▼
Cloudinary → { secure_url, public_id }
        │
        ▼
PostgreSQL: imagen_url, imagen_public_id
```

### Límites y formatos

| Regla | Valor |
| --- | --- |
| Archivos por petición | 1 |
| Campo del formulario | `imagen` |
| Tamaño máximo | 5 MB |
| Formatos | JPG, PNG, WEBP (`image/jpeg`, `image/png`, `image/webp`) |
| Obligatoria | No |

Mensajes de error:

- `La imagen supera el tamaño máximo de 5 MB.`
- `Formato no permitido. Usa imágenes JPG, PNG o WEBP.`

### Reemplazo y borrado

| Acción | Qué ocurre con Cloudinary |
| --- | --- |
| Crear sin imagen | No se sube nada; ambos campos quedan `null` |
| Crear con imagen | Se sube a `CLOUDINARY_FOLDER/productos` o `/servicios` |
| Actualizar con imagen nueva | Se sube la nueva, se actualiza la BD y se borra la anterior |
| Actualizar sin imagen | Se conserva la actual (`COALESCE` no cambia los campos) |
| Borrar el registro | Se borra su imagen con `public_id` |
| Fallo de la BD tras subir | Se borra la imagen recién subida |

> **Caché del CDN**: justo después de borrar, la URL antigua puede seguir respondiendo `200` unos minutos por la caché de Cloudinary. La Admin API confirma que el archivo ya no existe.

### Cómo probarlo en Postman

1. Método `POST` (o `PUT`/`PATCH`).
2. **Body → form-data**.
3. `nombre` y `descripcion` como **Text**.
4. `imagen` como **File** y selecciona un JPG/PNG/WEBP.
5. **No** pongas `Content-Type` a mano: Postman añade el `boundary` de multipart.

---

## 10. Endpoints

Base local: `http://localhost:3000`
Base Render: `https://api-postgresql-cors.onrender.com`

### Sistema

| Método | Ruta | Autorización | Códigos |
| --- | --- | --- | --- |
| `GET` | `/health` | público | `200` |

### Autenticación

| Método | Ruta | Autorización | Códigos |
| --- | --- | --- | --- |
| `POST` | `/api/v1/users/register` | público | `201`, `400`, `409`, `500` |
| `POST` | `/api/v1/users/login` | público | `200`, `400`, `401`, `404`, `500` |
| `GET` | `/api/v1/users/profile` | `user` / `admin` | `200`, `401`, `403` |
| `GET` | `/api/v1/users/renew` | autenticado | `200`, `401` |

### Usuarios

| Método | Ruta | Autorización | Códigos |
| --- | --- | --- | --- |
| `GET` | `/api/v1/users` | `admin` | `200`, `401`, `403`, `500` |
| `GET` | `/api/v1/users/:id` | `admin` | `200`, `401`, `403`, `404`, `500` |
| `PUT` | `/api/v1/users/:id` | `admin` | `200`, `400`, `401`, `403`, `404`, `409`, `500` |
| `PATCH` | `/api/v1/users/:id` | `admin` | `200`, `400`, `401`, `403`, `404`, `409`, `500` |
| `DELETE` | `/api/v1/users/:id` | `admin` | `200`, `401`, `403`, `404`, `500` |

### Productos

| Método | Ruta | Autorización | Códigos |
| --- | --- | --- | --- |
| `GET` | `/api/v1/productos` | `user` / `admin` | `200`, `401`, `500` |
| `GET` | `/api/v1/productos/:id` | `user` / `admin` | `200`, `401`, `404`, `500` |
| `POST` | `/api/v1/productos` | `admin` | `201`, `400`, `401`, `403`, `409`, `500` |
| `PUT` | `/api/v1/productos/:id` | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `PATCH` | `/api/v1/productos/:id` | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/v1/productos/:id` | `admin` | `200`, `401`, `403`, `404`, `500` |

### Servicios

| Método | Ruta | Autorización | Códigos |
| --- | --- | --- | --- |
| `GET` | `/api/v1/servicios` | `user` / `admin` | `200`, `401`, `500` |
| `GET` | `/api/v1/servicios/:id` | `user` / `admin` | `200`, `401`, `404`, `500` |
| `POST` | `/api/v1/servicios` | `admin` | `201`, `400`, `401`, `403`, `409`, `500` |
| `PUT` | `/api/v1/servicios/:id` | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `PATCH` | `/api/v1/servicios/:id` | `admin` | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE` | `/api/v1/servicios/:id` | `admin` | `200`, `401`, `403`, `404`, `500` |

### Formas de respuesta

| Operación | Propiedad | Tipo |
| --- | --- | --- |
| Listar productos/servicios | `productos` / `servicios` | array |
| Crear | `producto` / `servicio` | objeto |
| Obtener por ID | `producto` / `servicio` | array |
| Actualizar | `productoActualizado` / `servicioActualizado` | array |
| Eliminar | `productoEliminado` / `servicioEliminado` | array |
| Listar usuarios | `Users` (mayúscula) | array |
| Login | `usuario.uid` | objeto |

Documentación completa: `docs/openapi.yaml` y `/api-docs/`.

---

## 11. Variables de entorno

| Variable | Local | Render | Notas |
| --- | --- | --- | --- |
| `PORT` | `3000` | **no definir** | Render la inyecta |
| `CORS_ORIGIN` | orígenes del frontend local | URL exacta del frontend | Separados por coma, sin barra final |
| `DATABASE_URL` | opcional | obligatoria | Session pooler de Supabase |
| `DB_USER`, `DB_HOST`, `DB_DATABASE`, `DB_PASSWORD`, `DB_PORT` | alternativa local | no | Se usan si no hay `DATABASE_URL` |
| `SECRET_KEY` | obligatoria | obligatoria | Firma JWT; **no** `JWT_SECRET` |
| `CLOUDINARY_CLOUD_NAME` | obligatoria | obligatoria | Cloudinary |
| `CLOUDINARY_API_KEY` | obligatoria | obligatoria | Cloudinary |
| `CLOUDINARY_API_SECRET` | obligatoria | obligatoria | Privada, nunca en el frontend |
| `CLOUDINARY_FOLDER` | `pruebasapinode` | `pruebasapinode` | Carpeta raíz |
| `NODE_ENV` | `development` | `production` | Cambia cookie y token en body |

`.env` no se sube al repositorio; `.env.example` solo contiene valores de ejemplo.

---

## 12. Errores comunes y depuración

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `401` con un token que antes funcionaba | `SECRET_KEY` distinta entre local y Render, o token caducado | Usar la misma clave o volver a hacer login |
| `401` “No hay token…” | Falta `Authorization` y la cookie | Enviar `Bearer` o hacer login |
| `403` | Token válido con rol `user` en ruta de admin | Usar un usuario `admin` |
| `400` al subir una imagen válida | `Content-Type: multipart/form-data` puesto a mano sin `boundary` | Dejar que Postman/navegador lo generen |
| `400` “Formato no permitido” | Archivo que no es JPG/PNG/WEBP | Convertir la imagen o usar otro formato |
| `400` “supera el tamaño máximo” | Archivo > 5 MB | Reducir la imagen |
| `400` con `error: { campo: ... }` | Falló `express-validator` | Revisar el campo indicado |
| `409` | Nombre o email duplicado | Usar otro valor o actualizar el existente |
| `500` al subir imágenes | Variables `CLOUDINARY_*` ausentes o incorrectas | Revisar `.env`/Render |
| `500` en cualquier consulta | BD mal configurada o tabla ausente | `npm run db:check`, ejecutar `schema.sql` |
| `getaddrinfo ENOTFOUND db.<ref>.supabase.co` | Conexión directa (solo IPv6) | Usar el Session pooler |
| CORS bloqueado | Origen no incluido exactamente en `CORS_ORIGIN` | Esquema + dominio, sin barra final |
| Primera petición lenta en Render | Plan gratuito suspende el servicio | Es normal |
| La cookie no se envía desde el frontend | Dominios distintos y `sameSite` `strict`/`lax` | `sameSite: "none"` + `secure`, o Bearer |
| Swagger no carga | YAML inválido | Revisar `docs/openapi.yaml`; el servidor falla al arrancar |

### Dónde mirar

1. **Consola del servidor**: los `catch` hacen `console.log(error)`.
2. **Logs de Render**: mismo mensaje en producción.
3. **Panel de Supabase → SQL Editor**: comprobar tablas y columnas.
4. **Consola de Cloudinary**: comprobar que la imagen existe y en qué carpeta.
5. **Postman → Cookies**: ver si el dominio tiene la cookie `token`.

---

## 13. Glosario

| Término | Explicación sencilla |
| --- | --- |
| **API REST** | Conjunto de URLs y métodos HTTP para operar con recursos. |
| **Endpoint** | Cada combinación de método + ruta, por ejemplo `POST /api/v1/productos`. |
| **Middleware** | Función que se ejecuta entre la petición y el controlador; puede modificarla, responder o llamar a `next()`. |
| **`next()`** | “Pasa al siguiente middleware o controlador”. |
| **JWT** | Token firmado con tres partes: cabecera, payload y firma. |
| **Payload** | Datos dentro del token (`id`, `name`, `role`, `iat`, `exp`). No está cifrado. |
| **Claim** | Cada dato del payload, como `exp` o `role`. |
| **Firma** | Código que demuestra que el token no ha sido alterado. |
| **`SECRET_KEY`** | Clave secreta con la que se firma y verifica el JWT. |
| **Cookie httpOnly** | Cookie que JavaScript del navegador no puede leer; se envía automáticamente al mismo dominio. |
| **`sameSite`** | Controla si la cookie se envía en peticiones entre sitios (`strict`, `lax`, `none`). |
| **CORS** | Mecanismo del navegador que permite o bloquea peticiones a otro origen. |
| **Preflight** | Petición `OPTIONS` que el navegador hace antes de ciertas peticiones CORS. |
| **Origen** | Esquema + dominio + puerto: `https://mi-web.com`. |
| **Hash** | Transformación irreversible de una contraseña (bcrypt). |
| **Salt** | Valor aleatorio añadido antes de hashear para que dos contraseñas iguales den hashes distintos. |
| **bcrypt.compare** | Compara una contraseña en claro con su hash. |
| **Pool** | Conjunto de conexiones reutilizables a la base de datos. |
| **Query parametrizada** | SQL con `$1`, `$2`… y valores separados, para evitar inyección. |
| **`RETURNING`** | Cláusula de PostgreSQL que devuelve las filas afectadas por `INSERT`/`UPDATE`/`DELETE`. |
| **`COALESCE`** | Devuelve el primer valor no nulo; aquí conserva el valor anterior si llega `null`. |
| **Idempotente** | Que se puede ejecutar varias veces con el mismo resultado (`IF NOT EXISTS`). |
| **RLS** | Row Level Security: políticas de acceso por fila en PostgreSQL/Supabase. |
| **Session pooler** | Modo de conexión de Supabase compatible con IPv4 y pensado para servidores. |
| **Multipart/form-data** | Formato de petición para enviar archivos junto a campos de texto. |
| **`boundary`** | Separador que indica dónde empieza y acaba cada parte de un multipart. |
| **MIME** | Tipo de archivo: `image/png`, `image/jpeg`, `image/webp`. |
| **Buffer** | Datos binarios en memoria; es lo que multer entrega en `req.file.buffer`. |
| **Stream** | Flujo de datos por partes; Cloudinary lo usa para subir sin archivo temporal. |
| **CDN** | Red de servidores que sirve archivos cerca del usuario y los cachea. |
| **`public_id`** | Identificador interno de un recurso en Cloudinary. |
| **`secure_url`** | URL HTTPS pública de la imagen en Cloudinary. |
| **SemVer** | Versionado `MAJOR.MINOR.PATCH`; el proyecto usa `0.2.0`. |

---

> **Consejo final**: si algo de esta guía no coincide con el código, gana el código. Abre el archivo indicado, ejecuta el flujo mentalmente y contrasta con lo aquí escrito. La guía está para orientarte, no para memorizarla.
