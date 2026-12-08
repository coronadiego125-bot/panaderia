# Sueños de Horno

Sitio web de Sueños de Horno, panadería y repostería: portada, catálogo con filtros, galería de celebraciones y asistente para cotizar por WhatsApp.

Es un sitio estático (HTML, CSS y JavaScript sin dependencias). No necesita compilarse ni instalar paquetes.

## Estructura

```
index.html            Toda la página: estilos, contenido y scripts
img/                  Fotos en WebP (480, 960 y tamaño completo)
favicon.png           Ícono de la pestaña
apple-touch-icon.png  Ícono al guardar en la pantalla de inicio del iPhone
vercel.json           Caché de imágenes y encabezados de seguridad
```

## Probar en tu computadora

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000

## Subir a GitHub

1. Crea un repositorio vacío en https://github.com/new (por ejemplo `suenos-de-horno`), sin README.
2. En esta carpeta ejecuta:

```bash
git init
git add .
git commit -m "Sitio de Sueños de Horno"
git branch -M main
git remote add origin https://github.com/coronadiego125-bot/panaderia.git
git push -u origin main
```

## Publicar en Vercel

**Opción A, desde GitHub (recomendada):**

1. Entra a https://vercel.com/new e importa el repositorio.
2. En *Framework Preset* elige **Other**. Deja vacíos *Build Command* y *Output Directory*.
3. Pulsa **Deploy**. Cada `git push` a `main` vuelve a publicar el sitio.

**Opción B, desde la terminal:**

```bash
npm i -g vercel
vercel        # vista previa
vercel --prod # producción
```

Para usar un dominio propio: en Vercel, *Project → Settings → Domains*.

## Cambios frecuentes

- **WhatsApp:** busca `525584490535` en `index.html` (constante `WA` y enlaces `wa.me`).
- **Correo:** busca `Panaderiacoronas@gmail.com`.
- **Productos:** edita la lista `const P=[...]` en `index.html`. Cada producto lleva:
  `['nombre-de-imagen', ancho, alto, ['categoría'], 'Nombre', 'Descripción', 'celebración']`.
  Categorías: `pers`, `tartas`, `galletas`, `cupcakes`, `minis`. Celebración: `cumple`, `comunion`, `mesa` o `''`.
- **Fotos nuevas:** guarda tres versiones en `img/` con el mismo nombre base: `-480.webp`, `-960.webp` y la de tamaño completo (`-1086.webp`, o `-1440.webp` si es horizontal).

## Vista previa al compartir en WhatsApp

Cuando tengas el dominio definitivo, agrega en `<head>` una imagen con dirección completa para que aparezca al compartir el enlace:

```html
<meta property="og:image" content="https://TU-DOMINIO/img/tartas-fruta-1440.webp">
```
