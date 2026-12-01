import express from "express";
import helmet from "helmet" //  añadir cabeceras HTTP de seguridad npm i helmet   
import cors from "cors"; // CORS: permite peticiones desde el frontend
import "dotenv/config";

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
// CORS debe ir antes que las rutas
const corsOptions = {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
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
