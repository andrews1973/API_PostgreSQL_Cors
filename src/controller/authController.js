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

    // encriptar la contraseña, es como la guardaremos en la bd
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    //console.log(`El password haseado de ${name} es: ${passwordHash}`);

    // Creamos el usuario.
    const usuario = await UsuarioModelo.create(name, email, passwordHash);
    //console.log("Has creado e insertado en la bd: ");
    //console.log(usuario);

    // creamos el token

    // como hemos creado la funcion asincrona que gestionamos con new Promise, await
    const token = await generateJWT(usuario); 
    //console.log(token);

    const cookieOptions = {
      // Impide que JavaScript del navegador pueda acceder directamente a la cookie mediante document.cookie.
      httpOnly: true,

      // En producción exige HTTPS para enviar la cookie. En desarrollo local permite trabajar con HTTP.
      // Devuelve true si NODE_ENV es "production" y false en cualquier otro caso.
      secure: process.env.NODE_ENV === "production",

      // Permite enviar la cookie en peticiones del mismo sitio y en determinadas navegaciones desde otros sitios.
      // No permite todas las peticiones entre sitios diferentes.
      sameSite: "none",

      // Tiempo de vida de la cookie: 2 horas. maxAge se expresa en milisegundos.
      maxAge: 2 * 60 * 60 * 1000,
    };

    // Enviamos el JWT al navegador mediante una cookie.
    res.cookie("token", token, cookieOptions);

    // Devolvemos una respuesta sin incluir la contraseña.
    const respuesta = {
      ok: true,
      msg: "Has creado un usuario",
      usuario: {
        id: usuario.id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role,
      },
    };

    // TEMPORAL: en producción el token solo viaja en la cookie httpOnly.
    if (process.env.NODE_ENV !== "production") {
      respuesta.token = token;
    }

    return res.status(201).json(respuesta);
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
// CONTROLADOR PARA OBTENER LOGIN DE UN USUARIO
// ======================================== 

export const loginUser = async (req, res) => {
  try {
    // Recogemos los datos enviados en el body.
    const { email, password } = req.body;

    // comprobamos si no existe el usuario con ese email 
    // ademas usamos la funcion findByEmailForLogin que devuelve el usuario con ese email, 
    // si no existe devuelve un array vacio
    const usuarioExiste = await UsuarioModelo.findByEmailForLogin(email);

    if (usuarioExiste.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "email (o contraseña es incorrecto)",
      });
    }

    // Obtenemos el usuario encontrado como es un array.
    const usuarioEncontrado = usuarioExiste[0];

    // comprobamos si la contraseña es correcta
    // bcrypt.compare compara la contraseña haseada de la bd 
    // con la contraseña que nos llega en el body, devuelve true o false
    const passwordCorrecto = await bcrypt.compare(
      password,
      usuarioEncontrado.password
    );

    if (!passwordCorrecto) {
      return res.status(401).json({
        ok: false,
        msg: "La contraseña (o el email no es correcto)",
      });
    }

    // generar igual que en el registro el token y envarlo 
    // tambien mediante una cookie httpOnly, secure, sameSite y maxAge
    const token = await generateJWT(usuarioEncontrado);

    // Opciones para la cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Solo en producción
      sameSite: "none",
      maxAge: 2 * 60 * 60 * 1000, // 2 horas
    };

    // Enviamos el JWT al navegador mediante una cookie
    res.cookie("token", token, cookieOptions);

    // crear un objeto user para devolverlo sin la contraseña
    const usuarioLogueado = {
      uid: usuarioEncontrado.id,
      name: usuarioEncontrado.name,
      email: usuarioEncontrado.email,
      role: usuarioEncontrado.role,
    };

    // Devolvemos el usuario encontrado.
    const respuesta = {
      ok: true,
      msg: "usuario logueado correctamente.",
      usuario: usuarioLogueado,
    };

    // TEMPORAL: en producción el token solo viaja en la cookie httpOnly.
    if (process.env.NODE_ENV !== "production") {
      respuesta.token = token;
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log(error);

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
      msg: "Error del servidor",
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
        /*
          generateJWT() crea el token y guarda dentro del payload los datos que queremos incluir, por ejemplo id, name y role.
          jwt.verify() dentro de validateJWT, verifica la firma y la caducidad del token. Si es válido, devuelve los datos del payload.
          creamos una propiedad llamada usuario dentro del objeto req y guardamos ahí los datos recuperados del token en el payload
          req.usuario = { id: payload.id, name: payload.name, role: payload.role} guarda esos datos del payload en la petición(req).
          next() permite que Express continúe con el siguiente middleware o controlador de esa ruta.
          getUserProfile(req, res) dentro del controller recibe el mismo objeto req y puede acceder a los datos que guardamos en req.usuario
        */

        const usuario = req.usuario;
        console.log(usuario, 'req.usuaro desde authcontroller');

        return res.status(200).json({
            ok: true,
            msg: `Perfil del usuario ${usuario.name}`,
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

export const renewToken = async (req, res) => {

  // Recogemos los datos del usuario desde req.usuario, que fueron guardados por el middleware validarJWT.
  const usuario = req.usuario;
  console.log(usuario, 'req.usuario desde renewToken');

  if (!req.usuario) {
    console.log("req.usuario no existe en renewToken");
    return res.status(500).json({
      ok: false,
      msg: "Error al leer req.usuario",
    });
  }

  // Generamos un nuevo token.
  const token = await generateJWT(usuario);

  // Opciones para la cookie
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Solo en producción
    sameSite: "none",
    maxAge: 2 * 60 * 60 * 1000, // 2 horas
  };
  
  // Enviamos el nuevo JWT al navegador mediante una cookie
  res.cookie("token", token, cookieOptions);

  const respuesta = {
    ok: true,
    msg: "Token renovado correctamente",
    usuario,
  };

  // TEMPORAL: en producción el token solo viaja en la cookie httpOnly.
  if (process.env.NODE_ENV !== "production") {
    respuesta.token = token;
  }

  return res.status(200).json(respuesta);
};

// ========================================
// CONTROLADOR PARA CERRAR SESIÓN
// ========================================

export const logoutUser = (req, res) => {
  // Eliminamos la cookie JWT del navegador.
  // Las opciones deben coincidir con las utilizadas al crearla.
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "none",
    path: "/",
  });

  return res.status(200).json({
    ok: true,
    msg: "Sesión cerrada correctamente",
  });
};