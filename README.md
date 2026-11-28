# Mini Marketplace

El backend Express está en la raíz. El frontend Next.js está en `frontend-marketplace/`. La base de datos MySQL se aloja en Railway.

## Render

Crea un Web Service Node desde la rama `main` de este repositorio. Deja el directorio raíz vacío, usa `npm ci` para compilar y `npm start` para iniciar. Configura `/health` como ruta de salud. También puedes importar el Blueprint `render.yaml` para crear el servicio gratuito con esos valores.

En las variables del servicio, guarda `MYSQL_PUBLIC_URL` con la URL de la base Railway y `CORS_ORIGINS` con el origen exacto de Vercel, por ejemplo `https://mi-proyecto.vercel.app`. Durante el primer despliegue puedes dejar CORS vacío y configurarlo después de conocer el dominio. No incluyas la URL de MySQL en Git. Al arrancar, el backend crea las tablas nuevas y añade las columnas faltantes a productos.

## Vercel

Importa este repositorio usando el preset Next.js y selecciona `frontend-marketplace` como directorio raíz. Antes de desplegar, configura `BACKEND_API_URL` en Production con la URL de Render seguida de `/api`, por ejemplo `https://mi-api.onrender.com/api`. Si usas un dominio personalizado, puedes configurar también `APP_ORIGIN` con el origen exacto.

Después del primer despliegue, configura el dominio de producción en `CORS_ORIGINS` de Render y aplica el nuevo despliegue. Comprueba el inicio de sesión, el catálogo, el detalle y la administración desde la URL pública de Vercel.

## Roles

El registro crea cuentas CUSTOMER. Para crear el par de cuentas de demostración, configura `MYSQL_PUBLIC_URL` en tu entorno local y ejecuta `npm run demo` desde el backend. El comando genera credenciales aleatorias para CUSTOMER y ADMIN. Guarda la salida en privado.
