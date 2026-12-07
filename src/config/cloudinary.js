/**
 * @fileoverview Integración con Cloudinary para almacenar las imágenes.
 *
 * Las imágenes NO se guardan en PostgreSQL ni en el disco del servidor: se
 * suben a Cloudinary y en la base de datos solo se guarda la URL pública y el
 * `public_id` necesario para poder borrarlas o reemplazarlas.
 *
 * Requiere las variables de entorno:
 * - CLOUDINARY_CLOUD_NAME
 * - CLOUDINARY_API_KEY
 * - CLOUDINARY_API_SECRET
 * - CLOUDINARY_FOLDER (carpeta raíz dentro de Cloudinary)
 *
 * @module config/cloudinary
 */

import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

/**
 * Sube un archivo a Cloudinary usando el buffer que nos da multer.
 *
 * @async
 * @param {Object} file - Archivo de multer (`req.file`).
 * @param {Buffer} file.buffer - Contenido binario de la imagen.
 * @param {string} carpeta - Subcarpeta de destino (`productos` o `servicios`).
 * @returns {Promise<{url: string, publicId: string}>} URL pública y public_id.
 * @throws {Error} Si Cloudinary rechaza la subida.
 */
export function subirImagenCloudinary(file, carpeta) {
    return new Promise((resolve, reject) => {
        const carpetaDestino = process.env.CLOUDINARY_FOLDER
            ? `${process.env.CLOUDINARY_FOLDER}/${carpeta}`
            : carpeta;

        // upload_stream permite subir un buffer sin escribir un archivo temporal.
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: carpetaDestino,
                resource_type: "image",
            },
            (error, resultado) => {
                if (error) return reject(error);

                resolve({
                    url: resultado.secure_url,
                    publicId: resultado.public_id,
                });
            },
        );

        // Enviamos el buffer de multer al stream de Cloudinary.
        stream.end(file.buffer);
    });
}

/**
 * Elimina una imagen de Cloudinary a partir de su `public_id`.
 * Es "best-effort": si falla, solo se registra en consola para no romper la
 * operación principal (actualizar o borrar el registro en la BD).
 *
 * @async
 * @param {string|null|undefined} publicId - Identificador de Cloudinary.
 * @returns {Promise<void>}
 */
export async function borrarImagenCloudinary(publicId) {
    if (!publicId) return;

    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.error(
            `No se pudo borrar la imagen de Cloudinary (${publicId}):`,
            error.message,
        );
    }
}
