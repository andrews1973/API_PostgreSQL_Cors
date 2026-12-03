import { pool } from "../src/config/pg-connect.js";

/**
 * Comprueba la conexión a PostgreSQL y el esquema que necesita la API.
 * Solo ejecuta consultas de lectura; no modifica datos.
 * Uso: npm run db:check
 */

const TABLAS_REQUERIDAS = ["productos", "servicios", "users"];

const databaseUrl = (process.env.DATABASE_URL || "").trim();
const esCadenaPostgres = /^postgres(ql)?:\/\//i.test(databaseUrl);

const hostDatabaseUrl = (() => {
    try {
        return new URL(databaseUrl).hostname;
    } catch {
        return "";
    }
})();

const mostrar = (etiqueta, valor) => console.log(`  ${etiqueta}: ${valor}`);

const main = async () => {
    if (databaseUrl && !esCadenaPostgres) {
        console.error("ERROR: DATABASE_URL no es una cadena de conexión PostgreSQL.");
        console.error("Debe empezar por postgresql:// o postgres://, no por https://.");
        console.error("Cópiala en Supabase: Project Settings > Database > Connection string > URI (Session pooler).");
        return 1;
    }

    console.log(`Origen de conexión: ${esCadenaPostgres ? "DATABASE_URL" : "variables DB_* (local)"}`);

    try {
        const info = await pool.query(`
            SELECT
                current_database() AS base,
                current_user AS usuario,
                current_setting('server_version') AS version,
                inet_server_addr()::text AS servidor
        `);

        const { base, usuario, version, servidor } = info.rows[0];
        console.log("Conexión PostgreSQL correcta:");
        mostrar("Base de datos", base);
        mostrar("Usuario", usuario);
        mostrar("Servidor", servidor ?? "local/desconocido");
        mostrar("Versión", version);
        mostrar("SSL (cliente)", pool.options.ssl ? "activado" : "desactivado");

        const existentes = await pool.query(
            "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ANY($1) ORDER BY table_name",
            [TABLAS_REQUERIDAS]
        );
        const encontradas = existentes.rows.map((fila) => fila.table_name);
        const faltan = TABLAS_REQUERIDAS.filter((tabla) => !encontradas.includes(tabla));

        if (faltan.length > 0) {
            console.error(`Faltan tablas en la base de datos: ${faltan.join(", ")}.`);
            console.error("Ejecuta supabase/schema.sql en el SQL Editor de Supabase.");
            return 1;
        }

        for (const tabla of TABLAS_REQUERIDAS) {
            const conteo = await pool.query(`SELECT COUNT(*)::int AS total FROM public.${tabla}`);
            mostrar(`Tabla ${tabla}`, `${conteo.rows[0].total} filas`);
        }

        console.log("Comprobación completada correctamente.");
        return 0;
    } catch (error) {
        console.error("ERROR al conectar o consultar PostgreSQL:", error.message);

        if (error.code === "ENOTFOUND" && /^db\.[a-z0-9]+\.supabase\.co$/i.test(hostDatabaseUrl)) {
            console.error("El host de conexión directa de Supabase solo publica IPv6 y este equipo no puede resolverlo.");
            console.error("Usa la URI del Session pooler (IPv4): Connect > Connection string > Session pooler.");
        }

        return 1;
    } finally {
        await pool.end();
    }
};

process.exitCode = await main();
