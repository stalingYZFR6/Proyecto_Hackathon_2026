# EcoTrueque

Aplicación de intercambio sostenible construida con React, Vite, React Router, Supabase y React Bootstrap.

## Stack

- React 19 + Vite
- React Router DOM
- Supabase (Auth + PostgreSQL)
- React Bootstrap + Bootstrap 5
- Fuente Poppins

## Paleta

| Color    | Hex       |
|----------|-----------|
| Verde    | `#4CAF50` |
| Marrón   | `#8D6E63` |
| Amarillo | `#FBC02D` |
| Crema    | `#FFF8E7` |

## Estructura

```
src/
├── components/     Navbar, Footer, ProtectedRoute, LoadingSpinner
├── pages/          Todas las pantallas
├── layouts/        MainLayout
├── routes/         AppRoutes
├── services/       Supabase, auth, productos
├── context/        AuthContext
├── hooks/          useAuth
├── assets/
└── styles/         theme.css, global.css
```

## Inicio rápido

```bash
cd EcoTrueque
npm install
cp .env.example .env
# Edita .env con tus credenciales de Supabase
npm run dev
```

## Configuración Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Copia **Project URL** y **anon key** a `.env`:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Ejecuta `supabase/schema.sql` en el SQL Editor (esquema completo).
4. Para acceso admin: `update public.usuarios set rol = 'admin' where email = 'tu@email.com';`

## Rutas

| Ruta | Acceso |
|------|--------|
| `/` | Público |
| `/login`, `/registro` | Público |
| `/productos`, `/productos/:id` | Público |
| `/publicar`, `/perfil`, `/chat`, `/solicitudes`, `/notificaciones` | Autenticado |
| `/admin` | Admin (`usuarios.rol = 'admin'`) |

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm run preview` — previsualizar build
