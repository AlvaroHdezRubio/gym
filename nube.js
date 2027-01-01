'use strict';
/* Cuenta y sincronización con Firebase (sin librerías, por su API web).
   El móvil manda: todo se guarda primero en localStorage y luego se sube.
   En la nube hay un documento por año en usuarios/{uid}/datos, con cada ejercicio de cada día y su
   fecha de cambio; si dos dispositivos tocan lo mismo, gana lo más reciente.
   La apiKey de Firebase es pública por diseño: lo que protege los datos son firestore.rules. */
const FIREBASE = { apiKey: 'AIzaSyDN5K3WpP1eBEN5HFUfdOneIdykS3xhVTY', projectId: 'gymprogreso-e6b76' };

const CLAVE_CUENTA = 'seguimiento-gym-cuenta';
const nube = {
  activa: !!FIREBASE.apiKey,
  cuenta: null,            // { uid, mail, rt, caducada }
  estado: '',              // '', 'subiendo', 'ok', 'offline', 'error'
  alCambiar: () => {},     // la app pinta el estado
  alRecibir: () => {},     // la app pinta datos nuevos
};
try { nube.cuenta = JSON.parse(localStorage.getItem(CLAVE_CUENTA)); } catch { /* sin cuenta */ }

let ficha = null;          // { id, hasta }: permiso temporal, solo en memoria
let turno = 0;             // cambia al entrar o salir, para descartar respuestas viejas
const guardarCuenta = c => {
  nube.cuenta = c;
  if (c) localStorage.setItem(CLAVE_CUENTA, JSON.stringify(c)); else localStorage.removeItem(CLAVE_CUENTA);
};
const ponerEstado = e => { nube.estado = e; nube.alCambiar(); };

async function pedir(url, opciones = {}) {
  let r;
  try { r = await fetch(url, { ...opciones, signal: AbortSignal.timeout(20000) }); }
  catch { throw Object.assign(new Error('RED'), { red: true }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error?.message || 'ERROR'), { http: r.status, tipo: j.error?.status });
  return j;
}
const auth = (accion, datos) => pedir(`https://identitytoolkit.googleapis.com/v1/accounts:${accion}?key=${FIREBASE.apiKey}`,
  { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });

const MENSAJES = {
  RED: 'No hay conexión. Prueba otra vez cuando tengas cobertura.',
  INVALID_LOGIN_CREDENTIALS: 'El mail o la contraseña no son correctos. Si aún no tienes cuenta, pulsa «Crear cuenta».',
  EMAIL_NOT_FOUND: 'No hay ninguna cuenta con ese mail. Pulsa «Crear cuenta».',
  INVALID_PASSWORD: 'La contraseña no es correcta.',
  EMAIL_EXISTS: 'Ya hay una cuenta con ese mail. Pulsa «Entrar».',
  WEAK_PASSWORD: 'La contraseña tiene que tener al menos 6 caracteres.',
  INVALID_EMAIL: 'Revisa el mail, no parece correcto.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Demasiados intentos. Espera unos minutos.',
  ADMIN_ONLY_OPERATION: 'La creación de cuentas está desactivada en Firebase.',
  OPERATION_NOT_ALLOWED: 'Falta activar «Correo electrónico/contraseña» en Firebase.',
  USER_DISABLED: 'Esa cuenta está desactivada en Firebase.',
};
const mensaje = e => MENSAJES[e.message.split(' ')[0]] || 'No se ha podido completar. Inténtalo otra vez.';

// accion: 'signInWithPassword' o 'signUp'. Devuelve false si el usuario se echa atrás.
nube.entrar = async (accion, email, password) => {
  const r = await auth(accion, { email, password, returnSecureToken: true });
  if (nube.cuenta && nube.cuenta.uid !== r.localId) {
    // Los datos de este móvil son de otra cuenta: no se mezclan
    if (!confirm(`Este dispositivo tiene datos de ${nube.cuenta.mail}. Se quitarán de aquí y se cargarán los de ${email}. ¿Seguir?`)) return false;
    vaciarLocal();
  }
  turno++;
  ficha = { id: r.idToken, hasta: Date.now() + (r.expiresIn - 120) * 1000 };
  guardarCuenta({ uid: r.localId, mail: r.email, rt: r.refreshToken });
  nube.sincronizar();
  return true;
};
nube.recuperar = email => auth('sendOobCode', { requestType: 'PASSWORD_RESET', email });
nube.salir = async () => {
  const todo = await nube.sincronizar();
  if (!todo && !confirm('Hay registros que quizá no se han subido todavía. Si sales ahora, se borrarán de este dispositivo. ¿Salir de todas formas?')) return;
  turno++; ficha = null; guardarCuenta(null); vaciarLocal(); ponerEstado('');
};

