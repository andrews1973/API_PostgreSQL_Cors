// ========================================
// CONTROLADOR PARA OBTENER SERVICIOS
// ========================================
import { ProductoModelo } from "../models/ProductoModel.js";

/**
 * @typedef {Object} Producto
 * @property {number} id - Identificador del producto.
 * @property {string} nombre - Nombre del producto.
 * @property {string} descripcion - Descripción del producto.
 */

/**
 * Obtiene todos los productos.
 * @async
 * @param {import("express").Request} req - Petición HTTP.
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con la lista o 500 si falla la consulta.
 */
export const getProducts = async (req, res) => {
  try {
    // Buscamos todos los productos.
    const productos = await ProductoModelo.findAll();

    // Devolvemos los productos encontrados.
    return res.status(200).json({
      ok: true,
      msg: "Productos encontrados",
      productos,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor",
    });
  }
};

// ========================================
// CONTROLADOR PARA CREAR SERVICIOS
// ========================================

/**
 * Crea un producto nuevo.
 * @async
 * @param {import("express").Request} req - Petición HTTP con `nombre` y `descripcion` en el body.
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 201 con el producto creado, 400 si falta el nombre,
 * 409 si ya existe o 500 si falla la consulta.
 */
export const createProduct = async (req, res) => {
  try {
    // Recogemos los datos enviados en el body.
    const { nombre, descripcion } = req.body;

    // Comprobamos si el nombre es obligatorio.
    if (!nombre) {
      return res.status(400).json({
        ok: false,
        msg: "El nombre del producto es obligatorio",
      });
    }

    // Comprobamos si ya existe un producto con ese nombre.
    // Si no existe, devuelve un array vacío.
    const existe = await ProductoModelo.findByName(nombre);

    if (existe.length > 0) {
      return res.status(409).json({
        ok: false,
        msg: "El producto ya existe",
      });
    }

    // Creamos el producto.
    const producto = await ProductoModelo.create(nombre, descripcion);

    return res.status(201).json({
      ok: true,
      msg: "Has creado un producto",
      producto,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor",
    });
  }
};

// ========================================
// CONTROLADOR PARA OBTENER UN SERVICIO
// ========================================
/**
 * Obtiene un producto por su identificador.
 * @async
 * @param {import("express").Request} req - Petición HTTP con el ID en `req.params.id`.
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el producto (array), 404 si no existe
 * o 500 si falla la consulta.
 */
export const getProductById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Buscamos el producto mediante el modelo.
    const producto = await ProductoModelo.findById(id);

    // Comprobamos si existe el producto.
    if (producto.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado ningún producto con ese ID.",
      });
    }

    // Devolvemos el producto encontrado.
    return res.status(200).json({
      ok: true,
      msg: "Producto encontrado correctamente.",
      producto,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error al buscar el producto.",
    });
  }
};

// ========================================
// CONTROLADOR PARA ACTUALIZAR UN SERVICIO
// ========================================

/**
 * Actualiza un producto existente.
 * @async
 * @param {import("express").Request} req - Petición HTTP con el ID en `req.params.id`
 * y los campos a cambiar en el body (`nombre` y/o `descripcion`).
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el producto actualizado (array), 400 si no
 * se envía ningún campo, 404 si no existe o 500 si falla la consulta.
 */
export const updateProductById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Recogemos los datos que queremos actualizar.
    const datosActualizar = req.body;

    // Comprobamos que se envíen datos para actualizar.
    if (
      datosActualizar.nombre === undefined &&
      datosActualizar.descripcion === undefined
    ) {
      return res.status(400).json({
        ok: false,
        msg: "Debes enviar algún dato para actualizar.",
      });
    }

    // Llamamos al modelo pasando el ID y el objeto.
    const productoActualizado = await ProductoModelo.updateProductById(
      id,
      datosActualizar
    );

    // Comprobamos si existe el producto.
    if (productoActualizado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el producto.",
      });
    }

    // Devolvemos el producto actualizado.
    return res.status(200).json({
      ok: true,
      msg: "Producto actualizado correctamente.",
      productoActualizado,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error al actualizar el producto.",
    });
  }
};

// ========================================
// CONTROLADOR PARA BORRAR UN SERVICIO
// ========================================
/**
 * Elimina un producto por su identificador.
 * @async
 * @param {import("express").Request} req - Petición HTTP con el ID en `req.params.id`.
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el producto eliminado (array), 404 si no
 * existe o 500 si falla la consulta.
 */
export const deleteProductById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Eliminamos el producto mediante el modelo.
    const productoEliminado = await ProductoModelo.deleteProductById(id);

    // Comprobamos si existe el producto.
    if (productoEliminado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el producto.",
      });
    }

    // Devolvemos el resultado de la eliminación.
    return res.status(200).json({
      ok: true,
      msg: "Producto eliminado correctamente.",
      productoEliminado,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor.",
    });
  }
};

