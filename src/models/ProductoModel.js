// Importamos pool desde nuestro archivo de conexión.
// pool nos permite ejecutar consultas contra PostgreSQL.
import { pool } from "../config/pg-connect.js";

// Importamos las consultas SQL que hemos definido.
import { productosQueries } from "../bbdd/consultas.js";

// Creamos un objeto que contendrá los métodos
// que utilizaremos para trabajar con la tabla productos.
/**
 * @typedef {Object} Producto
 * @property {number} id - Identificador del producto.
 * @property {string} nombre - Nombre del producto.
 * @property {string} descripcion - Descripción del producto.
 * @property {string|null} imagen_url - URL pública de la imagen en Cloudinary.
 * @property {string|null} imagen_public_id - public_id de Cloudinary para poder borrarla.
 */

/**
 * Modelo de acceso a la tabla `productos`.
 * @type {Object}
 */
export const ProductoModelo = {
  /**
   * Obtiene todos los productos.
   * @async
   * @returns {Promise<Producto[]>} Lista de productos encontrados.
   * @throws {Error} Si falla la consulta a PostgreSQL.
   */
  async findAll() {
    try {
      // Guardamos en query la consulta SQL que obtenemos de la propiedad getAllServicices.
      const query = productosQueries.getAllProducts;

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
   * Crea un producto.
   * @async
   * @param {string} nombre - Nombre del producto.
   * @param {string} [descripcion] - Descripción opcional; si falta se guarda "Sin descripción".
   * @param {string|null} [imagenUrl] - URL pública de la imagen en Cloudinary.
   * @param {string|null} [imagenPublicId] - public_id de la imagen en Cloudinary.
   * @returns {Promise<Producto>} Producto recién creado.
   * @throws {Error} Si falla la consulta a PostgreSQL.
   */
  async create(nombre, descripcion, imagenUrl, imagenPublicId) {
    try {
      // Guardamos la consulta SQL de creación, utilizamos la propiedad donde viene la query.
      const query = productosQueries.createProduct;

      // Creamos un array con los valores que necesita la consulta.
      // $1 nombre, $2 descripcion, $3 imagen_url y $4 imagen_public_id.
      const values = [nombre, descripcion, imagenUrl ?? null, imagenPublicId ?? null];

      // Ejecutamos la consulta enviando: La query y Los valores que sustituirán a los parámetros.
      const result = await pool.query(query, values);

      // Devolvemos el primer registro del array rows.
      // RETURNING *, en la query de la propiedad createProduct devuelve el servicio recién creado.
      return result.rows[0];
    } catch (error) {
      // Si se produce algún error, lo enviamos al controlador.
      throw error;
    }
  },
  /**
   * Busca productos por nombre.
   * @async
   * @param {string} productName - Nombre exacto a buscar.
   * @returns {Promise<Producto[]>} Productos que coinciden (array vacío si no hay).
   * @throws {Error} Si falla la consulta a PostgreSQL.
   */
  async findByName(productName) {
    try {
      // Guardamos la consulta SQL de búsqueda.
      const query = productosQueries.getProductByName;

      // Creamos un array con el nombre que queremos buscar.
      // Este valor sustituirá al parámetro $1.
      const values = [productName];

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
   * Busca un producto por su identificador.
   * @async
   * @param {number|string} id - Identificador del producto.
   * @returns {Promise<Producto[]>} Array con el producto (vacío si no existe).
   * @throws {Error} Si falla la consulta a PostgreSQL.
   */
  async findById(id) {
    try {
      // Guardamos la consulta SQL de búsqueda.
      const query = productosQueries.getProductById;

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
   * Actualiza un producto aplicando solo los campos enviados.
   * @async
   * @param {number|string} id - Identificador del producto.
   * @param {Object} datosActualizar - Campos a modificar.
   * @param {string} [datosActualizar.nombre] - Nuevo nombre del producto.
   * @param {string} [datosActualizar.descripcion] - Nueva descripción del producto.
   * @returns {Promise<Producto[]>} Array con el producto actualizado (vacío si no existe).
   * @throws {Error} Si falla la consulta a PostgreSQL.
   */
  async updateProductById(id, datosActualizar) {
    // Guardamos la consulta SQL.
    const query = productosQueries.updateProductById;

    // Preparamos los valores para PostgreSQL.
    // Si un campo no se envía llega como null y COALESCE conserva el valor anterior.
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
   * Elimina un producto por su identificador.
   * @async
   * @param {number|string} id - Identificador del producto.
   * @returns {Promise<Producto[]>} Array con el producto eliminado (vacío si no existe).
   * @throws {Error} Si falla la consulta a PostgreSQL.
   */
  async deleteProductById(id) {
    try {
      // Guardamos la consulta SQL de búsqueda.
      const query = productosQueries.deleteProductById;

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
