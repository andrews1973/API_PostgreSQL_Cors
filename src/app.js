/**
 * @fileoverview Punto de entrada de la API de productos, servicios y usuarios.
 *
 * Configura Express con CORS (lista blanca de orígenes), Swagger/OpenAPI,
 * helmet y los parsers de body, y monta las rutas REST bajo `/api/v1`.
 *
 * Arranque: `npm start` o `npm run dev`.
 * @module app
 */

import express from "express";
import helmet from "helmet"; //  añadir cabeceras HTTP de seguridad npm i helmet
import cors from "cors"; // CORS: permite peticiones desde el frontend
import "dotenv/config";
import cookieParser from "cookie-parser";

// Dependencias para la documentación Swagger/OpenAPI
import swaggerUi from "swagger-ui-express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load as cargarYaml } from "js-yaml";

// importar rutas, las  conectamos con sus url abajo
import productosRoutes from "./routes/productosRoutes.js";
import serviciosRoutes from "./routes/serviciosRoutes.js";
import authRoutes from "./routes/authRoutes.js";

// ========================================
// 1. CREAR LA APLICACIÓN
// ========================================

const app = express();

// ========================================
// 2. CONFIGURAR EL PUERTO
// ========================================
const port = process.env.PORT || 3000;

// ========================================
// 3. CONFIGURAR LOS MIDDLEWARE
// ========================================
// configuracion cors
// utiliza una lista blanca de orígenes, permite los orígenes locales como alternativa,

const ORIGENES_LOCALES = ["http://localhost:5173", "http://127.0.0.1:5173"];

const listaBlanca = (process.env.CORS_ORIGIN || "")
    .split(",") // Transforma la cadena en un array:
    .map((origen) => origen.trim().replace(/\/+$/, "")) // sin barras finales "https://mi-web.com/   " en   "https://mi-web.com"
    .filter(Boolean); //Eliminar elementos vacíos

// Si tienes orígenes configurados en .env, utiliza esos, Si no, utiliza ORIGENES_LOCALES.
const origenesPermitidos =
    listaBlanca.length > 0 ? listaBlanca : ORIGENES_LOCALES;

const corsOptions = {
    origin(origen, callback) {
        if (!origen) return callback(null, true); //Si no hay origen la funcion permite continuar como en curl/Postman/same-origin
        if (origenesPermitidos.includes(origen)) return callback(null, true); // si origen esta incluido en el array permite
        console.warn(`[CORS] Origen bloqueado: ${origen}`);
        return callback(null, false); // sin cabeceras: el navegador bloquea
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Qué métodos HTTP se permiten.
    allowedHeaders: ["Content-Type", "Authorization"], // Cabeceras que el navegador puede enviar
    credentials: true, // Permite que el navegador realice peticiones CORS con credenciales, como cookies y no puede ser origin: "*"
    maxAge: 86400, // cachea el preflight 24 h
    optionsSuccessStatus: 204, // Respuesta correcta al preflight OPTIONS, sin contenido.
};

app.use(cors(corsOptions)); // Aplicamos CORS antes de las rutas.

// ========================================
// 3.1. DOCUMENTACIÓN SWAGGER / OPENAPI
// ========================================
// Cargamos el contrato OpenAPI desde docs/openapi.yaml y lo exponemos en /api-docs.
// Se monta antes de helmet para que la CSP por defecto no bloquee
// los scripts y estilos inline que utiliza Swagger UI.
const rutaDirectorio = path.dirname(fileURLToPath(import.meta.url));
const rutaOpenapi = path.join(rutaDirectorio, "../docs/openapi.yaml");
const documentoOpenapi = cargarYaml(fs.readFileSync(rutaOpenapi, "utf8"));

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(documentoOpenapi, {
        customSiteTitle: "API de Productos y Servicios - Documentación",
    }),
);

app.use(helmet()); // Añade cabeceras HTTP para mejorar la seguridad de la aplicación.
app.use(express.urlencoded()); // Permite recibir datos enviados mediante formularios URL-encoded.
app.use(express.json()); // Permite recibir y procesar datos en formato JSON.
app.use(cookieParser()); // Permite leer y acceder a las cookies recibidas en las peticiones.

// ========================================
// 3.2. HEALTH CHECK
// ========================================
// Endpoint público y ligero para que Render (o cualquier monitor) compruebe
// que el proceso está levantado. No consulta la base de datos a propósito:
// así el health check no falla por un problema puntual de Supabase.
app.get("/health", (req, res) => {
    return res.status(200).json({
        ok: true,
        msg: "API operativa",
    });
});

// ========================================
// 4. CONECTAR LAS RUTAS
// ========================================
app.use("/api/v1/productos", productosRoutes);
app.use("/api/v1/servicios", serviciosRoutes);
app.use("/api/v1/users", authRoutes);

// ========================================
// 4.1. RUTAS NO ENCONTRADAS (404)
// ========================================
// Express responde con HTML cuando ninguna ruta coincide. Este middleware va
// SIEMPRE al final: si la petición llega hasta aquí es que ninguna ruta
// anterior la ha gestionado. Devolvemos JSON con la misma estructura que el
// resto de la API para que el frontend pueda tratarlo igual.
app.use((req, res) => {
    return res.status(404).json({
        ok: false,
        msg: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
});

// ========================================
// 5. INICIAR EL SERVIDOR
// ========================================
app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});