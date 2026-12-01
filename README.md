# PRACTICA

## PUESTA EN MARCHA

1 clona el respositorio
```bash
 git clone xxxxx
```
2 instala dependencias
```bash
npm i
```

2 copia la plantilla de entorno y rellena los datos
```bash
cp .env.example .env
```
Incluye `PORT`, `CORS_ORIGIN`, `DATABASE_URL` (Supabase) y las variables `DB_*` para la conexión local.
3 ejecuta en la terminal
```bash
npm run dev
```
4 prueba en Postman

GET
add servicio
http://localhost:3000/servicios/5

GET
add producto
http://localhost:3000/productos/5

PUT
update servicio
http://localhost:3000/servicios/5


PUT
update producto
http://localhost:3000/productos/5


DELETE
delete servicio
http://localhost:3000/servicios/5

DELETE
delete producto
http://localhost:3000/productos/5

GET
get product by id
http://localhost:3000/productos/5
Add request description…

GET
get service by id
http://localhost:3000/servicios/5

## DESPLIEGUE EN RENDER

La aplicación ya está preparada para Render: escucha en `process.env.PORT` (con `3000` como
alternativa en local), conecta con Supabase mediante `DATABASE_URL` y configura CORS con
`CORS_ORIGIN`.

### 1. Requisitos previos

- Repositorio del proyecto en GitHub.
- Proyecto de Supabase con las tablas `productos` y `servicios` creadas a partir de
  `supabase/schema.sql`.
- Cadena de conexión del **Session pooler** de Supabase (IPv4).

### 2. Crear el servicio en Render

1. Render Dashboard -> **New** -> **Web Service**.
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
| `CORS_ORIGIN` | URL exacta del frontend, p. ej. `https://mi-frontend.onrender.com` |
| `NODE_ENV` | `production` (opcional) |

No subas credenciales al repositorio: `.env` está excluido en `.gitignore` y `.env.example`
solo contiene valores de ejemplo.

### 4. Verificación tras el despliegue

- En los logs debe aparecer `Servidor escuchando...`.
- `GET https://<servicio>.onrender.com/api/v1/productos` debe responder `200`.
- La documentación debe cargar en `https://<servicio>.onrender.com/api-docs/`.
- Desde el frontend desplegado, las peticiones no deben mostrar errores de CORS.

### 5. Problemas frecuentes

- `getaddrinfo ENOTFOUND db.<ref>.supabase.co`: estás usando la conexión directa (solo IPv6).
  Usa la URI del **Session pooler**.
- `relation "productos" does not exist`: ejecuta `supabase/schema.sql` en el SQL Editor de
  Supabase.
- CORS bloqueado: `CORS_ORIGIN` debe coincidir exactamente con el origen del frontend
  (esquema, dominio y sin barra final).
- En el plan gratuito, el servicio se suspende por inactividad y la primera petición puede
  tardar unos segundos.

En openapi.yaml
servers:
  - url: /
    description: Mismo dominio desde el que se carga la documentación (local o Render)
- Local: http://localhost:3000 (igual que antes).
- Render: https://api-postgresql-cors.onrender.com.