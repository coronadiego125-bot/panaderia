// GET: ¿hay sesión activa?  POST: iniciar sesión.  DELETE: cerrar sesión.
import {
  json, falta, configuracionFaltante, credencialesValidas, cookieSesion, cookieCierre, sesionValida, mismoOrigen,
} from './_lib/comun.js';

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export function GET(request) {
  const f = configuracionFaltante();
  return json({ activa: !f && sesionValida(request), configurado: !f });
}

export async function POST(request) {
  const f = configuracionFaltante();
  if (f) return falta(f);
  if (!mismoOrigen(request)) return json({ error: 'Petición rechazada por origen no válido.' }, 403);
  let datos;
  try {
    datos = await request.json();
  } catch {
    return json({ error: 'Escribe tu usuario y contraseña.' }, 400);
  }
  const usuario = typeof datos?.usuario === 'string' ? datos.usuario.trim() : '';
  const contrasena = typeof datos?.contrasena === 'string' ? datos.contrasena : '';
  if (!usuario || !contrasena) return json({ error: 'Escribe tu usuario y contraseña.' }, 400);
  if (!credencialesValidas(usuario, contrasena)) {
    await espera(900); // frena los intentos repetidos
    return json({ error: 'Usuario o contraseña incorrectos.' }, 401);
  }
  return json({ activa: true }, 200, { 'Set-Cookie': cookieSesion(request) });
}

export function DELETE(request) {
  return json({ activa: false }, 200, { 'Set-Cookie': cookieCierre(request) });
}
