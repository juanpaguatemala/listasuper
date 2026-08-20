# Lista Súper — versión Vercel

Checklist interactivo de súper con precios reales, hecho con Next.js y
guardado en una base de datos Vercel KV (no depende de Google Sheets).

## Desplegar en Vercel (sin usar la terminal)

1. Subí esta carpeta a un repositorio de GitHub (podés arrastrar los
   archivos en github.com/new, o usar GitHub Desktop).
2. Entrá a vercel.com, iniciá sesión (podés usar tu cuenta de Google) y
   hacé clic en "Add New..." > "Project".
3. Elegí el repositorio que acabás de subir e importalo. Dejá la
   configuración por defecto (Vercel detecta Next.js solo) y hacé clic
   en "Deploy". La primera vez va a fallar porque falta la base de
   datos — es normal, seguí al paso 4.
4. En el dashboard del proyecto, andá a la pestaña "Storage" > "Create
   Database" > elegí "KV" (Redis) > seguí los pasos y conectala a este
   proyecto. Vercel llena solas las variables `KV_REST_API_URL` y
   `KV_REST_API_TOKEN`.
5. Andá a "Deployments" y hacé clic en "Redeploy" en el último
   despliegue. Esta vez sí va a funcionar.
6. Te da una URL tipo `lista-super.vercel.app` — esa es la que abrís
   desde el celular. Guardala como acceso directo en la pantalla de
   inicio.

## Desplegar con la terminal (más rápido si ya usás git/npm)

```bash
npm install -g vercel
cd lista-super-vercel
npm install
vercel login
vercel          # despliegue de prueba
vercel storage create kv lista-super-kv   # crea la base de datos
vercel env pull .env.local                 # trae las credenciales
vercel --prod    # despliegue final
```

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # completá con tus credenciales de KV
npm run dev
```

Abrí http://localhost:3000

## Notas

- La primera vez que la app lee datos y la base está vacía, se
  carga automáticamente tu lista actual (ver `lib/store.ts`).
- Agregar/editar/marcar productos y reiniciar la lista funciona igual
  que en la versión de Apps Script, pero ahora los cambios se ven al
  instante sin tener que republicar nada — con cada `git push` a tu
  repositorio, Vercel actualiza la web sola.
