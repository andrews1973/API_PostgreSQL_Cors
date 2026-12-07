import jwt from "jsonwebtoken";

export const validarJWT = (req, res, next) => {
    // 1. Recogemos la cabecera Authorization.
    const authHeader = req.header("authorization");

    // 2. El token puede llegar por dos vías:
    //    - Cabecera "Authorization: Bearer <token>" (Postman, frontend, etc.).
    //    - Cookie "token", que se guarda en el navegador al hacer login o registro.
    //    cookie-parser deja las cookies disponibles en req.cookies.
    //    permite utilizar Postman con Bearer y, posteriormente, cookies HttpOnly desde el navegador
    let token;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.slice(7);
    } else {
        token = req.cookies?.token;
    }
    /*
        const token = authHeader?.startsWith("Bearer ")
            ? authHeader.slice(7) // Quitamos el prefijo "Bearer " para quedarnos con el token.
            : req.cookies?.token;
    */
    // 3. Si no hay token por ninguna de las dos vías, no está autenticado.
    if (!token) {
        return res.status(401).json({
            ok: false,
            msg: "No hay token o el formato es incorrecto",
        });
    }

    //console.log(token);

    try {
        // 4. Comprobamos la firma y la validez del JWT con verify el cual comprueba:
        // que el token tenga una firma válida,  que no haya caducado, que se haya firmado con la clave secreta correspondiente.
        // esta funcion devuelve los datos que guardamos en el payload cuando generamos el jwt (id, role y name) y tambien devuelve iat, exp
        const payload = jwt.verify(token, process.env.SECRET_KEY);

        console.log("payload desde validateJWT: ", payload);

        // 5. Guardamos los datos del usuario, podriamos guardar todo el payload,  en la petición, en el requerimiento.
        // req.usuario = payload;
        // tambien podemos guardar solo un objeto con el id y el role del usuario obetendio del payload

        req.usuario = {
            id: payload.id,
            name: payload.name,
            role: payload.role,
        };

        // 6. Permitimos continuar hacia el controlador.
        next();
    } catch (error) {
        return res.status(401).json({
            ok: false,
            msg: "Token no válido o caducado",
        });
    }
};