async function permiso() {
  if (ficha && ficha.hasta > Date.now()) return ficha.id;
  const mio = turno;
  let r;
  try {
    r = await pedir(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`,
      { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: nube.cuenta.rt }) });
  } catch (e) {
    if (mio === turno && /TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(e.message)) guardarCuenta({ ...nube.cuenta, caducada: true });
    throw e;
  }
  if (mio !== turno) throw new Error('CANCELADO');
  ficha = { id: r.id_token, hasta: Date.now() + (r.expires_in - 120) * 1000 };
  if (r.refresh_token !== nube.cuenta.rt) guardarCuenta({ ...nube.cuenta, rt: r.refresh_token });
  return ficha.id;
}

const docDe = clave => clave.startsWith('p/') ? 'propios' : clave.startsWith('o/') ? 'objetivos' : clave.startsWith('c/') ? 'cuerpo' : clave.startsWith('pl/') ? 'plan' : /^[an]\//.test(clave) ? 'ajustes' : clave.slice(0, 4);
const valor = ({ s, name, m, o, c, pl, a, n }) => JSON.stringify([s, name, m, o, c, pl, a, n]);   // el entrenamiento (w) no cuenta: es de todo el día

// Baja, mezcla y sube lo que falte
async function vuelta(mio) {
  const cab = { Authorization: `Bearer ${await permiso()}` };
  const raiz = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents`;
  const base = `${raiz}/usuarios/${nube.cuenta.uid}/datos`;
  const remoto = {}, version = {};
  let pag = '';
  do {
    const r = await pedir(`${base}?pageSize=50${pag && `&pageToken=${encodeURIComponent(pag)}`}`, { headers: cab });
    for (const d of r.documents || []) {
      const n = d.name.split('/').pop();
      version[n] = d.updateTime;
      try { Object.assign(remoto, JSON.parse(d.fields.v.stringValue)); } catch { throw new Error('DATOS'); }
    }
    pag = r.nextPageToken || '';
  } while (pag);
  if (mio !== turno) throw new Error('CANCELADO');

  // Desde aquí hasta guardar no hay esperas: no se pisa nada que estés anotando
  const local = conMarcas(), subir = new Set();
  let nuevo = false;
  for (const k of new Set([...Object.keys(local), ...Object.keys(remoto)])) {
    const l = local[k], r = remoto[k];
    if (l && r && l.t === r.t && valor(l) === valor(r)) continue;
    const ganaLocal = !r || (l && (l.t > r.t || (l.t === r.t && (l.s?.length || 0) > (r.s?.length || 0))));
    if (ganaLocal) subir.add(docDe(k)); else { local[k] = r; nuevo = true; }
  }
  if (nuevo) { if (!recibir(local)) throw new Error('LOCAL'); nube.alRecibir(); }

  if (!subir.size) return;
  // Todo de una vez, y solo si nadie ha escrito desde que lo hemos leído
  await pedir(`${raiz}:commit`, {
    method: 'POST', headers: { ...cab, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [...subir].map(n => ({
      update: {
        name: `${base}/${n}`.split('/v1/')[1],
        fields: { v: { stringValue: JSON.stringify(Object.fromEntries(Object.entries(local).filter(([k]) => docDe(k) === n))) } },
      },
      currentDocument: version[n] ? { updateTime: version[n] } : { exists: false },
    })) }),
  });
  if (mio !== turno) throw new Error('CANCELADO');
}

let enMarcha = null, otra = false, reloj;
// Devuelve true si todo ha quedado subido
nube.sincronizar = () => {
  clearTimeout(reloj); reloj = null;
  if (!nube.activa || !nube.cuenta || nube.cuenta.caducada) return Promise.resolve(false);
  if (enMarcha) { otra = true; return enMarcha; }
  enMarcha = (async () => {
    let bien = false;
    ponerEstado('subiendo');
    for (let i = 0; i < 6; i++) {
      otra = false;
      const mio = turno;
      try { await vuelta(mio); bien = true; if (!otra) break; }
      catch (e) {
        bien = false;
        // Otro dispositivo ha escrito a la vez, o se ha cambiado de cuenta: se repite
        const repetir = e.message === 'CANCELADO' || ['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED'].includes(e.tipo);
        if (repetir && nube.cuenta) continue;
        if (e.http === 401) ficha = null;
        ponerEstado(e.red ? 'offline' : 'error');
        return false;
      }
    }
    ponerEstado(bien ? 'ok' : 'error');
    return bien;
  })().finally(() => { enMarcha = null; });
  return enMarcha;
};
nube.pendiente = () => {
  if (!nube.activa || !nube.cuenta) return;
  otra = true;
  clearTimeout(reloj); reloj = setTimeout(nube.sincronizar, 2500);
};
addEventListener('online', () => nube.sincronizar());
document.addEventListener('visibilitychange', () => { if (!document.hidden || reloj) nube.sincronizar(); });
