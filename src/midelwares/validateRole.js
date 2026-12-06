// en cualquier sitio de esta ruta en este caso:
// routerUsers.get("/profile", [validarJWT, esAdminRole], getUserProfile);
// yo puedo acceder a req.usuario, ya accediamos en getUserProfile y tambien
// accederemos desde aqui esAdminRole y los guardamos en req.usuario en validateJWT
// ...role le paso un array de roles que quiero que tengan acceso a esta ruta
export const validateRole = (...role) => {
  return (req, res, next) => {
    console.log(req.usuario, "req.usuario desde esAdminRole");

    if (!req.usuario) {
      console.log("req.usuario no existe en validateRole");
      return res.status(500).json({
        ok: false,
        msg: "error al leer req.usuario",
      });
    }

    if (!role.includes(req.usuario.role)) {
      return res.status(401).json({
        ok: false,
        msg: `El usuario con role ${req.usuario.role} no tiene permisos para realizar esta acción`,
      });
    }
    next();
  };
};
