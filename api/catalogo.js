// GET (público): catálogo actual.  PUT (administrador): guarda el catálogo completo.
import { json, exigirAdmin, limpiarCatalogo, esBlob } from './_lib/comun.js';
import { leerCatalogo, guardarCatalogo, borrarFotos } from './_lib/almacen.js';

export async function GET() {
  const { items } = await leerCatalogo();
  return json({ items }, 200, {
    // La web pública ve los cambios en menos de un minuto.
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'CDN-Cache-Control': 'public, s-maxage=20, stale-while-revalidate=60',
  });
}

export async function PUT(request) {
  const no = exigirAdmin(request);
  if (no) return no;
  let datos;
  try {
    datos = await request.json();
  } catch {
    return json({ error: 'No se pudo leer el catálogo enviado.' }, 400);
  }
  const limpio = limpiarCatalogo(datos);
  if (limpio.error) return json({ error: limpio.error }, 400);

  const antes = await leerCatalogo();
  try {
    await guardarCatalogo(limpio.items);
  } catch (e) {
    console.error('guardarCatalogo', e);
    return json({ error: 'No se pudo guardar. Revisa que el almacenamiento Blob esté conectado al proyecto.' }, 500);
  }

  // Borra del almacenamiento las fotos subidas que ya no aparecen en el catálogo.
  const usadas = new Set(limpio.items.flatMap((it) => [it.img.s, it.img.m, it.img.l]));
  const sobrantes = antes.items.flatMap((it) => [it.img?.s, it.img?.m, it.img?.l]).filter((u) => esBlob(u) && !usadas.has(u));
  try {
    await borrarFotos([...new Set(sobrantes)]);
  } catch (e) {
    console.error('borrarFotos', e);
  }
  return json({ items: limpio.items });
}
