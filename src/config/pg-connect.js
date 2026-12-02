/**
 * @fileoverview Configuración y pool de conexiones a PostgreSQL.
 *
 * Si `DATABASE_URL` es una cadena `postgres://` o `postgresql://` se usa esa
 * conexión (Supabase/Render). En caso contrario se usan las variables `DB_*`
 * para una base de datos local.
 *
 * @module config/pg-connect
 */

import { Pool } from "pg"; // importamos la clase
import "dotenv/config";

// ========================================
// CONFIGURACIÓN DE LA CONEXIÓN
// ========================================
// Si DATABASE_URL contiene una cadena PostgreSQL (Supabase/Render), se usa esa.
// Si está vacía o no es válida, se mantiene la conexión local con las DB_*.
const databaseUrl = (process.env.DATABASE_URL || "").trim();
const esCadenaPostgres = /^postgres(ql)?:\/\//i.test(databaseUrl);

if (databaseUrl && !esCadenaPostgres) {
    console.warn(
        "[pg-connect] DATABASE_URL no es una cadena PostgreSQL (debe empezar por postgresql:// o postgres://). " +
        "Se usará la conexión local configurada con DB_*."
    );
}

const configuracion = esCadenaPostgres
    ? {
        connectionString: databaseUrl,
        // Supabase exige SSL; el certificado del pooler no se valida con la CA local.
        ssl: { rejectUnauthorized: false },
    }
    : {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_DATABASE,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
    };

/**
 * Pool de conexiones reutilizable de PostgreSQL.
 * Se importa en los modelos y se usa con `pool.query(query, values)`.
 * @type {Object}
 */
export const pool = new Pool(configuracion);

// 127.0.0.1:27017/api_node_pg

// Podemos probar la conexion pero no lo haremos aqui. 
// Ejecuta directamente una consulta SQL usando una conexión disponible del pool y la libera automáticamente al terminar. 
/*
const dbConnect = async () => {
  try {
    const res = await pool.query("SELECT NOW()"); // retorna la fecha
    console.log("Base de datos PostgreSQL local conectada:", res.rows[0].now);
  } catch (error) {
    console.error("Error al conectar a PostgreSQL:", error);
  }
}

dbConnect();

*/
