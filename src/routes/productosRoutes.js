/**
 * @fileoverview Rutas REST de productos, montadas en `/api/v1/productos`.
 *
 * | Método | Ruta | Controlador |
 * | --- | --- | --- |
 * | GET | `/` | `getProducts` |
 * | GET | `/:id` | `getProductById` |
 * | POST | `/` | `createProduct` |
 * | PUT | `/:id` | `updateProductById` |
 * | PATCH | `/:id` | `updateProductById` |
 * | DELETE | `/:id` | `deleteProductById` |
 *
 * @module routes/productos
 */

import express from "express";
import { param, body } from "express-validator";
import { validateInputs } from "../midelwares/validateInputs.js";
import { validarJWT } from "../midelwares/validateJWT.js";
import { validateRole } from "../midelwares/validateRole.js";
import { subirImagen } from "../midelwares/upload.js";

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

// GET "/productos" - Accesible para usuarios autenticados (user y admin).
routerProductos.get("/", [validarJWT], getProducts);

// GET "/productos/:id" - Accesible para usuarios autenticados (user y admin).
routerProductos.get(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado.
    validarJWT,

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del producto debe ser un número entero positivo"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  getProductById
);

// POST "/productos" - Solo administradores.
routerProductos.post(
  "/",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Procesa el archivo opcional del campo "imagen" (form-data).
    subirImagen,

    // Comprueba que el nombre no esté vacío y no supere los 150 caracteres.
    body("nombre")
      .trim()
      .notEmpty()
      .withMessage("El campo nombre es obligatorio")
      .isLength({ max: 150 })
      .withMessage("El nombre no puede superar los 150 caracteres"),

    // Comprueba que la descripción no esté vacía.
    body("descripcion")
      .trim()
      .notEmpty()
      .withMessage("El campo descripción es obligatorio"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  createProduct
);

// PUT "/productos/:id" - Solo administradores.
// Reemplazo completo: nombre y descripción son obligatorios.
routerProductos.put(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Procesa el archivo opcional del campo "imagen" (form-data).
    subirImagen,

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del producto debe ser un número entero positivo"),

    // Comprueba que el nombre no esté vacío y no supere los 150 caracteres.
    body("nombre")
      .trim()
      .notEmpty()
      .withMessage("El nombre es obligatorio")
      .isLength({ max: 150 })
      .withMessage("El nombre no puede superar los 150 caracteres"),

    // Comprueba que la descripción no esté vacía.
    body("descripcion")
      .trim()
      .notEmpty()
      .withMessage("La descripción es obligatoria"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  updateProductById
);

// PATCH "/productos/:id" - Solo administradores.
// Actualización parcial: solo se validan los campos enviados.
routerProductos.patch(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Procesa el archivo opcional del campo "imagen" (form-data).
    subirImagen,

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del producto debe ser un número entero positivo"),

    // Si el nombre viene informado, no puede estar vacío ni superar 150 caracteres.
    body("nombre")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("El nombre no puede estar vacío")
      .isLength({ max: 150 })
      .withMessage("El nombre no puede superar los 150 caracteres"),

    // Si la descripción viene informada, no puede estar vacía.
    body("descripcion")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("La descripción no puede estar vacía"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  updateProductById
);

// DELETE "/productos/:id" - Solo administradores.
routerProductos.delete(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del producto debe ser un número entero positivo"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  deleteProductById
);

export default routerProductos;
