# AhorraMás
1. Crea un proyecto gratis en supabase.com.
2. En SQL Editor pega y ejecuta `supabase/schema.sql` (crea tablas y seguridad por usuario).
3. En Project Settings > API copia la URL y la clave `anon` a un archivo `.env.local` (ver `.env.example`). Nunca uses la clave `service_role` en este proyecto.
4. `npm install` y `npm run dev` → http://localhost:3000
5. Despliegue: sube a GitHub, impórtalo en Vercel y agrega las mismas dos variables de entorno.
6. Opcional: en Supabase > Authentication > Providers > Email, desactiva "Confirm email" para probar más rápido.

Hecho: registro/entrada/salida, rutas protegidas, RLS, movimientos (agregar/eliminar), resumen con cálculos reales, consejos por reglas.
Pendiente: editar movimientos, presupuesto, metas, pagos, informes, configuración, modo familiar, recuperar contraseña, asistente con chat. (Las tablas de presupuestos, metas y pagos ya existen en el esquema.)
