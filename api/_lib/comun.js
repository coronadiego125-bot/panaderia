// Utilidades compartidas por las funciones de /api.
// Los archivos de api/_lib no se publican como rutas.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

const COOKIE = 'sdh_sesion';
const DURACION = 8 * 60 * 60; // 8 horas en segundos

export const CATEGORIAS = ['pers', 'tartas', 'galletas', 'cupcakes', 'minis'];
export const CELEBRACIONES = ['', 'cumple', 'comunion', 'mesa'];

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

export function falta(nombre) {
  return json({ error: `Falta configurar la variable de entorno ${nombre} en Vercel.` }, 500);
}

function secreto() {
  const s = process.env.SESION_SECRETO;
  return s && s.length >= 32 ? s : null;
}

function firmar(texto) {
  return createHmac('sha256', secreto()).update(texto).digest('base64url');
}

function iguales(a, b) {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export function credencialesValidas(usuario, contrasena) {
  const u = process.env.ADMIN_USUARIO;
  const c = process.env.ADMIN_CONTRASENA;
  if (!u || !c) return false;
  // Se comparan ambos siempre para no revelar cuál falló.
  const okU = iguales(usuario, u);
  const okC = iguales(contrasena, c);
  return okU && okC;
}

export function configuracionFaltante() {
  if (!process.env.ADMIN_USUARIO) return 'ADMIN_USUARIO';
  if (!process.env.ADMIN_CONTRASENA) return 'ADMIN_CONTRASENA';
  if (!secreto()) return 'SESION_SECRETO (mínimo 32 caracteres)';
  return null;
}

export function cookieSesion(request) {
  const exp = Math.floor(Date.now() / 1000) + DURACION;
  const valor = `${exp}.${firmar(String(exp))}`;
  const segura = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${valor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DURACION}${segura}`;
}

export function cookieCierre(request) {
  const segura = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${segura}`;
}

export function sesionValida(request) {
  if (!secreto()) return false;
  const cookies = request.headers.get('cookie') || '';
  const m = cookies.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, firma] = m[1].split('.');
  if (!exp || !firma || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now() / 1000) return false;
  return iguales(firma, firmar(exp));
}

// Las peticiones que cambian datos deben venir del mismo sitio.
export function mismoOrigen(request) {
  const origen = request.headers.get('origin');
  if (!origen) return false;
  try {
    return new URL(origen).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

// Respuesta de error si la petición de administración no es válida; null si todo bien.
export function exigirAdmin(request, { cambia = true } = {}) {
  const f = configuracionFaltante();
  if (f) return falta(f);
  if (!sesionValida(request)) return json({ error: 'Tu sesión terminó. Vuelve a iniciar sesión.' }, 401);
  if (cambia && !mismoOrigen(request)) return json({ error: 'Petición rechazada por origen no válido.' }, 403);
  return null;
}

export function esUrlPropia(url) {
  if (typeof url !== 'string') return false;
  if (/^\/img\/[a-z0-9-]+\.webp$/.test(url)) return true;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.public.blob.vercel-storage.com') && u.pathname.startsWith('/fotos/');
  } catch {
    return false;
  }
}

export function esBlob(url) {
  return esUrlPropia(url) && url.startsWith('https://');
}

const texto = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const entero = (v) => (Number.isInteger(v) && v > 0 && v <= 20000 ? v : null);

// Valida y limpia la lista completa del catálogo. Devuelve { items } o { error }.
export function limpiarCatalogo(data) {
  if (!data || !Array.isArray(data.items)) return { error: 'El catálogo debe traer una lista de productos.' };
  if (data.items.length > 300) return { error: 'El catálogo admite hasta 300 fotos.' };
  const ids = new Set();
  const items = [];
  for (const [i, it] of data.items.entries()) {
    const n = i + 1;
    const id = texto(it?.id, 80);
    if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) return { error: `La foto ${n} tiene un identificador no válido.` };
    ids.add(id);
    const nombre = texto(it.nombre, 90);
    if (!nombre) return { error: `La foto ${n} necesita un nombre.` };
    const cats = Array.isArray(it.cats) ? [...new Set(it.cats.filter((c) => CATEGORIAS.includes(c)))] : [];
    const cel = CELEBRACIONES.includes(it.cel) ? it.cel : '';
    if (!cats.length && !cel) return { error: `“${nombre}” necesita al menos una categoría o una celebración.` };
    const w = entero(it.w), h = entero(it.h);
    const img = it.img || {};
    const lw = entero(img.lw);
    if (!w || !h || !lw) return { error: `“${nombre}” tiene medidas de imagen no válidas.` };
    if (![img.s, img.m, img.l].every(esUrlPropia)) return { error: `“${nombre}” tiene una dirección de imagen no válida.` };
    items.push({ id, nombre, desc: texto(it.desc, 200), cats, cel, w, h, img: { s: img.s, m: img.m, l: img.l, lw } });
  }
  return { items };
}
