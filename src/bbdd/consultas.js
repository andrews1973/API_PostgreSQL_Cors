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
  createService: `
      INSERT INTO servicios (nombre, descripcion)
      VALUES ($1, COALESCE($2, 'Sin descripción')) 
      RETURNING *;
    `,

  // Actualizar un servicio.
  updateServiceById: `
        UPDATE servicios
        SET nombre = COALESCE($1, nombre),
        descripcion = COALESCE($2, descripcion)
        WHERE id = $3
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

  // Crear un servicio.
  createProduct: `
      INSERT INTO productos (nombre, descripcion)
      VALUES ($1, COALESCE($2, 'Sin descripción'))
      RETURNING *;
    `,

  // Actualizar un servicio.
  updateProductById: `
        UPDATE productos
        SET nombre = COALESCE($1, nombre),
        descripcion = COALESCE($2, descripcion)
        WHERE id = $3
        RETURNING *
    `,

  // Eliminar un servicio.
  deleteProductById: `
        DELETE FROM productos
        WHERE id = $1
        RETURNING *
    `,
};
