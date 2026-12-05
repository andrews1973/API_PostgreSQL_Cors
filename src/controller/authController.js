import { UsuarioModelo } from "../models/userModel.js";
import bcrypt from "bcryptjs";


export const getUsers = async (req, res) => {
  try {
    // Buscamos todos los Users.
    const Users = await UsuarioModelo.findAll();

    // Devolvemos los Users encontrados.
    return res.status(200).json({
      ok: true,
      msg: "Users encontrados",
      Users,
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
// CONTROLADOR PARA CREAR USUARIOS
// ========================================

export const createUser = async (req, res) => {
  try {
    // Recogemos los datos enviados en el body. El rol no se acepta desde el cliente: la base de datos asigna 'user' por defecto.
    const { name, email, password } = req.body;

    const existeUserMail = await UsuarioModelo.findByEmail(email); // devuelve un usuario con ese mail

    if (existeUserMail.length > 0) {
      return res.status(409).json({
        ok: false,
        msg: "Ya existe un usuario con ese email",
      });
    }

    // encriptar la contraseña
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(password, salt); 
      console.log('passwod haseado', passwordHash);

    // Creamos el User.
    const User = await UsuarioModelo.create(name, email, passwordHash);

    return res.status(201).json({
      ok: true,
      msg: "Has creado un User",
      User,
    });

  } catch (error) {
    console.log(error);

    // Código de PostgreSQL para violación de unicidad, es decir 
    // dos peticiones simultáneas podrían pasar ambas 
    // el if y una fallaría al insertar por el UNIQUE. Eso ya lo cubres con el catch del código 23505
    if (error.code === "23505") {
      return res.status(409).json({
        ok: false,
        msg: "El email ya está registrado",
      });
    }

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor",
    });
  }
};

// ========================================
// CONTROLADOR PARA OBTENER UN USUARIO
// ========================================

export const getUserById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Buscamos el User mediante el modelo.
    const userExiste = await UsuarioModelo.findById(id);

    // Comprobamos si existe el User.
    if (userExiste.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado ningún User con ese ID.",
      });
    }

    // Devolvemos el User encontrado.
    return res.status(200).json({
      ok: true,
      msg: "User encontrado correctamente.",
      User: userExiste,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error al buscar el User.",
    });
  }
};

// ========================================
// CONTROLADOR PARA ACTUALIZAR UN USUARIO
// ========================================

export const updateUserById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Recogemos los datos que queremos actualizar.
    const datosActualizar = req.body;

    // Comprobamos que se envíen datos para actualizar.
    if (
      datosActualizar.name === undefined &&
      datosActualizar.email === undefined 
    ) {
      return res.status(400).json({
        ok: false,
        msg: "Debes enviar algún dato para actualizar, nombre o mail.",
      });
    }

    // Llamamos al modelo pasando el ID y el objeto.
    const userActualizado = await UsuarioModelo.updateUserById(
      id,
      datosActualizar
    );

    // Comprobamos si existe el User.
    if (userActualizado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el User.",
      });
    }

    // Devolvemos el User actualizado.
    return res.status(200).json({
      ok: true,
      msg: "User actualizado correctamente.",
      UserActualizado,
    });

  } catch (error) {
    console.log(error);

    // Código de PostgreSQL para violación de unicidad del email.
    if (error.code === "23505") {
      return res.status(409).json({
        ok: false,
        msg: "El email ya está registrado",
      });
    }

    return res.status(500).json({
      ok: false,
      msg: "Error al actualizar el User.",
    });
  }
};

// ========================================
// CONTROLADOR PARA BORRAR UN USUARIO
// ========================================

export const deleteUserById = async (req, res) => {
  try {
    // Recogemos el ID de los parámetros de la URL.
    const { id } = req.params;

    // Eliminamos el User mediante el modelo.
    const userEliminado = await UsuarioModelo.deleteUserById(id);

    // Comprobamos si existe el User.
    if (userEliminado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el User.",
      });
    }

    // Devolvemos el resultado de la eliminación.
    return res.status(200).json({
      ok: true,
      msg: "User eliminado correctamente.",
      userEliminado,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error del servidor.",
    });
  }
};

