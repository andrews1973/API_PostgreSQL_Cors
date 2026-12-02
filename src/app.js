/**
 * @fileoverview Punto de entrada de la API de productos y servicios.
 *
 * Configura Express con CORS (lista blanca de orígenes), Swagger/OpenAPI,
 * helmet y los parsers de body, y monta las rutas REST bajo `/api/v1`.
 *
 * Arranque: `npm start` o `npm run dev`.
 * @module app
 */

import express from "express";
import helmet from "helmet" //  añadir cabeceras HTTP de seguridad npm i helmet   
import cors from "cors"; // CORS: permite peticiones desde el frontend
import "dotenv/config";

// Dependencias para la documentación Swagger/OpenAPI
import swaggerUi from "swagger-ui-express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load as cargarYaml } from "js-yaml";

// importar rutas, las  conectamos con sus url abajo
import productosRoutes from "./routes/productosRoutes.js";
import serviciosRoutes from "./routes/serviciosRoutes.js";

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
// CORS debe ir antes que las rutas.
// Lista blanca: orígenes separados por coma en CORS_ORIGIN.
// Si la variable está vacía, solo se permite el front local.
const ORIGENES_LOCALES = ["http://localhost:5173", "http://127.0.0.1:5173"];

const listaBlanca = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origen) => origen.trim().replace(/\/+$/, "")) // sin barras finales
    .filter(Boolean);

const origenesPermitidos = listaBlanca.length > 0 ? listaBlanca : ORIGENES_LOCALES;

const corsOptions = {
    origin(origen, callback) {
        if (!origen) return callback(null, true); // curl/Postman/same-origin
        if (origenesPermitidos.includes(origen)) return callback(null, true);
        console.warn(`[CORS] Origen bloqueado: ${origen}`);
        return callback(null, false); // sin cabeceras: el navegador bloquea
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true, // permite enviar cookies/credenciales
    maxAge: 86400, // cachea el preflight 24 h
    optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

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
  })
);

app.use (helmet()) // seguridad usamos helmet
app.use(express.urlencoded())
app.use(express.json());

// ========================================
// 4. CONECTAR LAS RUTAS
// ========================================
app.use("/api/v1/productos", productosRoutes );
app.use("/api/v1/servicios", serviciosRoutes );

// ========================================
// 5. INICIAR EL SERVIDOR
// ========================================
app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});
