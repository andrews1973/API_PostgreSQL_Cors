/**
 * @fileoverview Middleware de subida de archivos con multer.
 *
 * Usamos `memoryStorage` porque la imagen no se guarda en el disco del
 * servidor: se mantiene en memoria hasta que el controlador la sube a
 * Cloudinary. El campo del formulario debe llamarse `imagen`.
 *
 * @module midelwares/upload
 */

import multer from "multer";

// Formatos de imagen permitidos.
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

// Tamaño máximo: 5 MB.
const TAMANO_MAXIMO = 5 * 1024 * 1024;

const upload = multer({
    // Guardamos el archivo en memoria (buffer), no en disco.
    storage: multer.memoryStorage(),
    limits: {
        fileSize: TAMANO_MAXIMO,
        files: 1,
    },
    fileFilter(req, file, cb) {
        if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
            return cb(
                new Error("Formato no permitido. Usa imágenes JPG, PNG o WEBP."),
            );
        }
        cb(null, true);
    },
});

/**
 * Procesa un único archivo del campo `imagen` y traduce los errores de
 * multer a respuestas 400 en lugar de dejar que lleguen como 500.
 *
 * @param {Object} req - Petición HTTP.
 * @param {Object} res - Respuesta HTTP.
 * @param {Function} next - Siguiente middleware.
 */
export const subirImagen = (req, res, next) => {
    upload.single("imagen")(req, res, (error) => {
        if (error?.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                ok: false,
                msg: "La imagen supera el tamaño máximo de 5 MB.",
            });
        }

        if (error) {
            return res.status(400).json({
                ok: false,
                msg: error.message,
            });
        }

        next();
    });
};
