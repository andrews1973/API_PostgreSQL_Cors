-- ============================================================================
-- Esquema requerido por la API (tablas productos, servicios y users).
-- Ejecutar en Supabase: SQL Editor -> pegar este archivo -> Run.
-- Es idempotente: no elimina tablas ni datos existentes.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT DEFAULT 'Sin descripción',
    imagen_url TEXT,
    imagen_public_id TEXT
);

CREATE TABLE IF NOT EXISTS public.servicios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT DEFAULT 'Sin descripción',
    imagen_url TEXT,
    imagen_public_id TEXT
);

-- Columnas de imagen para las subidas a Cloudinary.
-- Estas sentencias actualizan bases de datos creadas antes de añadir las columnas.
-- Son idempotentes: se pueden ejecutar varias veces sin error.
ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS imagen_url TEXT;
ALTER TABLE public.productos ADD COLUMN IF NOT EXISTS imagen_public_id TEXT;
ALTER TABLE public.servicios ADD COLUMN IF NOT EXISTS imagen_url TEXT;
ALTER TABLE public.servicios ADD COLUMN IF NOT EXISTS imagen_public_id TEXT;

CREATE TABLE IF NOT EXISTS public.users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- La tabla de usuarios nunca debe ser accesible con la anon key de Supabase.
-- La API sigue funcionando porque conecta como `postgres` (propietario).
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Row Level Security (users activado; productos/servicios opcional)
-- ============================================================================
-- `users` tiene RLS activado y sin políticas: los roles anon/authenticated no
-- pueden leer ni escribir directamente. La API no se ve afectada porque conecta
-- como `postgres`, propietario de las tablas (RLS no aplica al propietario,
-- salvo que se use FORCE ROW LEVEL SECURITY).
--
-- Para productos y servicios, activa RLS si NO vas a consumirlos con la API
-- REST de Supabase (PostgREST + anon key):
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
