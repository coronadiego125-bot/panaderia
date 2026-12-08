// POST (administrador): sube una versión de una foto ya comprimida en el navegador.
// Query: ?nombre=pastel-rosa-960  Cuerpo: la imagen (WebP o JPEG, máx. 4 MB).
// DELETE (administrador): borra fotos subidas que no llegaron a guardarse en el catálogo.
import { json, exigirAdmin, esBlob } from './_lib/comun.js';
import { subirFoto, borrarFotos } from './_lib/almacen.js';

const TIPOS = { 'image/webp': 'webp', 'image/jpeg': 'jpg' };
const MAX = 4 * 1024 * 1024;

export async function POST(request) {
  const no = exigirAdmin(request);
  if (no) return no;
  const tipo = (request.headers.get('content-type') || '').split(';')[0].trim();
  if (!TIPOS[tipo]) return json({ error: 'La imagen debe llegar como WebP o JPEG.' }, 415);
  const nombre = new URL(request.url).searchParams.get('nombre') || '';
  if (!/^[a-z0-9-]{1,80}$/.test(nombre)) return json({ error: 'Nombre de archivo no válido.' }, 400);
  const cuerpo = Buffer.from(await request.arrayBuffer());
  if (!cuerpo.length) return json({ error: 'La imagen llegó vacía.' }, 400);
  if (cuerpo.length > MAX) return json({ error: 'La imagen pesa más de 4 MB después de comprimirla.' }, 413);
  try {
    const url = await subirFoto(`${nombre}.${TIPOS[tipo]}`, cuerpo, tipo);
    return json({ url });
  } catch (e) {
    console.error('subirFoto', e);
    return json({ error: 'No se pudo subir la foto. Revisa que el almacenamiento Blob esté conectado al proyecto.' }, 500);
  }
}

export async function DELETE(request) {
  const no = exigirAdmin(request);
  if (no) return no;
  let datos;
  try {
    datos = await request.json();
  } catch {
    return json({ error: 'Petición no válida.' }, 400);
  }
  const urls = Array.isArray(datos?.urls) ? datos.urls.filter(esBlob).slice(0, 30) : [];
  try {
    await borrarFotos(urls);
  } catch (e) {
    console.error('borrarFotos', e);
  }
  return json({ borradas: urls.length });
}
