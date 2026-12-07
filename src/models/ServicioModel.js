// exportaremos el modelo para importarlo en los controladores, el modelo contiene las consultas a la bd y la conexion
// Importamos pool desde nuestro archivo de conexión.
// pool configura la conexion y para realizar la conexion a POstgress
// lo utilizamos junto a .query(sql, [valores]) (podriamos usar connect())
// query ejecuta la consulta y conecta y desconecta de la base de datos
import { pool } from "../config/pg-connect.js";

// Importamos serviciosQueries que hemos definido en consultas.js
// y que tiene como propiedades, strings con las consultas SQL.
import { serviciosQueries } from "../bbdd/consultas.js";

// Creamos un objeto ServicioModelo que contendrá métodos que utilizaremos para trabajar con la tabla servicios.
// como hay llamadas a la bd es asincrona y await, devuelve promesa, try catch
/**
 * @typedef {Object} Servicio
 * @property {number} id - Identificador del servicio.
 * @property {string} nombre - Nombre del servicio.
 * @property {string} descripcion - Descripción del servicio.
 * @property {string|null} imagen_url - URL pública de la imagen en Cloudinary.
 * @property {string|null} imagen_public_id - public_id de Cloudinary para poder borrarla.
 */

/**
 * Modelo de acceso a la tabla `servicios`.
 * @type {Object}
 */
export const ServicioModelo = {
    /**
     * Obtiene todos los servicios.
     * @async
     * @returns {Promise<Servicio[]>} Lista de servicios encontrados.
     * @throws {Error} Si falla la consulta a PostgreSQL.
     */
    async findAll() {
        try {
            // Guardamos en la constante query el resultado de la consulta SQL
            // que obtenemos de llamar a la propiedad getAllServicices serviciosQueries.
            const query = serviciosQueries.getAllServices;

            // Ejecutamos la consulta contra PostgreSQL. Como en este caso no necesitamos enviar valores, solo pasamos query.
            // pool.query(), no tenemos que preocuparnos de abrir y cerrar conexiones manualmente.
            // El pool las gestiona por nonostros
            const result = await pool.query(query);

            // Devolvemos el array de registros encontrados. result.rows contiene los registros devueltos por PostgreSQL.
            return result.rows;
        } catch (error) {
            // Si se produce algún error, lo enviamos al controlador.
            throw error;
        }
    },
    /**
     * Crea un servicio.
     * @async
     * @param {string} nombre - Nombre del servicio.
     * @param {string} [descripcion] - Descripción opcional; si falta se guarda "Sin descripción".
     * @param {string|null} [imagenUrl] - URL pública de la imagen en Cloudinary.
     * @param {string|null} [imagenPublicId] - public_id de la imagen en Cloudinary.
     * @returns {Promise<Servicio>} Servicio recién creado.
     * @throws {Error} Si falla la consulta a PostgreSQL.
     */
    async create(nombre, descripcion, imagenUrl, imagenPublicId) {
        try {
            // Guardamos la consulta SQL de creación, utilizamos la propiedad donde viene la query.
            const query = serviciosQueries.createService;

            // Creamos un array con los valores que necesitamos pasar a la consulta.
            // $1 nombre, $2 descripcion, $3 imagen_url y $4 imagen_public_id.
            const values = [nombre, descripcion, imagenUrl ?? null, imagenPublicId ?? null];

            // Ejecutamos la consulta enviando: La query y Los valores que sustituirán a los parámetros.
            const result = await pool.query(query, values);

            // Devolvemos el primer registro del array rows.
            // RETURNING *, en la query de la propiedad createService devuelve el servicio recién creado.
            return result.rows[0];
        } catch (error) {
            // Si se produce algún error, lo enviamos al controlador.
            throw error;
        }
    },
    /**
     * Busca servicios por nombre.
     * @async
     * @param {string} serviceName - Nombre exacto a buscar.
     * @returns {Promise<Servicio[]>} Servicios que coinciden (array vacío si no hay).
     * @throws {Error} Si falla la consulta a PostgreSQL.
     */
    async findByName(serviceName) {
        try {
            // Guardamos la consulta SQL de búsqueda.
            const query = serviciosQueries.getServiceByName;

            // Creamos un array con el nombre que queremos buscar, aunque sea solo un valor siempre un array.
            // Este valor sustituirá al parámetro $1.
            const values = [serviceName];

            // Ejecutamos la consulta enviando la consulta y sus valores.
            const result = await pool.query(query, values);

            // Devolvemos los registros encontrados.
            // Si no encuentra ninguno, devolverá un array vacío.
            return result.rows;
        } catch (error) {
            // Si se produce algún error, lo enviamos al controlador.
            throw error;
        }
    },

    /**
     * Busca un servicio por su identificador.
     * @async
     * @param {number|string} id - Identificador del servicio.
     * @returns {Promise<Servicio[]>} Array con el servicio (vacío si no existe).
     * @throws {Error} Si falla la consulta a PostgreSQL.
     */
    async findById(id) {
        try {
            // Guardamos la consulta SQL de búsqueda.
            const query = serviciosQueries.getServiceById;

            // Creamos un array con el nombre que queremos buscar.
            // Este valor sustituirá al parámetro $1.
            const values = [id];

            // Ejecutamos la consulta enviando la consulta y sus valores.
            const result = await pool.query(query, values);

            // Devolvemos los registros encontrados.
            // Si no encuentra ninguno, devolverá un array vacío.
            return result.rows;
        } catch (error) {
            // Si se produce algún error, lo enviamos al controlador.
            throw error;
        }
    },

    /**
     * Actualiza un servicio aplicando solo los campos enviados.
     * @async
     * @param {number|string} id - Identificador del servicio.
     * @param {Object} datosActualizar - Campos a modificar.
     * @param {string} [datosActualizar.nombre] - Nuevo nombre del servicio.
     * @param {string} [datosActualizar.descripcion] - Nueva descripción del servicio.
     * @returns {Promise<Servicio[]>} Array con el servicio actualizado (vacío si no existe).
     * @throws {Error} Si falla la consulta a PostgreSQL.
     */
    async updateServiceById(id, datosActualizar) {
        // Guardamos la consulta SQL.
        const query = serviciosQueries.updateServiceById;

        // Preparamos los valores para PostgreSQL. si no se envia es null y si es null colease le deja el que tenia
        const values = [
            datosActualizar.nombre ?? null,
            datosActualizar.descripcion ?? null,
            datosActualizar.imagen_url ?? null,
            datosActualizar.imagen_public_id ?? null,
            id,
        ];

        // Ejecutamos la consulta.
        const result = await pool.query(query, values);

        // Devolvemos el registro actualizado.
        return result.rows;
    },

    /**
     * Elimina un servicio por su identificador.
     * @async
     * @param {number|string} id - Identificador del servicio.
     * @returns {Promise<Servicio[]>} Array con el servicio eliminado (vacío si no existe).
     * @throws {Error} Si falla la consulta a PostgreSQL.
     */
    async deleteServiceById(id) {
        try {
            // Guardamos la consulta SQL de búsqueda.
            const query = serviciosQueries.deleteServiceById;

            // Creamos un array con el nombre que queremos buscar.
            // Este valor sustituirá al parámetro $1.
            const values = [id];

            // Ejecutamos la consulta enviando la consulta y sus valores.
            const result = await pool.query(query, values);

            // Devolvemos los registros encontrados.
            // Si no encuentra ninguno, devolverá un array vacío.
            return result.rows;
        } catch (error) {
            // Si se produce algún error, lo enviamos al controlador.
            throw error;
        }
    },
};
