import { pool } from "../config/pg-connect.js";
import { usuariosQueries } from "../bbdd/consultas.js";

export const UsuarioModelo = {
  async findAll() {
    try {
      const query = usuariosQueries.getAllUsers;
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  },
  async create(name, email, password) {
    try {
      const query = usuariosQueries.createUser;
      const values = [name, email, password];
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },
  async findByEmail(email) {
    try {
      // Guardamos la consulta SQL de búsqueda.
      const query = usuariosQueries.getUserByEmail;

      // Creamos un array con el nombre que queremos buscar, aunque sea solo un valor siempre un array.
      // Este valor sustituirá al parámetro $1.
      const values = [email];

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
  async findByEmailForLogin(email) {
    try {
      // Guardamos la consulta SQL.
      const query = usuariosQueries.getUserByEmailForLogin;

      // Preparamos los valores.
      const values = [email];

      // Ejecutamos la consulta.
      const result = await pool.query(query, values);

      // Devolvemos los usuarios encontrados.
      return result.rows;
    } catch (error) {
      throw error;
    }
  },
  async findById(id) {
    try {
      // Guardamos la consulta SQL de búsqueda.
      const query = usuariosQueries.getUserById;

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

  async updateUserById(id, datosActualizar) {
    // Guardamos la consulta SQL.
    const query = usuariosQueries.updateUserById;

    // Preparamos los valores para PostgreSQL. Si un campo no se envía, llega
    // como null y COALESCE conserva el valor que ya tenía el usuario.
    const values = [
      datosActualizar.name ?? null,
      datosActualizar.email ?? null,
      id,
    ];

    // Ejecutamos la consulta.
    const result = await pool.query(query, values);

    // Devolvemos el registro actualizado.
    return result.rows;
  },

  async deleteUserById(id) {
    try {
      // Guardamos la consulta SQL de búsqueda.
      const query = usuariosQueries.deleteUserById;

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
