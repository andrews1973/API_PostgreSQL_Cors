import express from "express";
import { param, body } from "express-validator";
import { validateInputs } from "../midelwares/validateInputs.js";
import { validarJWT } from "../midelwares/validateJWT.js";
import { validateRole } from "../midelwares/validateRole.js";

// ========================================
// 1. IMPORTAR LOS CONTROLADORES
// ========================================
import { createUser, deleteUserById, getUserById, getUserProfile, getUsers, loginUser, logoutUser, renewToken, updateUserById } from "../controller/authController.js";

// ========================================
// 2. CREAR EL ROUTER
// ========================================
const routerUsers = express.Router();

// ========================================
// 3. DEFINIR LAS RUTAS
// ========================================

// GET: obtener todos los Users. Solo administradores.
routerUsers.get("/", [validarJWT, validateRole("admin")], getUsers);

// POST: crear un nuevo usuario, registro, no tiene que estar logueado, no necesita token, ni rol, ni admin
routerUsers.post(
  "/register",
  [
    // Comprueba que el name no esté vacío y no supere los 100 caracteres.
    body("name")
      .trim()
      .notEmpty()
      .withMessage("El campo name es obligatorio")
      .isLength({ max: 100 })
      .withMessage("El name no puede superar los 100 caracteres"),

    // Comprueba que el email sea válido y no supere los 150 caracteres.
    body("email")
      .trim()
      .notEmpty()
      .withMessage("El campo email es obligatorio")
      .isEmail()
      .withMessage("El email no es válido")
      .isLength({ max: 150 })
      .withMessage("El email no puede superar los 150 caracteres")
      .normalizeEmail(),

    // Comprueba que el password sea obligatorio y tenga una longitud válida.
    body("password")
      .notEmpty()
      .withMessage("El campo password es obligatorio")
      .isLength({ min: 8, max: 72 })
      .withMessage("El password debe tener entre 8 y 72 caracteres"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  createUser
);

// POST: login de usuario, no tiene que estar logueado, no necesita token, ni rol, ni admin
// pero una vez logueado, el servidor le devuelve un token que el cliente tiene que guardar y enviar en cada petición
routerUsers.post(
  "/login",
  [
    // Comprueba que el email sea válido.
    body("email")
      .trim()
      .notEmpty()
      .withMessage("El campo email es obligatorio")
      .isEmail()
      .withMessage("El email no es válido")
      .normalizeEmail(),

    // Comprueba que el password sea obligatorio.
    body("password")
      .notEmpty()
      .withMessage("El campo password es obligatorio"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  loginUser
);

// POST: cerrar sesión.
// No necesita validarJWT porque queremos poder eliminar la cookie
// incluso si el token ha caducado.
routerUsers.post("/logout", logoutUser);

// GET: obtener profile de usuario
// ya estoy logueado, y el servidor tiene que comprobar que el cliente tenga el token 
// al servidor mandamos ese token por las cabeceras, authorization y bearer
// o por cookie, el servidor lo valida y me devuelve el profile del usuario
// validateRole("user", "admin") permite que el usuario logueado pueda acceder a su profile, 
// y el admin pueda acceder al profile de cualquier usuario
routerUsers.get(
  "/profile",
  [validarJWT, validateRole("user", "admin")],
  getUserProfile
);

routerUsers.get(
  "/renew",
  [validarJWT],
  renewToken
);

// GET: obtener un usuario por su ID. Solo administradores.
routerUsers.get(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del usuario debe ser un número entero positivo"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  getUserById
);

// PUT: reemplazar un usuario por su ID. Solo administradores.
// Reemplazo completo: name y email son obligatorios.
routerUsers.put(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del usuario debe ser un número entero positivo"),

    // Comprueba que el name no esté vacío y no supere los 100 caracteres.
    body("name")
      .trim()
      .notEmpty()
      .withMessage("El name es obligatorio")
      .isLength({ max: 100 })
      .withMessage("El name no puede superar los 100 caracteres"),

    // Comprueba que el email sea válido y no supere los 150 caracteres.
    body("email")
      .trim()
      .notEmpty()
      .withMessage("La email es obligatoria")
      .isEmail()
      .withMessage("El email no es válido")
      .isLength({ max: 150 })
      .withMessage("El email no puede superar los 150 caracteres")
      .normalizeEmail(),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  updateUserById
);

// PATCH: actualizar parcialmente un usuario por su ID. Solo administradores.
// Solo se validan los campos enviados.
routerUsers.patch(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del usuario debe ser un número entero positivo"),

    // Si el name viene informado, no puede estar vacío ni superar 100 caracteres.
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("El name no puede estar vacío")
      .isLength({ max: 100 })
      .withMessage("El name no puede superar los 100 caracteres"),

    // Si el email viene informado, debe ser válido y no superar 150 caracteres.
    body("email")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("La email no puede estar vacía")
      .isEmail()
      .withMessage("El email no es válido")
      .isLength({ max: 150 })
      .withMessage("El email no puede superar los 150 caracteres")
      .normalizeEmail(),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  updateUserById
);

// DELETE: eliminar un usuario por su ID. Solo administradores.
routerUsers.delete(
  "/:id",
  [
    // Comprueba que el usuario esté autenticado y sea administrador.
    validarJWT,
    validateRole("admin"),

    // Comprueba que el ID de la URL sea un número entero positivo.
    param("id")
      .isInt({ min: 1 })
      .withMessage("El ID del usuario debe ser un número entero positivo"),

    // Recoge los errores de las validaciones.
    validateInputs
  ],
  deleteUserById
);


// ========================================
// 4. EXPORTAR EL ROUTER
// ========================================
export default routerUsers;
