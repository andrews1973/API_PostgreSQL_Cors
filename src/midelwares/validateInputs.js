import { validationResult } from "express-validator";

/*
    es una función de la librería express-validator en Node.js/Express 
    que extrae los errores generados por los middlewares de validación en 
    una petición HTTP (req) y los devuelve dentro de un objeto Result.
    .maped() o .array() para mapear los errores
  */
// Crear el middleware recolector de errores

/**
 * Middleware encargado de recoger los errores generados
 * por las validaciones de express-validator.
 */
export const validateInputs = (req, res, next) => {
    // Recoge los errores acumulados durante las validaciones.
    const errores = validationResult(req);

    // Comprueba si existen errores.
    if (!errores.isEmpty()) {
        // Si hay errores, detenemos la petición y respondemos con HTTP 400.
        return res.status(400).json({
            ok: false,

            // Devuelve los errores agrupados por nombre de campo, un objeto.
            error: errores.mapped(),
        });
    }

    // Si no hay errores, continúa con el siguiente middleware o controlador.
    next();
};
