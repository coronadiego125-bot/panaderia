# Sueños de Horno

Sitio web de Sueños de Horno, panadería y repostería: portada, catálogo con filtros, galería de celebraciones, asistente para cotizar por WhatsApp y un panel en `/admin` para subir, editar, ordenar y eliminar fotos con usuario y contraseña.

## Cómo funciona

- `index.html`: la web pública. Lee el catálogo desde `/api/catalogo`.
- `admin.html`: el panel (se abre en `/admin`). Las fotos se comprimen en el navegador a WebP en tres tamaños (480, 960 y 1600 px) antes de subirse.
- `api/`: funciones de Vercel para iniciar sesión, guardar el catálogo y subir o borrar fotos.
- Las fotos nuevas y el catálogo se guardan en **Vercel Blob**. Cada vez que guardas se crea un respaldo del catálogo (se conservan los últimos 15).
- `img/` y `data/catalogo-inicial.json`: las fotos y el catálogo con los que arranca el sitio. Mientras no guardes nada desde el panel, el sitio muestra este catálogo.

## Publicar en Vercel (una sola vez)

1. **Importa el repositorio.** Entra a https://vercel.com/new, elige `coronadiego125-bot/panaderia`, en *Framework Preset* deja **Other** y pulsa **Deploy**.
2. **Crea el almacenamiento de fotos.** En el proyecto ve a **Storage → Create → Blob**. Ponle un nombre (por ejemplo `fotos-suenos`), elige acceso **Public** y conéctalo al proyecto en todos los entornos. Vercel agrega solo las credenciales.
3. **Define el acceso al panel.** En **Settings → Environment Variables** agrega estas tres variables para *Production* (y *Preview* si quieres probar ahí):

   | Variable | Qué poner |
   | --- | --- |
   | `ADMIN_USUARIO` | El usuario para entrar, por ejemplo `suenos` |
   | `ADMIN_CONTRASENA` | Una contraseña larga y única (mínimo 12 caracteres, con números y símbolos) |
   | `SESION_SECRETO` | Una cadena aleatoria de al menos 32 caracteres. Puedes generarla con `openssl rand -base64 32` o con un generador de contraseñas. No la compartas. |

4. **Vuelve a publicar.** En **Deployments**, abre el menú del último despliegue y elige **Redeploy** para que tome las variables.
5. **Entra al panel** en `https://TU-DOMINIO/admin`.

Para cambiar la contraseña, edita `ADMIN_CONTRASENA` y vuelve a publicar. Para cerrar todas las sesiones abiertas, cambia `SESION_SECRETO` y vuelve a publicar.

## Usar el panel

- **Agregar una foto:** elige la imagen, escribe el nombre, marca la categoría del catálogo y, si quieres, la galería de celebraciones. Pulsa **Subir foto**. Aparece primero en el sitio.
- **Editar o reordenar:** cambia el texto, las categorías o usa **↑ Antes / ↓ Después**, y pulsa **Guardar cambios**.
- **Eliminar:** pulsa **Eliminar** y confirma. La foto se borra del sitio y del almacenamiento.
- Una foto con categoría aparece en el catálogo; con galería, en Celebraciones; puede estar en ambos.
- Los cambios se ven en el sitio en menos de un minuto.

La portada (las tres fotos grandes del inicio) sigue fija en `img/`. Para cambiarla hay que editar `index.html`.

## Probar en tu computadora

```bash
npm install
npm i -g vercel
vercel link          # une la carpeta con el proyecto de Vercel
vercel env pull .env.local
vercel dev
```

Abre http://localhost:3000 y http://localhost:3000/admin.

## Cambios frecuentes

- **WhatsApp:** busca `525584490535` en `index.html` (constante `WA` y enlaces `wa.me`).
- **Correo:** busca `Panaderiacoronas@gmail.com`.

## Vista previa al compartir en WhatsApp

Cuando tengas el dominio definitivo, agrega en `<head>` de `index.html` una imagen con dirección completa:

```html
<meta property="og:image" content="https://TU-DOMINIO/img/tartas-fruta-1440.webp">
```

## SEO

- Dominio oficial: `https://www.sueñosdehorno.com` (en Punycode `https://www.xn--sueosdehorno-chb.com`). Las direcciones técnicas usan la forma Punycode porque es la que leen los buscadores.
- `vercel.json` redirige de forma permanente (308) la versión sin `www` y `suenos-de-horno.vercel.app` al dominio oficial, y marca como `noindex` las vistas previas `*.vercel.app`.
- `sitemap.xml` y `robots.txt` están en la raíz. Si agregas páginas nuevas, súmalas al sitemap y actualiza `<lastmod>`.
- Datos estructurados (Schema.org `Bakery` y `WebSite`), canonical y Open Graph están en el `<head>` de `index.html`. Cuando tengas dirección y horario confirmados, agrégalos al bloque `Bakery` como `address` y `openingHoursSpecification`.
