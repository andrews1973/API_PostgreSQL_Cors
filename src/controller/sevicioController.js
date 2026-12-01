// ========================================
// CONTROLADOR PARA OBTENER SERVICIOS
// ========================================
import { ServicioModelo } from "../models/ServicioModel.js";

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

