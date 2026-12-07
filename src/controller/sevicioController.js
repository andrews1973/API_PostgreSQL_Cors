/**
 * @fileoverview Controladores HTTP de servicios.
 * @module controller/servicios
 */

// ========================================
// CONTROLADOR PARA OBTENER SERVICIOS
// ========================================
import { ServicioModelo } from "../models/ServicioModel.js";
import {
  subirImagenCloudinary,
  borrarImagenCloudinary,
} from "../config/cloudinary.js";

/**
 * Obtiene todos los servicios.
 * @async
 * @param {Object} req - Petición HTTP.
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con la lista o 500 si falla la consulta.
 */
export const getServices = async (req, res) => {
  try {
    // Buscamos todos los servicios, llamada a la base de datos, que tendra una latencia, await.
    const servicios = await ServicioModelo.findAll();

    // Devolvemos los servicios encontrados y si no encuentra nada va al error.
    return res.status(200).json({
      ok: true,
      msg: "Servicios encontrados",
      servicios,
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
 * Crea un servicio nuevo.
 * @async
 * @param {Object} req - Petición HTTP con `nombre` y `descripcion` en el body.
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 201 con el servicio creado, 400 si falta el nombre,
 * 409 si ya existe o 500 si falla la consulta.
 */
export const createService = async (req, res) => {
  // Guardamos el public_id de la imagen subida para poder deshacerla si falla
  // la inserción en la base de datos.
  let imagenPublicId = null;

  try {
    // Recogemos los datos enviados en el body (con multer llegan desde form-data).
    const { nombre, descripcion } = req.body;

    // Comprobamos si ya existe un servicio con ese nombre, devuelve un array con el servicio.
    // Si no existe, devuelve un array vacío, conexion a bd.
    const existeSevicio = await ServicioModelo.findByName(nombre);

    if (existeSevicio.length > 0) {
      return res.status(409).json({
        ok: false,
        msg: "El servicio ya existe",
      });
    }

    // Si se ha enviado una imagen, la subimos a Cloudinary.
    let imagenUrl = null;
    if (req.file) {
      const imagen = await subirImagenCloudinary(req.file, "servicios");
      imagenUrl = imagen.url;
      imagenPublicId = imagen.publicId;
    }

    // Creamos el servicio.
    const servicio = await ServicioModelo.create(
      nombre,
      descripcion,
      imagenUrl,
      imagenPublicId,
    );

    return res.status(201).json({
      ok: true,
      msg: "Has creado un servicio",
      servicio,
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
// CONTROLADOR PARA OBTENER UN SERVICIO
// ========================================
/**
 * Obtiene un servicio por su identificador.
 * @async
 * @param {Object} req - Petición HTTP con el ID en `req.params.id`.
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el servicio (array), 404 si no existe
 * o 500 si falla la consulta.
 */
export const getServiceById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Buscamos el servicio mediante el modelo.
    const servicio = await ServicioModelo.findById(id);

    // Comprobamos si existe el servicio.
    if (servicio.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado ningún servicio con ese ID.",
      });
    }

    // Devolvemos el servicio encontrado.
    return res.status(200).json({
      ok: true,
      msg: "Servicio encontrado correctamente.",
      servicio,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error al buscar el servicio.",
    });
  }
};

// ========================================
// CONTROLADOR PARA ACTUALIZAR UN SERVICIO
// ========================================

/**
 * Actualiza un servicio existente.
 * @async
 * @param {Object} req - Petición HTTP con el ID en `req.params.id`
 * y los campos a cambiar en el body (`nombre` y/o `descripcion`).
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el servicio actualizado (array), 400 si no
 * se envía ningún campo, 404 si no existe o 500 si falla la consulta.
 */
export const updateServiceById = async (req, res) => {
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
    const servicioActual = await ServicioModelo.findById(id);

    if (servicioActual.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el servicio.",
      });
    }

    // Si se envía una imagen nueva, la subimos y preparamos los campos.
    if (req.file) {
      const imagen = await subirImagenCloudinary(req.file, "servicios");
      datosActualizar.imagen_url = imagen.url;
      datosActualizar.imagen_public_id = imagen.publicId;
      imagenPublicIdNueva = imagen.publicId;
    }

    // Llamamos al modelo pasando el ID y el objeto.
    const servicioActualizado = await ServicioModelo.updateServiceById(
      id,
      datosActualizar
    );

    // Comprobamos si existe el servicio.
    if (servicioActualizado.length === 0) {
      if (imagenPublicIdNueva) {
        await borrarImagenCloudinary(imagenPublicIdNueva);
      }
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el servicio.",
      });
    }

    // Si hemos subido una imagen nueva, borramos la anterior de Cloudinary.
    if (imagenPublicIdNueva && servicioActual[0].imagen_public_id) {
      await borrarImagenCloudinary(servicioActual[0].imagen_public_id);
    }

    // Devolvemos el servicio actualizado.
    return res.status(200).json({
      ok: true,
      msg: "Servicio actualizado correctamente.",
      servicioActualizado,
    });

  } catch (error) {
    console.log(error);

    if (imagenPublicIdNueva) {
      await borrarImagenCloudinary(imagenPublicIdNueva);
    }

    return res.status(500).json({
      ok: false,
      msg: "Error al actualizar el servicio.",
    });
  }
};

// ========================================
// CONTROLADOR PARA BORRAR UN SERVICIO
// ========================================
/**
 * Elimina un servicio por su identificador.
 * @async
 * @param {Object} req - Petición HTTP con el ID en `req.params.id`.
 * @param {Object} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el servicio eliminado (array), 404 si no
 * existe o 500 si falla la consulta.
 */
export const deleteServiceById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Eliminamos el servicio mediante el modelo.
    const servicioEliminado = await ServicioModelo.deleteServiceById(id);

    // Comprobamos si existe el servicio.
    if (servicioEliminado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el servicio.",
      });
    }

    // Borramos la imagen asociada de Cloudinary (si tenía).
    // Usamos el registro devuelto por RETURNING *.
    await borrarImagenCloudinary(servicioEliminado[0].imagen_public_id);

    // Devolvemos el resultado de la eliminación.
    return res.status(200).json({
      ok: true,
      msg: "Servicio eliminado correctamente.",
      servicioEliminado,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor.",
    });
  }
};

