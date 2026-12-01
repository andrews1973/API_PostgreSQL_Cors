-- ============================================================================
-- Esquema requerido por la API (tablas productos y servicios).
-- Ejecutar en Supabase: SQL Editor -> pegar este archivo -> Run.
-- Es idempotente: no elimina tablas ni datos existentes.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT DEFAULT 'Sin descripción'
);

CREATE TABLE IF NOT EXISTS public.servicios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT DEFAULT 'Sin descripción'
);

-- ============================================================================
-- Row Level Security (OPCIONAL, desactivado por defecto)
-- ============================================================================
-- La API conecta con el rol `postgres` (propietario de las tablas), por lo que
-- RLS no le afecta. Actívalo si NO vas a consumir estas tablas con la API REST
-- de Supabase (PostgREST + anon key), para que nadie pueda leerlas o
-- modificarlas desde fuera de tu API.
--
-- Descomenta y ejecuta estas sentencias en el SQL Editor cuando lo necesites:
--
-- ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.servicios ENABLE ROW LEVEL SECURITY;
--
-- Sin políticas definidas, ningún rol público (anon/authenticated) tendrá
-- acceso. Si más adelante necesitas acceso público, crea políticas explícitas,
-- por ejemplo:
--
-- CREATE POLICY "lectura_publica_productos" ON public.productos
--     FOR SELECT TO anon USING (true);
