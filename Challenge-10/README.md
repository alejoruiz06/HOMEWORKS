# Challenge 10 - Supabase

Aplicación React + TypeScript conectada a Supabase. Incluye registro, inicio/cierre de sesión, CRUD de tareas, actualización en tiempo real y carga de avatar.

## Configuración

1. Crea un proyecto en https://supabase.com/dashboard.
2. En **Project Settings > API** copia la Project URL y la clave pública `anon` / publishable.
3. Crea un archivo `.env` en la raíz (copia `.env.example`) y completa:

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
```

No uses la clave `service_role` en el frontend ni la subas a GitHub.

4. En Supabase abre **SQL Editor**, crea una consulta y ejecuta todo `supabase/schema.sql`.
5. Instala dependencias y ejecuta:

```bash
npm install
npm run dev
```

## Funciones incluidas

- Registro con correo y contraseña.
- Inicio y cierre de sesión.
- Crear, consultar, editar, completar y eliminar tareas.
- Row Level Security para que cada usuario solo gestione sus tareas.
- Suscripción Realtime a cambios en la tabla `tasks`.
- Bucket `avatars` para guardar y mostrar la foto de perfil.

Si está activada la confirmación de correo en Supabase, confirma el correo antes de iniciar sesión. La aplicación necesita las credenciales de tu propio proyecto para conectarse.
