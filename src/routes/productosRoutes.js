/**
 * @fileoverview Rutas REST de productos, montadas en `/api/v1/productos`.
 *
 * | Método | Ruta | Controlador |
 * | --- | --- | --- |
 * | GET | `/` | `getProducts` |
 * | GET | `/:id` | `getProductById` |
 * | POST | `/` | `createProduct` |
 * | PUT | `/:id` | `updateProductById` |
 * | DELETE | `/:id` | `deleteProductById` |
 *
 * @module routes/productos
 */

import express from "express";

// ========================================
// 1. IMPORTAR LOS CONTROLADORES
// ========================================

import {deleteProductById, getProductById, getProducts, createProduct,  updateProductById} from "../controller/productoController.js";

// ========================================
// 2. CREAR EL ROUTER
// ========================================

const routerProductos = express.Router();

// ========================================
// 3. DEFINIR LAS RUTAS
// ========================================

routerProductos.get("/", getProducts);

// GET "/productos/:id"
routerProductos.get("/:id", getProductById)

// POST "/productos"
routerProductos.post("/", createProduct);

// PUT "/producto/:id"
routerProductos.put("/:id", updateProductById)

// DELETE "/producto/:id"
routerProductos.delete("/:id", deleteProductById)

export default routerProductos;
