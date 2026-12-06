
import jwt from "jsonwebtoken";

export const validarJWT = (req, res, next) => {

    // 1. Recogemos la cabecera Authorization.
    const authHeader = req.header("authorization");

    //console.log(authHeader);

    // 2. Comprobamos que exista y tenga el formato Bearer.
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            ok: false,
            msg: "No hay token o el formato es incorrecto"
        });
    }

    // 3. Extraemos el token, eliminando Bearer.
    const token = authHeader.split(" ")[1];

    //console.log(token);

    try {

        // 4. Comprobamos la firma y la validez del JWT con verify el cual comprueba:
        // que el token tenga una firma válida,  que no haya caducado, que se haya firmado con la clave secreta correspondiente.
        // esta funcion devuelve los datos que guardamos en el payload cuando generamos el jwt (id, role y name) y tambien devuelve iat, exp 
        const payload = jwt.verify(token, process.env.SECRET_KEY);

        console.log('payload desde validateJWT: ', payload);

        // 5. Guardamos los datos del usuario, podriamos guardar todo el payload,  en la petición, en el requerimiento.
        // req.usuario = payload;
        // tambien podemos guardar solo un objeto con el id y el role del usuario obetendio del payload

        req.usuario = {
            id: payload.id,
            name: payload.name,
            role: payload.role
        }

        // 6. Permitimos continuar hacia el controlador.
        next();

    } catch (error) {

        return res.status(401).json({
            ok: false,
            msg: "Token no válido o caducado"
        });
    }
};
