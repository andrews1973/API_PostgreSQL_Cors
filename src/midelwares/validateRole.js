// Restringe una ruta a uno o varios roles.
// ejemplo de uso en las rutas:
//   routerUsers.get("/profile", [validarJWT, validateRole("user", "admin")], getUserProfile);
//   routerProductos.post("/", [validarJWT, validateRole("admin"), ...], createProduct);
// validarJWT debe ejecutarse SIEMPRE antes que validateRole, porque es quien
// verifica el token y guarda en req.usuario los datos que hemos querido guardar del payload.
export const validateRole = (...role) => {
  return (req, res, next) => {
    // Si no hay req.usuario en la petición, sera que el middleware validarJWT no se ha
    // ejecutado o el token no era válido: el usuario no está autenticado.
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        msg: "No autenticado",
      });
    }

    // Si pasamos aquí, es que el usuario está autenticado y req.usuario contiene los datos del payload del JWT.
    // Normalizamos a minúsculas para que "Admin" y "admin" cuenten igual, mapeando el array role y
    // convierte el rol del usuario recibido en req.usuario.role en minusculas
    const rolesPermitidos = role.map((r) => String(r).toLowerCase());
    const rolUsuario = String(req.usuario.role).toLowerCase(); 

    // Comprueba si el rol del usuario rolUsuario no está incluido en el array rolesPermitidos.
    // 403: el usuario está autenticado, pero su rol no tiene permiso.
    if (!rolesPermitidos.includes(rolUsuario)) {
      return res.status(403).json({
        ok: false,
        msg: `El usuario con role ${req.usuario.role} no tiene permisos para realizar esta acción`,
      });
    }
    next();
  };
};
