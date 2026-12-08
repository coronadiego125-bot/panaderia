// Lectura y escritura del catálogo en Vercel Blob.
import { put, get, list, del } from '@vercel/blob';
import inicial from './inicial.js';

const ACTUAL = 'catalogo/catalogo.json';
const RESPALDOS = 'catalogo/respaldos/';
const MAX_RESPALDOS = 15;

export async function leerCatalogo() {
  try {
    const r = await get(ACTUAL, { access: 'public', useCache: false });
    if (r && r.statusCode === 200 && r.stream) {
      const data = JSON.parse(await new Response(r.stream).text());
      if (Array.isArray(data.items)) return { items: data.items, origen: 'blob' };
    }
  } catch (e) {
    // Sin Blob configurado o sin catálogo guardado: se usa el catálogo inicial.
    if (!/not found|No blob credentials|No read-write token/i.test(String(e?.message))) console.error('leerCatalogo', e);
  }
  return { items: inicial.items, origen: 'inicial' };
}

export async function guardarCatalogo(items) {
  const cuerpo = JSON.stringify({ items, actualizado: new Date().toISOString() });
  await put(ACTUAL, cuerpo, {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
  // Respaldo con fecha para poder recuperar una versión anterior desde el panel de Vercel.
  const marca = new Date().toISOString().replace(/[:.]/g, '-');
  await put(`${RESPALDOS}${marca}.json`, cuerpo, { access: 'public', contentType: 'application/json', addRandomSuffix: true });
  try {
    const { blobs } = await list({ prefix: RESPALDOS, limit: 1000 });
    const viejos = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(MAX_RESPALDOS);
    if (viejos.length) await del(viejos.map((b) => b.url));
  } catch (e) {
    console.error('limpiar respaldos', e);
  }
}

export async function subirFoto(nombre, cuerpo, tipo) {
  const b = await put(`fotos/${nombre}`, cuerpo, {
    access: 'public',
    contentType: tipo,
    addRandomSuffix: true,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  return b.url;
}

export async function borrarFotos(urls) {
  if (urls.length) await del(urls);
}
