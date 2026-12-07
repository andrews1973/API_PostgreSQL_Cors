
/**
 * @fileoverview Rutas REST de servicios, montadas en `/api/v1/servicios`.
 *
 * | Método | Ruta | Controlador |
 * | --- | --- | --- |
 * | GET | `/` | `getServices` |
 * | GET | `/:id` | `getServiceById` |
 * | POST | `/` | `createService` |
 * | PUT | `/:id` | `updateServiceById` |
 * | PATCH | `/:id` | `updateServiceById` |
 * | DELETE | `/:id` | `deleteServiceById` |
 *
 * @module routes/servicios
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
import {
  deleteServiceById,
  getServiceById,
  getServices,
  createService,
  updateServiceById
} from "../controller/sevicioController.js";

// ========================================
// 2. CREAR EL ROUTER
// ========================================
const routerServicios = express.Router();

// ========================================
// 3. DEFINIR LAS RUTAS
// ========================================

// GET: obtener todos los servicios. Accesible para usuarios autenticados (user y admin).
routerServicios.get("/", [validarJWT], getServices);

// GET: obtener un servicio por su ID. Accesible para usuarios autenticados (user y admin).
routerServicios.get(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado.
    validarJWT,

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del servicio debe ser un número entero positivo"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  getServiceById
);

// POST: crear un nuevo servicio. Solo administradores.
routerServicios.post(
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
  createService
);

// PUT: reemplazar un servicio por su ID. Solo administradores.
// Reemplazo completo: nombre y descripción son obligatorios.
routerServicios.put(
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
      .withMessage("El ID del servicio debe ser un número entero positivo"),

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
  updateServiceById
);

// PATCH: actualizar parcialmente un servicio por su ID. Solo administradores.
// Solo se validan los campos enviados.
routerServicios.patch(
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
      .withMessage("El ID del servicio debe ser un número entero positivo"),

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
  updateServiceById
);

// DELETE: eliminar un servicio por su ID. Solo administradores.
routerServicios.delete(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del servicio debe ser un número entero positivo"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  deleteServiceById
);

// ========================================
// 4. EXPORTAR EL ROUTER
// ========================================
export default routerServicios;
