import { Pool } from "pg"; // importamos la clase
import "dotenv/config";

// instaciar objeto, exportamos esta varialble, la importaremos en los modelos con import {pool} from "../config/db-connect.js";
// Creamos el pool de conexiones.
// lo usaremos en los modelos donde lo importaremos, para conectarnos a la base de datos y hacer consultas, 
// usaremos .query(query,[valores]) en vez de connect()
export const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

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