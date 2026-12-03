import { validationResult } from "express-validator";

/*
    es una función de la librería express-validator en Node.js/Express 
    que extrae los errores generados por los middlewares de validación en 
    una petición HTTP (req) y los devuelve dentro de un objeto Result.
    .maped() o .array() para mapear los errores
*/

export const validateInputs = (req, res, next) => {
    // Recoge los errores acumulados durante las validaciones.
    const errores = validationResult(req); 

    // Comprueba si existen errores.
    if (!errores.isEmpty()) {
        // Si hay errores, detenemos la petición y respondemos con HTTP 400, return
        // devuelve un objeto JavaScript con los errores de validación 
        return res.status(400).json({
            ok: false,
            error: errores.mapped(),
            // mapped() → accedes a los errores por nombre de campo.
            // array() → recorres todos los errores independientemente del campo.
            // agrupados por nombre de campo. Si queremos obtener solo el mensaje:
            // errores.mapped().id.msg
            // errores.mapped().nombre.msg
            // errores.mapped().descripcion.msg
            // const mensajes = errores.array().map(error => error.msg);
            // Así no dependes de que el campo se llame id, nombre, descripcion o cualquier otro
        });
    }

    // Si no hay errores, continúa con el siguiente middleware o controlador.
    next();
};
