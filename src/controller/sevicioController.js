// ========================================
// CONTROLADOR PARA OBTENER SERVICIOS
// ========================================
import { ServicioModelo } from "../models/ServicioModel.js";

/**
 * @typedef {Object} Servicio
 * @property {number} id - Identificador del servicio.
 * @property {string} nombre - Nombre del servicio.
 * @property {string} descripcion - Descripción del servicio.
 */

/**
 * Obtiene todos los servicios.
 * @async
 * @param {import("express").Request} req - Petición HTTP.
 * @param {import("express").Response} res - Respuesta HTTP.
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
 * @param {import("express").Request} req - Petición HTTP con `nombre` y `descripcion` en el body.
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 201 con el servicio creado, 400 si falta el nombre,
 * 409 si ya existe o 500 si falla la consulta.
 */
export const createService = async (req, res) => {
  try {
    // Recogemos los datos enviados en el body.
    const { nombre, descripcion } = req.body;

    // Comprobamos si el nombre es obligatorio.
    if (!nombre) {
      return res.status(400).json({
        ok: false,
        msg: "El nombre del servicio es obligatorio",
      });
    }

    // Comprobamos si ya existe un servicio con ese nombre, devuelve un array con el servicio.
    // Si no existe, devuelve un array vacío, conexion a bd.
    const existeSevicio = await ServicioModelo.findByName(nombre);

    if (existeSevicio.length > 0) {
      return res.status(409).json({
        ok: false,
        msg: "El servicio ya existe",
      });
    }

    // Creamos el servicio.
    const servicio = await ServicioModelo.create(nombre, descripcion);

    return res.status(201).json({
      ok: true,
      msg: "Has creado un servicio",
      servicio,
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
 * Obtiene un servicio por su identificador.
 * @async
 * @param {import("express").Request} req - Petición HTTP con el ID en `req.params.id`.
 * @param {import("express").Response} res - Respuesta HTTP.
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
 * @param {import("express").Request} req - Petición HTTP con el ID en `req.params.id`
 * y los campos a cambiar en el body (`nombre` y/o `descripcion`).
 * @param {import("express").Response} res - Respuesta HTTP.
 * @returns {Promise<void>} Responde 200 con el servicio actualizado (array), 400 si no
 * se envía ningún campo, 404 si no existe o 500 si falla la consulta.
 */
export const updateServiceById = async (req, res) => {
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
    const servicioActualizado = await ServicioModelo.updateServiceById(
      id,
      datosActualizar
    );

    // Comprobamos si existe el servicio.
    if (servicioActualizado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el servicio.",
      });
    }

    // Devolvemos el servicio actualizado.
    return res.status(200).json({
      ok: true,
      msg: "Servicio actualizado correctamente.",
      servicioActualizado,
    });

  } catch (error) {
    console.log(error);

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
 * @param {import("express").Request} req - Petición HTTP con el ID en `req.params.id`.
 * @param {import("express").Response} res - Respuesta HTTP.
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

