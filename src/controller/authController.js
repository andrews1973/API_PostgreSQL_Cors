import bcrypt from "bcryptjs";
import { UsuarioModelo } from "../models/userModel.js"; // yo importo el modelo, podriamo importar las funciones
import { generateJWT } from "../../helpers/jwt.js";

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
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    //console.log(`El password haseado de ${name} es: ${passwordHash}`);

    // Creamos el usuario.
    const usuario = await UsuarioModelo.create(name, email, passwordHash);
    //console.log("Has creado e insertado en la bd: ");
    //console.log(usuario);

    // creamos el token

    const token = await generateJWT(usuario); // es una funcion asincrocrano que gestionamos con new Promise
    //console.log(token);

    const cookieOptions = {
      // Impide que JavaScript del navegador pueda acceder directamente a la cookie mediante document.cookie.
      httpOnly: true,

      // En producción exige HTTPS para enviar la cookie. En desarrollo local permite trabajar con HTTP.
      // Devuelve true si NODE_ENV es "production" y false en cualquier otro caso.
      secure: process.env.NODE_ENV === "production",

      // Permite enviar la cookie en peticiones del mismo sitio y en determinadas navegaciones desde otros sitios.
      // No permite todas las peticiones entre sitios diferentes.
      sameSite: "lax",

      // Tiempo de vida de la cookie: 2 horas. maxAge se expresa en milisegundos.
      maxAge: 2 * 60 * 60 * 1000,
    };

    // Enviamos el JWT al navegador mediante una cookie.
    res.cookie("token", token, cookieOptions);

    // Devolvemos una respuesta sin incluir la contraseña.
    return res.status(201).json({
      ok: true,
      msg: "Has creado un usuario",
      usuario: {
        id: usuario.id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role,
      },
      token // Temporalmente para las pruebas con Postman
    });
  } catch (error) {
    console.error(error);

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

    // Buscamos el usuario mediante el modelo.
    const userExiste = await UsuarioModelo.findById(id);

    // Comprobamos si existe el usuario.
    if (userExiste.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado ningún usuario con ese ID.",
      });
    }

    // Devolvemos el usuario encontrado.
    return res.status(200).json({
      ok: true,
      msg: "usuario encontrado correctamente.",
      usuario: userExiste,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      ok: false,
      msg: "Error al buscar el usuario.",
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
      datosActualizar,
    );

    // Comprobamos si existe el usuario.
    if (userActualizado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el usuario.",
      });
    }

    // Devolvemos el usuario actualizado.
    return res.status(200).json({
      ok: true,
      msg: "usuario actualizado correctamente.",
      userActualizado,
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
      msg: "Error al actualizar el usuario.",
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

    // Eliminamos el usuario mediante el modelo.
    const userEliminado = await UsuarioModelo.deleteUserById(id);

    // Comprobamos si existe el usuario.
    if (userEliminado.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No se ha encontrado el usuario.",
      });
    }

    // Devolvemos el resultado de la eliminación.
    return res.status(200).json({
      ok: true,
      msg: "usuario eliminado correctamente.",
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

export const getUserProfile = async (req, res) => {
    try {
        // El middleware de autenticación debe haber
        // identificado previamente al usuario.

        const usuario = req.usuario;

        return res.status(200).json({
            ok: true,
            msg: "Perfil de usuario",
            usuario,
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            ok: false,
            msg: "Error del servidor",
        });
    }
};