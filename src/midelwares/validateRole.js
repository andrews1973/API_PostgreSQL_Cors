// Restringe una ruta a uno o varios roles.
// Uso en las rutas:
//   routerUsers.get("/profile", [validarJWT, validateRole("user", "admin")], getUserProfile);
//   routerProductos.post("/", [validarJWT, validateRole("admin"), ...], createProduct);
// validarJWT debe ejecutarse SIEMPRE antes que validateRole, porque es quien
// verifica el token y guarda el usuario en req.usuario.
export const validateRole = (...role) => {
  return (req, res, next) => {
    // Si no hay usuario en la petición, el middleware validarJWT no se ha
    // ejecutado o el token no era válido: el usuario no está autenticado.
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        msg: "No autenticado",
      });
    }

    // Normalizamos a minúsculas para que "Admin" y "admin" cuenten igual.
    const rolesPermitidos = role.map((r) => String(r).toLowerCase());
    const rolUsuario = String(req.usuario.role).toLowerCase();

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
