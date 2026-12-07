/**
 * @fileoverview Controladores HTTP de productos.
 * @module controller/productos
 */

// ========================================
// CONTROLADOR PARA OBTENER PRODUCTOS
// ========================================
import { ProductoModelo } from "../models/ProductoModel.js";
import {
  subirImagenCloudinary,
  borrarImagenCloudinary,
} from "../config/cloudinary.js";

/**
 * Obtiene todos los productos.
 * @async
 * @param {Object} req - Petición HTTP.
 * @param {Object} res - Respuesta HTTP.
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
// CONTROLADOR PARA CREAR PRODUCTOS
// ========================================

/**
 * Crea un producto nuevo.
 * @async
 * @param {Object} req - Petición HTTP con `nombre` y `descripcion` en el body.
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 201 con el producto creado, 400 si falta el nombre,
 * 409 si ya existe o 500 si falla la consulta.
 */
export const createProduct = async (req, res) => {
  // Guardamos el public_id de la imagen subida para poder deshacerla si falla
  // la inserción en la base de datos.
  let imagenPublicId = null;

  try {
    // Recogemos los datos enviados en el body (con multer llegan desde form-data).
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

    // Si se ha enviado una imagen, la subimos a Cloudinary.
    let imagenUrl = null;
    if (req.file) {
      const imagen = await subirImagenCloudinary(req.file, "productos");
      imagenUrl = imagen.url;
      imagenPublicId = imagen.publicId;
    }

    // Creamos el producto.
    const producto = await ProductoModelo.create(
      nombre,
      descripcion,
      imagenUrl,
      imagenPublicId,
    );

    return res.status(201).json({
      ok: true,
      msg: "Has creado un producto",
      producto,
    });

  } catch (error) {
    console.log(error);

    // Si la subida funcionó pero la BD falló, evitamos dejar una imagen huérfana.
    if (imagenPublicId) {
      await borrarImagenCloudinary(imagenPublicId);
    }

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor",
    });
  }
};

// ========================================
// CONTROLADOR PARA OBTENER UN PRODUCTO
// ========================================
/**
 * Obtiene un producto por su identificador.
 * @async
 * @param {Object} req - Petición HTTP con el ID en `req.params.id`.
 * @param {Object} res - Respuesta HTTP.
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
// CONTROLADOR PARA ACTUALIZAR UN PRODUCTO
// ========================================

/**
 * Actualiza un producto existente.
 * @async
 * @param {Object} req - Petición HTTP con el ID en `req.params.id`
 * y los campos a cambiar en el body (`nombre` y/o `descripcion`).
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el producto actualizado (array), 400 si no
 * se envía ningún campo, 404 si no existe o 500 si falla la consulta.
 */
export const updateProductById = async (req, res) => {
  // public_id de la imagen nueva, para poder borrarla si algo falla después.
  let imagenPublicIdNueva = null;

  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Solo aceptamos los campos editables. Las imágenes se gestionan con req.file,
    // así el cliente no puede inyectar imagen_url o imagen_public_id a mano.
    const datosActualizar = {
      nombre: req.body.nombre,
      descripcion: req.body.descripcion,
    };

    // Comprobamos que se envíen datos o una imagen para actualizar.
    if (
      datosActualizar.nombre === undefined &&
      datosActualizar.descripcion === undefined &&
      !req.file
    ) {
      return res.status(400).json({
        ok: false,
        msg: "Debes enviar algún dato o una imagen para actualizar.",
      });
    }

    // Necesitamos el registro actual para conocer su imagen anterior.
    const productoActual = await ProductoModelo.findById(id);

    if (productoActual.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el producto.",
      });
    }

    // Si se envía una imagen nueva, la subimos y preparamos los campos.
    if (req.file) {
      const imagen = await subirImagenCloudinary(req.file, "productos");
      datosActualizar.imagen_url = imagen.url;
      datosActualizar.imagen_public_id = imagen.publicId;
      imagenPublicIdNueva = imagen.publicId;
    }

    // Llamamos al modelo pasando el ID y el objeto.
    const productoActualizado = await ProductoModelo.updateProductById(
      id,
      datosActualizar
    );

    // Comprobamos si existe el producto.
    if (productoActualizado.length === 0) {
      if (imagenPublicIdNueva) {
        await borrarImagenCloudinary(imagenPublicIdNueva);
      }
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el producto.",
      });
    }

    // Si hemos subido una imagen nueva, borramos la anterior de Cloudinary.
    if (imagenPublicIdNueva && productoActual[0].imagen_public_id) {
      await borrarImagenCloudinary(productoActual[0].imagen_public_id);
    }

    // Devolvemos el producto actualizado.
    return res.status(200).json({
      ok: true,
      msg: "Producto actualizado correctamente.",
      productoActualizado,
    });

  } catch (error) {
    console.log(error);

    if (imagenPublicIdNueva) {
      await borrarImagenCloudinary(imagenPublicIdNueva);
    }

    return res.status(500).json({
      ok: false,
      msg: "Error al actualizar el producto.",
    });
  }
};

// ========================================
// CONTROLADOR PARA BORRAR UN PRODUCTO
// ========================================
/**
 * Elimina un producto por su identificador.
 * @async
 * @param {Object} req - Petición HTTP con el ID en `req.params.id`.
 * @param {Object} res - Respuesta HTTP.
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

    // Borramos la imagen asociada de Cloudinary (si tenía).
    // Usamos el registro devuelto por RETURNING *.
    await borrarImagenCloudinary(productoEliminado[0].imagen_public_id);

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

