/**
 * @fileoverview Rutas REST de servicios, montadas en `/api/v1/servicios`.
 *
 * | Método | Ruta | Controlador |
 * | --- | --- | --- |
 * | GET | `/` | `getServices` |
 * | GET | `/:id` | `getServiceById` |
 * | POST | `/` | `createService` |
 * | PUT | `/:id` | `updateServiceById` |
 * | DELETE | `/:id` | `deleteServiceById` |
 *
 * @module routes/servicios
 */

import express from "express";

// ========================================
// 1. IMPORTAR LOS CONTROLADORES
// ========================================
import {deleteServiceById, getServiceById, getServices, createService, updateServiceById} from "../controller/sevicioController.js";

// ========================================
// 2. CREAR EL ROUTER
// ========================================
const routerServicios = express.Router();


// ========================================
// 3. DEFINIR LAS RUTAS
// ========================================
routerServicios.get("/", getServices);

routerServicios.get("/:id", getServiceById)

routerServicios.post("/", createService);

routerServicios.put("/:id", updateServiceById)

routerServicios.delete("/:id", deleteServiceById)

// ========================================
// 4. EXPORTAR EL ROUTER
// ========================================

export default routerServicios;
