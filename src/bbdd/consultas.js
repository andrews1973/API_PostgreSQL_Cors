/**
 * @fileoverview Consultas SQL utilizadas por los modelos de productos y servicios.
 *
 * Son cadenas estáticas con parámetros posicionales (`$1`, `$2`, ...) que se
 * pasan a `pool.query(query, values)`.
 *
 * @module bbdd/consultas
 */

// exportamos las consultas que luego usaremos en ServiciosModel y productosModel
// no son funciones o metodos son solo string, propiedades de serviciosQueries haremos serviciosQueries.propiedad sin () sin await

/**
 * Consultas SQL de la tabla `servicios`.
 * @type {Object<string, string>}
 */
export const serviciosQueries = {
  // Obtener todos los servicios.
  getAllServices: `
        SELECT * FROM servicios
    `,

  // Buscar un servicio por nombre.
  getServiceByName: `
        SELECT * FROM servicios
        WHERE nombre = $1
    `,

  // Buscar un servicio por ID.
  getServiceById: `
        SELECT * FROM servicios
        WHERE id = $1
    `,

  // Crear un servicio. con coalesce le decimos que si no hay valor no meta un null si no sin descripcion por defecto
  // esto tambien se lo podemos poner en create la tabla
  // $3 es la URL pública de la imagen y $4 el public_id de Cloudinary (ambos pueden ser null).
  createService: `
      INSERT INTO servicios (nombre, descripcion, imagen_url, imagen_public_id)
      VALUES ($1, COALESCE($2, 'Sin descripción'), $3, $4)
      RETURNING *;
    `,

  // Actualizar un servicio.
  // COALESCE conserva el valor anterior si el parámetro llega null.
  updateServiceById: `
        UPDATE servicios
        SET nombre = COALESCE($1, nombre),
        descripcion = COALESCE($2, descripcion),
        imagen_url = COALESCE($3, imagen_url),
        imagen_public_id = COALESCE($4, imagen_public_id)
        WHERE id = $5
        RETURNING *
    `,

  // Eliminar un servicio.
  deleteServiceById: `
        DELETE FROM servicios
        WHERE id = $1
        RETURNING *
    `,
};

/**
 * Consultas SQL de la tabla `productos`.
 * @type {Object<string, string>}
 */
export const productosQueries = {
  // Obtener todos los productos.
  getAllProducts: `
        SELECT * FROM productos
    `,

  // Buscar un servicio por nombre.
  getProductByName: `
        SELECT * FROM productos
        WHERE nombre = $1
    `,

  // Buscar un servicio por ID.
  getProductById: `
        SELECT * FROM productos
        WHERE id = $1
    `,

  // Crear un producto.
  // $3 es la URL pública de la imagen y $4 el public_id de Cloudinary (ambos pueden ser null).
  createProduct: `
      INSERT INTO productos (nombre, descripcion, imagen_url, imagen_public_id)
      VALUES ($1, COALESCE($2, 'Sin descripción'), $3, $4)
      RETURNING *;
    `,

  // Actualizar un producto.
  // COALESCE conserva el valor anterior si el parámetro llega null.
  updateProductById: `
        UPDATE productos
        SET nombre = COALESCE($1, nombre),
        descripcion = COALESCE($2, descripcion),
        imagen_url = COALESCE($3, imagen_url),
        imagen_public_id = COALESCE($4, imagen_public_id)
        WHERE id = $5
        RETURNING *
    `,

  // Eliminar un servicio.
  deleteProductById: `
        DELETE FROM productos
        WHERE id = $1
        RETURNING *
    `,
};

/**
 * Consultas SQL de la tabla `users`.
 * @type {Object<string, string>}
 */
export const usuariosQueries = {
  // Obtener todos los users sin exponer el password.
  getAllUsers: `
        SELECT id, name, email, role, created_at FROM users
    `,

  // Buscar un user por email (para comprobar duplicados).
  // Buscar un usuario por email.
  // Comprobar si un email ya está registrado.
  getUserByEmail: `
    SELECT id FROM users
    WHERE email = $1
  `,

  // Buscar un usuario para iniciar sesión.
  getUserByEmailForLogin: `
    SELECT id, name, email, password, role
    FROM users
    WHERE email = $1
  `,

  // Buscar un user por ID sin exponer el password.
  getUserById: `
        SELECT id, name, email, role, created_at FROM users
        WHERE id = $1
    `,

  // Crear un user. El rol lo asigna la base de datos ('user' por defecto).
  createUser: `
      INSERT INTO users (name, email, password)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, role, created_at;
    `,

  // Actualizar name y email de un user.
  updateUserById: `
        UPDATE users
        SET name = COALESCE($1, name),
        email = COALESCE($2, email)
        WHERE id = $3
        RETURNING id, name, email, role, created_at
    `,

  // Eliminar un user sin exponer el password.
  deleteUserById: `
        DELETE FROM users
        WHERE id = $1
        RETURNING id, name, email, role, created_at
    `,
};
