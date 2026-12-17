import jwt from "jsonwebtoken";

export const validarJWT = (req, res, next) => {
    // 1. Recogemos la cabecera Authorization.
    const authHeader = req.header("authorization");

    // 2. El token puede llegar por dos vías:
    //    - Cabecera "Authorization: Bearer <token>" (Postman, frontend, aplicaciones moviles etc.).
    //    - Cookie "token", que se guarda en el navegador al hacer login o registro.
    //    cookie-parser deja las cookies disponibles en req.cookies.
    //    permite utilizar Postman con Bearer y, posteriormente, cookies HttpOnly desde el navegador
    let token;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.slice(7);  // Quitamos el prefijo "Bearer " para quedarnos con el token.
    } else {
        token = req.cookies?.token; // Si no hay Bearer, obtiene el token de la cookie HttpOnly.
    }
    /*
        const token = authHeader?.startsWith("Bearer ")
            ? authHeader.slice(7)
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

        // 5. Guardamos los datos del usuario, podriamos guardar todo el payload en el requerimiento.
        // req.usuario = payload;
        // tambien podemos guardar solo un objeto con el id y el role del usuario obetendio del payload, cogo tambien en name 
        // para mostrarlo en el profile del usuario
        // req.usuario queda disponible en todos los middlewares y controladores de la ruta que se ejecuten después de validarJWT, 
        // y durante esa petición HTTP, gracias al objeto req (request) de Express.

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
