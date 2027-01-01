'use strict';
const CLAVE = 'seguimiento-gym';
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');

/* ---------- Datos ----------
   db.dias['2026-12-29'] = { w: 'pull', ex: { dominadas: [{ kg: 0, r: 10 }, …] } }
   w vacío = día sin entrenamiento elegido («Otro»).
   En cardio, r son los minutos y kg es 0. Las series apuntadas en el momento llevan su hora: h, en segundos.
   db.cuerpo = { alt: 175, pesos: { '2026-12-29': 78.4 } } (cm y kg)
   db.plan: ver planificar.js. db.ajustes = { prensa: 'lado' | 'total' }: cómo apunta el peso de ese ejercicio.
   db.notas = { prensa: 'Asiento en el 4' } */
let db = leer();
let guardado = entradas(db);   // lo último guardado, para saber qué ha cambiado
function vacia() { return { v: 1, dias: {}, propios: [], objetivos: [], cuerpo: { alt: 0, pesos: {} }, plan: null, ajustes: {}, notas: {}, t: {} }; }
function leer() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE)), ok = validar(d) || vacia();
    if (d?.t) ok.t = d.t;
    return ok;
  } catch { return vacia(); }
}
// Devuelve una copia limpia, o null si no es un registro nuestro
function validar(d) {
  if (!d || typeof d !== 'object' || !d.dias || typeof d.dias !== 'object') return null;
  const out = vacia();
  for (const [f, dia] of Object.entries(d.dias)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(f) || !dia || !dia.ex) continue;
    const ex = {};
    for (const [id, sets] of Object.entries(dia.ex)) {
      if (!/^[\w-]+$/.test(id) || !Array.isArray(sets)) continue;
      const ok = sets.filter(s => s && s.kg >= 0 && s.r > 0).map(s => ({ kg: +s.kg, r: +s.r, ...(Number.isInteger(s.h) && s.h > 0 ? { h: s.h } : {}) }));
      if (ok.length) ex[id] = ok;
    }
    if (Object.keys(ex).length) out.dias[f] = { w: ENTRENOS[dia.w] ? dia.w : '', ex };
  }
  for (const p of Array.isArray(d.propios) ? d.propios : [])
    if (p && /^[\w-]+$/.test(p.id) && p.name) out.propios.push({ id: p.id, name: String(p.name), m: GRUPOS.includes(p.m) ? p.m : GRUPOS[0] });
  const num = s => s && s.kg > 0 && s.r > 0;
  for (const o of Array.isArray(d.objetivos) ? d.objetivos : []) {
    const dias = Array.isArray(o?.dias) ? o.dias.filter(x => x >= 1 && x <= 7).slice(0, 3) : [];
    if (num(o) && num(o.base) && dias.length && /^[\w-]+$/.test(o.id) && /^\d{4}-\d\d-\d\d$/.test(o.ini))
      out.objetivos.push({ id: o.id, kg: +o.kg, r: +o.r, dias, ini: o.ini, base: { kg: +o.base.kg, r: +o.base.r } });
  }
  const c = d.cuerpo || {};
  if (c.alt >= 100 && c.alt <= 250) out.cuerpo.alt = +c.alt;
  for (const [f, p] of Object.entries(c.pesos || {})) if (/^\d{4}-\d\d-\d\d$/.test(f) && p >= 20 && p <= 400) out.cuerpo.pesos[f] = +p;
  out.plan = validarPlan(d.plan);
  for (const [id, x] of Object.entries(d.ajustes || {})) if (/^[\w-]+$/.test(id) && (x === 'lado' || x === 'total')) out.ajustes[id] = x;
  for (const [id, x] of Object.entries(d.notas || {})) if (/^[\w-]+$/.test(id) && typeof x === 'string' && x.trim()) out.notas[id] = x.trim().slice(0, 200);
  return out;
}
// Cada ejercicio de cada día (y cada ejercicio propio) como una entrada suelta: es lo que se sincroniza
function entradas(d) {
  const o = {};
  for (const [f, dia] of Object.entries(d.dias)) for (const [id, s] of Object.entries(dia.ex)) o[`${f}/${id}`] = { w: dia.w, s };
  for (const p of d.propios) o[`p/${p.id}`] = { name: p.name, m: p.m };
  for (const { id, ...x } of d.objetivos) o[`o/${id}`] = { o: x };
  if (d.cuerpo.alt) o['c/alt'] = { c: d.cuerpo.alt };
  for (const [f, c] of Object.entries(d.cuerpo.pesos)) o[`c/${f}`] = { c };
  if (d.plan) o['pl/actual'] = { pl: d.plan };
  for (const [id, a] of Object.entries(d.ajustes)) o[`a/${id}`] = { a };
  for (const [id, n] of Object.entries(d.notas)) o[`n/${id}`] = { n };
  return JSON.parse(JSON.stringify(o));
}
function conMarcas() {
  const o = entradas(db);
  for (const k in o) o[k].t = db.t[k] || 1;
  for (const k in db.t) o[k] ||= { t: db.t[k] };   // borrada
  return o;
}
// Sustituye los datos por los mezclados con la nube
function recibir(o) {
  const d = { dias: {}, propios: [], objetivos: [], cuerpo: { pesos: {} }, ajustes: {}, notas: {} }, t = {}, ult = {};
  for (const [k, x] of Object.entries(o)) {
    t[k] = x.t;
    const [f, id] = k.split('/');
    if (f === 'p') { if (x.name) d.propios.push({ id, name: x.name, m: x.m }); continue; }
    if (f === 'o') { if (x.o) d.objetivos.push({ id, ...x.o }); continue; }
    if (f === 'c') { if (x.c) { if (id === 'alt') d.cuerpo.alt = x.c; else d.cuerpo.pesos[id] = x.c; } continue; }
    if (f === 'pl') { d.plan = x.pl; continue; }
    if (f === 'a') { d.ajustes[id] = x.a; continue; }
    if (f === 'n') { if (x.n) d.notas[id] = x.n; continue; }
    if (!x.s) continue;
    const dia = d.dias[f] ||= { w: '', ex: {} };
    dia.ex[id] = x.s;
    if (x.t >= (ult[f] || 0)) { ult[f] = x.t; dia.w = x.w; }
  }
  for (const l of [d.propios, d.objetivos]) l.sort((a, b) => a.id < b.id ? -1 : 1);
  const n = validar(d); n.t = t;
  try { localStorage.setItem(CLAVE, JSON.stringify(n)); } catch { return false; }
  db = n; guardado = entradas(db);
  return true;
}
function vaciarLocal() { db = vacia(); guardado = {}; localStorage.removeItem(CLAVE); }
function guardar() {
  const ahora = entradas(db), t = { ...db.t }, dif = [];
  for (const k of new Set([...Object.keys(guardado), ...Object.keys(ahora)]))
    if (JSON.stringify(guardado[k]) !== JSON.stringify(ahora[k])) { t[k] = Math.max(Date.now(), (t[k] || 0) + 1); dif.push(k); }
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...db, t }));
    db.t = t; guardado = ahora;
    if (dif.length) nube.pendiente();
    return true;
  }
  catch { aviso('No se ha podido guardar: el móvil no deja almacenar datos'); return false; }
}

/* ---------- Utilidades ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hoy = () => iso(new Date());
const fecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d); };
const fmt = (f, o) => fecha(f).toLocaleDateString('es-ES', o).replace(/,/g, '');
function corta(f) {
  if (f === hoy()) return 'Hoy';
  const o = { weekday: 'short', day: 'numeric', month: 'short' };
  if (f.slice(0, 4) !== hoy().slice(0, 4)) o.year = 'numeric';
  return fmt(f, o);
}
const kg = n => n.toLocaleString('es-ES', { maximumFractionDigits: 2, useGrouping: false });
const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const esCardio = e => e.m === 'Cardio';
// En abdomen solo se apuntan repes, salvo los que llevan peso
const conCarga = e => !esCardio(e) && (e.id === 'oblicuos-banco' || !e.m.startsWith('Abdomen'));
// La plancha se apunta en segundos en vez de repes
const enSegundos = e => e.id === 'plancha';
const nEntreno = w => ENTRENOS[w]?.name || 'Otro';
const entrenosVisibles = () => Object.entries(ENTRENOS).filter(([id, w]) => !w.soloPlan || db.plan?.rutina[id] || Object.values(db.dias).some(d => d.w === id));
const nSeries = n => pl(n, 'serie', 'series');
const nRepes = n => pl(n, 'rep', 'repes');
const nTramos = n => pl(n, 'tramo', 'tramos');
const suma = sets => sets.reduce((t, s) => t + s.r, 0);
const maxKg = sets => Math.max(...sets.map(s => s.kg));
const serie = s => s.kg ? `${kg(s.kg)}\u00a0kg\u00a0×\u00a0${s.r}` : nRepes(s.r);
const tramo = s => `${s.r}\u00a0min`;
const aguante = s => `${s.r}\u00a0s`;
const nVeces = (e, n) => enSegundos(e) ? aguante({ r: n }) : nRepes(n);
// Resumen de un ejercicio en un día: «62,5 kg, 29 repes» o «30 min»
const enBreve = (e, sets) => esCardio(e) ? tramo({ r: suma(sets) }) : `${maxKg(sets) ? kg(maxKg(sets)) + ' kg, ' : ''}${nVeces(e, suma(sets))}`;
const ICO = {
  atras: '<path d="M15 5l-7 7 7 7"/>', ir: '<path d="M9 5l7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  papelera: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500h.01"/>',
  diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  copa: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.500 5 4 5M16 6h3.500c0 3-1.500 5-4 5M12 14v5M8.500 20h7"/>',
  sube: '<path d="M12 19V5M6 11l6-6 6 6"/>', baja: '<path d="M12 5v14M6 13l6 6 6-6"/>', igual: '<path d="M5 9h14M5 15h14"/>',
  lupa: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L20 20"/>',
  lapiz: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
};
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;

const todos = () => [...EJERCICIOS, ...db.propios];
const ejercicio = id => [...todos(), ...RETIRADOS].find(e => e.id === id) || { id, name: 'Ejercicio borrado', m: '' };
const grupo = e => GRUPOS.find(g => e.m.startsWith(g)) || 'Pierna';
const historial = id => Object.keys(db.dias).filter(f => db.dias[f].ex[id]).sort().reverse().map(f => ({ f, sets: db.dias[f].ex[id] }));
const figura = e => e.dibujo
  ? `<span class="fig"><img src="img/${e.id}-mini.webp" alt="" loading="lazy"></span>`
  : `<span class="fig"><span class="inicial" aria-hidden="true">${esc(e.name[0].toUpperCase())}</span></span>`;
// Se mueve, salvo que el móvil tenga activado «reducir movimiento»
const animacion = e => e.dibujo
  ? `<span class="fig"><picture><source srcset="img/${e.id}-mini.webp" media="(prefers-reduced-motion: reduce)"><img src="img/${e.id}.webp" alt="Cómo se hace: ${esc(e.name)}" width="480" height="480"></picture></span>` : figura(e);

let tAviso;
function aviso(txt, deshacer) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(txt)}</span>${deshacer ? '<button>Deshacer</button>' : ''}`;
  if (deshacer) $('button', t).onclick = () => { t.classList.remove('on'); deshacer(); };
  t.classList.add('on');
  clearTimeout(tAviso);
  tAviso = setTimeout(() => t.classList.remove('on'), deshacer ? 6000 : 2600);
}

/* ---------- Rutas: #/  #/w/push  #/e/dominadas?w=pull&d=2026-12-29  #/nuevo ---------- */
let diaDesde = null; // desde dónde se abrió un día: { f, v: 'planificar' | 'inicio' }
let edit = null;     // índice de la serie que se está corrigiendo
let pintadoEl = hoy();
function ruta() {
  const [p, q] = location.hash.slice(1).split('?');
  const [, a, b] = p.split('/');
  return { a, b, q: new URLSearchParams(q) };
}
function pintar(arriba) {
  pintadoEl = hoy();
  const r = ruta();
  if (r.a === 'w') pantallaEntreno(r.b);
  else if (r.a === 'e') pantallaEjercicio(r.b, r.q);
  else if (r.a === 'nuevo') pantallaNuevo(r.q);
  else if (r.a === 'cuenta') pantallaCuenta();
  else if (r.a === 'calendario') pantallaCalendario(r.q);
  else if (r.a === 'dia') pantallaDia(r.b, r.q);
  else if (r.a === 'planificar') r.b ? pantallaPreguntas(r.q) : pantallaPlanificar(r.q);
  else if (r.a === 'objetivo') r.b ? pantallaObjetivo(r.b) : pantallaPlanificar(r.q);
  else if (r.a === 'meta') pantallaMeta(r.q);
  else if (r.a === 'cuerpo') pantallaCuerpo();
  else if (r.a === 'progreso') r.b ? pantallaHistorial(r.b, r.q) : pantallaProgreso(r.q);
  else pantallaInicio();
  const tab = r.a === 'dia' && diaDesde ? { planificar: 'planificar', inicio: 'entrenar' }[diaDesde.v] : r.a === 'calendario' || r.a === 'dia' || volverDe(r.q).startsWith('#/dia') ? 'calendario'
    : r.a === 'progreso' || r.a === 'cuerpo' || volverDe(r.q).startsWith('#/progreso') ? 'progreso'
    : r.a === 'objetivo' || r.a === 'meta' || r.a === 'planificar' || volverDe(r.q).startsWith('#/planificar') ? 'planificar' : 'entrenar';
  document.querySelectorAll('#menu a').forEach(x => x.dataset.t === tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  if (arriba) scrollTo(0, 0);
}
// ?v=dia/2026-12-29: pantalla a la que vuelve la flecha de un ejercicio
const volverDe = q => /^(dia|objetivo|progreso)\/[\w-]+$/.test(q.get('v') || '') ? `#/${q.get('v')}${q.get('e') ? `?w=${q.get('w')}` : ''}` : '';   // e: al historial se llegó desde el ejercicio
const scrolls = {};
let rutaActual = location.hash;
addEventListener('scroll', () => { scrolls[rutaActual] = scrollY; }, { passive: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('hashchange', () => {
  rutaActual = location.hash; edit = null;
  const y = ruta().a === 'w' ? scrolls[rutaActual] || 0 : 0;
  pintar(); scrollTo(0, y);
});
// Si la app se quedó abierta de un día para otro, que no apunte en el día anterior
document.addEventListener('visibilitychange', () => { if (!document.hidden && pintadoEl !== hoy()) { edit = null; pintar(true); } });

const cabecera = (titulo, volver, w) => `<header class="top"><a class="back" href="${volver}" aria-label="Volver">${ico('atras')}</a>${w ? '<span class="w"></span>' : ''}<h1>${esc(titulo)}</h1></header>`;

const btnInfo = `<button class="info" aria-label="Cómo funciona" aria-haspopup="dialog">${ico('info')}</button>`;
const info = $('#info');
app.addEventListener('click', e => { if (e.target.closest('.info')) { info.showModal(); info.scrollTop = 0; } });
$('#info-x').onclick = $('#info-ok').onclick = () => info.close();
info.onclick = e => { if (e.target === info) info.close(); };   // tocar fuera
addEventListener('hashchange', () => info.close());

/* ---------- Ponerla como app: se avisa una sola vez ---------- */
const instalada = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
const dInst = $('#instalar'), esApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let instalador;   // Android deja instalar con un botón
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador = e; $('#inst-si').hidden = false; $('#inst-como').hidden = true; });
$('#inst-si').onclick = () => { dInst.close(); instalador.prompt(); };
$('#inst-no').onclick = () => dInst.close();
function invitar() {
  const k = CLAVE + '-instalar';
  if (instalada || nube.cuenta || !matchMedia('(pointer: coarse)').matches || localStorage.getItem(k)) return;
  $('#inst-como').innerHTML = esApple ? 'En Safari, toca <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.' : 'Toca el menú <b>⋮</b> y luego <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.';
  dInst.showModal();
  try { localStorage.setItem(k, '1'); } catch { /* volverá a salir */ }
}

/* ---------- Inicio ---------- */
function pantallaInicio() {
  app.removeAttribute('data-w');
  const f = hoy(), dsem = new Date().getDay(), dias = Object.keys(db.dias).sort().reverse();
  const cta = nube.activa && nube.cuenta;
  const C = calendarioPlan(), hoyPlan = C?.de(f), quedan = hoyPlan ? ejerciciosDe(hoyPlan, C).filter(x => !db.dias[f]?.ex[x.id]).length : 0;
  app.innerHTML = `${btnInfo}
  <p class="home-date">${fmt(f, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
  <h1>¿Qué entrenas hoy?</h1>
  ${nube.activa && (!cta || cta.caducada) ? `<div class="aviso">${cta ? 'Tu sesión ha caducado. Lo que apuntes se guarda aquí y se subirá al entrar.' : 'Entra con tu mail para tener tu histórico en cualquier dispositivo.'}<a class="sec full" href="#/cuenta">Entrar</a></div>` : ''}
  ${quedan ? `<a class="toca" data-w="${hoyPlan.w}" href="#/dia/${f}?v=inicio"><b>Hoy toca: ${nEntreno(hoyPlan.w)}</b><span>${db.dias[f] ? `Te ${quedan === 1 ? 'queda' : 'quedan'} ${pl(quedan, 'ejercicio', 'ejercicios')}` : pl(quedan, 'ejercicio', 'ejercicios')}${hoyPlan.suave ? '. Semana suave' : ''}</span></a>` : ''}
  ${hoyPlan ? '' : db.objetivos.map(o => ({ o, P: plan(o, historial(o.id), f) })).filter(({ o, P }) => !P.logro && P.hoy && !P.hoy.hecha && o.dias.includes(diaSem(f)))
    .map(({ o, P }) => `<a class="toca" href="#/e/${o.id}?w=${db.dias[f]?.w || 'todos'}"><b>${esc(ejercicio(o.id).name)}: ${receta(P.hoy)}</b><span>Hoy te toca por tu objetivo de ${kg(o.kg)} kg</span></a>`).join('')}
  <a class="entreno todos" href="#/w/todos"><b>Todos los ejercicios</b><span>Elige lo que quieras hacer hoy</span>${db.dias[f]?.w === '' ? '<em>Seguir</em>' : ''}</a>
  <h2>Entrenamientos sugeridos</h2>
  <nav class="entrenos">${Object.entries(ENTRENOS).filter(([, w]) => !w.soloPlan).map(([id, w]) => {
    const enCurso = db.dias[f]?.w === id;
    return `<a class="entreno" data-w="${id}" href="#/w/${id}"><b>${w.name}</b><span>${w.sub}</span>${enCurso ? '<em>Seguir</em>' : !db.dias[f] && (C ? hoyPlan?.w === id : w.dia === dsem) ? '<em>Toca hoy</em>' : ''}</a>`;
  }).join('')}</nav>
  ${instalada ? '' : `<p class="aviso">Pon la web en la pantalla de inicio y ábrela siempre desde ese icono: funciona sin cobertura y tus registros quedan ahí. En iPhone: Compartir, «Añadir a pantalla de inicio». En Android: menú ⋮, «Instalar aplicación».</p>`}
  ${dias.length ? `<h2>Últimos entrenos</h2><div class="list">${dias.slice(0, 20).map(d => {
    const dia = db.dias[d], ex = Object.entries(dia.ex);
    return `<details class="dia" data-w="${dia.w}"><summary><span class="w"></span><span class="t"><strong>${corta(d)}</strong><span class="muted">${nEntreno(dia.w)}, ${pl(ex.length, 'ejercicio', 'ejercicios')}</span></span>${ico('ir')}</summary>
    <div class="in"><a class="ver" href="#/dia/${d}"><strong>Ver resumen del día</strong></a>${ex.map(([id, s]) => `<a href="#/e/${id}?w=${dia.w}&d=${d}"><span>${esc(ejercicio(id).name)}</span><span>${enBreve(ejercicio(id), s)}</span></a>`).join('')}</div></details>`;
  }).join('')}</div>` : ''}
  ${cta ? `<h2>Tu cuenta</h2><p>${esc(cta.mail)}</p><p class="muted" id="estado"></p><button class="sec full" id="salir">Cerrar sesión</button>` : ''}
  <p class="creditos">Dibujos de <a href="https://github.com/everkinetic/data">Everkinetic</a>, licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>, adaptados. Algunas máquinas son dibujos propios.</p>`;
  pintarEstado();
  if (cta) $('#salir').onclick = async ev => { ev.target.disabled = true; await nube.salir(); pintar(!nube.cuenta); };
}

/* ---------- Entreno: elegir ejercicio ---------- */
function fila(e, w) {
  const h = historial(e.id), dia = h[0]?.f === hoy() ? h[0] : null;
  const info = dia ? `<span class="last ok">Hoy: ${esCardio(e) ? '' : nSeries(dia.sets.length) + ', '}${esCardio(e) ? enBreve(e, dia.sets) : nVeces(e, suma(dia.sets))}</span>`
    : h[0] ? `<span class="last">${corta(h[0].f)}: ${enBreve(e, h[0].sets)}</span>` : '';
  return `<a class="row" href="#/e/${e.id}?w=${w}">${figura(e)}<span class="t"><strong>${esc(e.name)}</strong><span class="musculo">${esc(e.m)}</span>${info}</span>${ico('ir')}</a>`;
}
// Días que se ha hecho cada ejercicio en los 3 últimos meses: { id: días }
function frecuencia() {
  const desde = sumaDias(hoy(), -90), n = {};
  for (const f in db.dias) if (f >= desde) for (const id in db.dias[f].ex) n[id] = (n[id] || 0) + 1;
  return n;
}
function pantallaEntreno(w) {
  const W = ENTRENOS[w];
  if (W) app.dataset.w = w; else { app.removeAttribute('data-w'); w = 'todos'; }
  const deHoy = Object.keys(db.dias[hoy()]?.ex || {});
  const veces = frecuencia(), porUso = (a, b) => (veces[b] || 0) - (veces[a] || 0);
  let sug = [];
  if (W) {
    // Lo sugerido, más lo que hayas hecho por tu cuenta en los 3 últimos entrenos de este tipo
    const previos = Object.keys(db.dias).filter(f => f !== hoy() && db.dias[f].w === w).sort().reverse().slice(0, 3);
    sug = [...new Set([...W.sugeridos, ...previos.flatMap(f => Object.keys(db.dias[f].ex))])]
      .filter(id => !deHoy.includes(id) && todos().some(e => e.id === id)).sort(porUso);
  }
  // Siguen también en su grupo, para encontrarlos donde siempre
  const masHechos = W ? [] : todos().map(e => e.id).filter(id => veces[id] > 1 && !deHoy.includes(id)).sort(porUso).slice(0, 6);
  const resto = todos().filter(e => !deHoy.includes(e.id) && !sug.includes(e.id));
  const lista = ids => `<div class="list">${ids.map(id => fila(ejercicio(id), w)).join('')}</div>`;
  app.innerHTML = cabecera(W ? W.name : 'Todos los ejercicios', '#/', !!W)
    + `<label class="buscar">${ico('lupa')}<input id="busca" type="search" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio por nombre" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label><div id="hallados" aria-live="polite"></div><div id="listas">`
    + (W ? '' : `<nav class="saltos" aria-label="Ir a un grupo">${GRUPOS.map((g, i) => `<button data-g="${i}">${g}</button>`).join('')}</nav>`)
    + (deHoy.length ? `<h2>Hechos hoy</h2>${lista(deHoy)}` : '')
    + (masHechos.length ? `<h2>Los que más haces</h2>${lista(masHechos)}` : '')
    + (sug.length ? `<h2>Sugeridos</h2>${lista(sug)}` : '')
    + (W && resto.length ? '<h2>Otros ejercicios</h2><p class="muted">También puedes hacer cualquiera de estos.</p>' : '')
    + GRUPOS.map((g, i) => { const l = resto.filter(e => grupo(e) === g); return l.length ? `<h2 id="g${i}">${g}</h2>${lista(l.map(e => e.id))}` : ''; }).join('')
    + `<a class="sec full" style="margin-top:24px" href="#/nuevo?w=${w}">Añadir un ejercicio nuevo</a></div>`;
  const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), caja = $('#busca');
  caja.oninput = () => {
    const ps = llano(caja.value).split(/\s+/).filter(Boolean);
    const l = ps.length ? todos().filter(e => { const t = llano(`${e.name} ${e.m}`); return ps.every(p => t.includes(p)); }) : [];
    $('#listas').hidden = !!ps.length;
    $('#hallados').innerHTML = !ps.length ? '' : l.length ? lista(l.map(e => e.id))
      : `<p class="muted">No hay ningún ejercicio con ese nombre.</p><a class="sec full" href="#/nuevo?w=${w}">Añadir un ejercicio nuevo</a>`;
  };
  caja.onkeydown = ev => { if (ev.key === 'Enter') caja.blur(); };   // esconde el teclado
  app.querySelectorAll('.saltos button').forEach(b => {
    const h = $('#g' + b.dataset.g);
    if (h) b.onclick = () => h.scrollIntoView(); else b.disabled = true;
  });
}

/* ---------- Ejercicio: anotar e historial ---------- */
const control = (i, paso, valor, etiqueta, u) => `<div class="ctl"><button data-d="-${paso}" data-i="${i}" aria-label="Quitar ${kg(paso)} ${etiqueta}">${ico('menos')}</button><label><input class="kg" id="${i}" inputmode="${i === 'kg' ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="${i === 'kg' ? 6 : 3}" aria-label="${etiqueta}" value="${kg(valor)}"><span>${u}</span></label><button data-d="${paso}" data-i="${i}" aria-label="Añadir ${kg(paso)} ${etiqueta}">${ico('mas')}</button></div>`;
const val = i => { const t = $('#' + i).value.trim().replace(',', '.'); return t === '' ? NaN : Number(t); };
function botonesMasMenos() {
  app.querySelectorAll('.ctl button').forEach(b => b.onclick = () => {
    const i = b.dataset.i, n = Math.max(i === 'r' ? 1 : 0, (val(i) || 0) + Number(b.dataset.d));
    $('#' + i).value = kg(Math.min(n, 999));
  });
  app.querySelectorAll('.ctl input').forEach(i => {
    i.onfocus = () => setTimeout(() => i.select());
    i.onkeydown = ev => { if (ev.key === 'Enter') i.id === 'kg' && $('#r') ? $('#r').focus() : (i.blur(), $('#ok').click()); };
  });
}
const dTec = $('#tecnica');
dTec.onclick = ev => { if (ev.target === dTec || ev.target.closest('button')) dTec.close(); };
function verTecnica(e) {
  $('#tec-t').textContent = e.name;
  $('dl', dTec).innerHTML = ['Colócate', 'Hazlo', 'Evita'].map((t, i) => `<div><dt>${t}</dt><dd>${esc(TECNICA[e.id][i])}</dd></div>`).join('');
  dTec.showModal(); dTec.scrollTop = 0;
}
// La nota se cambia en una ventana y solo se repinta ella, para no perder el peso o las repes que estés poniendo
function activarNota(id, nombre) {
  const ver = () => { const n = db.notas[id]; $('#nota').hidden = !n; $('#sin-nota').hidden = !!n; $('#nota span').textContent = n || ''; };
  const abrir = () => {
    const d = $('#ventana-nota'), t = $('#texto-nota');
    $('#nota-de').textContent = nombre; t.value = db.notas[id] || '';
    d.querySelector('form').onsubmit = () => {
      const x = t.value.trim().slice(0, 200), antes = db.notas[id];
      if (x === (antes || '')) return;
      if (x) db.notas[id] = x; else delete db.notas[id];
      if (guardar()) { if ($('#nota')) ver(); aviso(x ? 'Nota guardada' : 'Nota borrada'); }
    };
    d.showModal();
  };
  ver(); $('#nota').onclick = $('.anadir-nota').onclick = abrir;
}
function pantallaEjercicio(id, q) {
  const e = ejercicio(id), w = q.get('w') || '', W = ENTRENOS[w];
  if (W) app.dataset.w = w; else app.removeAttribute('data-w');
  const pedida = q.get('d'), f = /^\d{4}-\d\d-\d\d$/.test(pedida || '') && pedida <= hoy() ? pedida : hoy();
  const h = historial(id), sets = db.dias[f]?.ex[id] || [], antes = h.find(x => x.f < f);
  if (edit !== null && !sets[edit]) edit = null;
  const meta = f === hoy() && db.objetivos.find(o => o.id === id), P = meta && plan(meta, h, f), toca = P && !P.logro && P.hoy;
  const C0 = f === hoy() ? calendarioPlan() : null, s0 = C0?.de(f), x0 = s0 && !toca && ejerciciosDe(s0, C0).find(x => x.id === id && !x.obj), sug = x0 && sugerir(x0);
  const base = edit !== null ? sets[edit] : sets.at(-1) || toca || (sug && sug.kg !== undefined && sug) || antes?.sets[0] || { kg: e.corporal ? 0 : 20, r: enSegundos(e) ? 30 : 10 };
  const propio = db.propios.includes(e), C = esCardio(e), K = conCarga(e), uno = C ? 'Tramo' : 'Serie', nUnos = C ? nTramos : nSeries, S = enSegundos(e), txt = C ? tramo : S ? aguante : serie, uds = C ? 'min' : S ? 's' : 'repes';
  const marca = h.length && mejorMarca(h, C);
  const b0 = C && edit === null && !sets.length ? sug || antes?.sets[0] || { kg: 0, r: 20 } : base;
  const celdas = s => `${!K ? `<span><b>${s.r}</b> <small>${uds}</small></span><span></span>` : `<span><b>${kg(s.kg)}</b> <small>kg</small></span><span><b>${s.r}</b> <small>repes</small></span>`}`;

  app.innerHTML = cabecera(e.name, volverDe(q) ? volverDe(q) : q.get('d') ? '#/' : `#/w/${w || 'todos'}`)
  + `<section class="ficha">${TECNICA[id] ? `<button class="figs" id="como" aria-label="Cómo se hace: ${esc(e.name)}" aria-haspopup="dialog">${animacion(e)}${ico('info')}</button>` : `<div class="figs">${animacion(e)}</div>`}
    <dl><div><dt>${C ? 'Tipo' : 'Músculo'}</dt><dd>${esc(e.m)}</dd></div><div><dt>Día</dt><dd><span class="fecha">${corta(f)}<input type="date" aria-label="Cambiar el día" value="${f}" max="${hoy()}"></span></dd></div><div id="sin-nota"><dt>Nota</dt><dd><button class="anadir-nota">Añadir</button></dd></div></dl></section>
  <button class="nota" id="nota" aria-label="Cambiar la nota"><span></span>${ico('lapiz')}</button>
  ${h.length ? `<p class="tope"><span>${C ? 'Más tiempo en un día' : K ? 'Tu máximo' : S ? 'Más tiempo en una serie' : 'Más repes en una serie'}<small>${corta(marca.f)}</small></span><b class="num">${C ? marca.r + ' min' : !K ? nVeces(e, marca.r) : marca.kg ? `${kg(marca.kg)} kg × ${marca.r}` : `${nRepes(marca.r)}`}</b></p>` : ''}
  ${toca ? `<a class="toca" href="#/objetivo/${id}"><b>Hoy: ${receta(toca)}</b><span>${toca.intento ? 'Intento de tu objetivo. ' : ''}Calienta antes: ${calentar(toca)}</span></a>` : ''}
  ${sug ? `<div class="toca"><b>Hoy: ${sug.txt}</b><span>${sug.nota}</span></div>` : ''}
  <section class="panel">
    <h2>${uno} ${edit !== null ? edit + 1 : sets.length + 1}${edit !== null ? '<small>Corrigiendo</small>' : K && e.corporal ? '<small>0 kg = solo tu peso</small>' : K ? `<select id="modo" aria-label="Cómo apuntas el peso">${[['', '¿Total o por lado?'], ['total', 'Peso total'], ['lado', 'Peso por lado']].map(([v, t]) => `<option value="${v}"${(db.ajustes[id] || '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select>` : ''}</h2>
    ${K ? control('kg', 2.5, b0.kg, 'kilos', 'kg') : ''}${C ? control('r', 5, b0.r, 'minutos', 'min') : S ? control('r', 5, b0.r, 'segundos', 's') : control('r', 1, b0.r, 'repeticiones', 'repes')}
    <button class="main" id="ok">${edit !== null ? 'Guardar cambio' : `Guardar ${uno.toLowerCase()} ${sets.length + 1}`}</button>
    ${edit !== null ? `<div class="dos"><button class="sec" id="no">Cancelar</button><button class="sec" id="del">Borrar ${uno.toLowerCase()}</button></div>` : ''}
    ${sets.length ? `<ol class="series">${sets.map((s, i) => `<li><button data-s="${i}" class="${i === edit ? 'on' : ''}" aria-label="Corregir ${uno.toLowerCase()} ${i + 1}: ${txt(s)}"><small>${uno} ${i + 1}</small>${celdas(s)}${ico('lapiz')}</button></li>`).join('')}</ol>
    <p class="total"><span>Total, ${nUnos(sets.length)}</span><span><b class="num">${suma(sets)}</b> ${uds}</span></p>` : ''}
  </section>
  ${antes ? `<h2>${f === hoy() ? 'Último día' : 'Día anterior'}: ${corta(antes.f).toLowerCase()}</h2>
  <section class="panel"><ol class="series fijas">${antes.sets.map((s, i) => `<li><small>${uno} ${i + 1}</small>${celdas(s)}</li>`).join('')}</ol>${antes.sets.length > 1 ? `<p class="total"><span>Total, ${nUnos(antes.sets.length)}</span><span><b class="num">${suma(antes.sets)}</b> ${uds}</span></p>` : ''}</section>`
    : h.length ? '' : `<p class="muted" style="margin-top:14px">La próxima vez verás aquí lo que hiciste hoy, serie a serie.</p>`}
  ${h.length ? `<a class="sec full" href="#/progreso/${id}?w=${w || 'todos'}">Ver historial y progreso</a>` : ''}
  ${propio ? `<a class="sec full" href="#/nuevo?w=${w}&id=${id}">Cambiar nombre o músculo</a>` : ''}`;

  const irA = d => { const n = `#/e/${id}?w=${w}${d === hoy() ? '' : `&d=${d}`}${volverDe(q) ? `&v=${q.get('v')}${q.get('e') ? '&e=1' : ''}` : ''}`; edit = null; if (n === location.hash) pintar(); else { history.replaceState(null, '', n); rutaActual = n; pintar(); } scrollTo(0, 0); };
  const iF = $('.fecha input');
  iF.onclick = () => { try { iF.showPicker(); } catch { /* el navegador lo abre solo */ } };
  iF.onchange = () => { if (iF.value && iF.value <= hoy()) irA(iF.value); };

  botonesMasMenos();
  activarNota(id, e.name);
  if ($('#como')) $('#como').onclick = () => verTecnica(e);
  if ($('#modo')) $('#modo').onchange = ev => { if (ev.target.value) db.ajustes[id] = ev.target.value; else delete db.ajustes[id]; if (guardar() && sug) { const v = [$('#kg').value, $('#r').value]; pintar(); [$('#kg').value, $('#r').value] = v; } };
  const cambiar = (fn, msg) => cambiarDia(id, f, fn, msg);
  $('#ok').onclick = () => {
    const s = { kg: Math.round((K ? val('kg') : 0) * 100) / 100, r: val('r') }, hora = edit !== null ? sets[edit].h : f === hoy() ? Math.floor(Date.now() / 1000) : 0;
    if (hora) s.h = hora;
    if (!(s.kg >= 0 && s.kg < 1000)) { aviso('Revisa el peso: tiene que ser un número'); return $('#kg').focus(); }
    if (!(Number.isInteger(s.r) && s.r > 0)) { aviso(C ? 'Revisa los minutos: tienen que ser un número entero' : S ? 'Revisa los segundos: tienen que ser un número entero' : 'Revisa las repes: tiene que ser un número entero'); return $('#r').focus(); }
    const tope = Math.max(-1, ...h.flatMap(x => x.f === f ? [] : x.sets.map(t => t.kg))), deHoy = sets.length ? maxKg(sets) : -1;
    const record = K && tope >= 0 && s.kg > tope && s.kg > deHoy;
    const n = edit !== null ? edit : sets.length;
    cambiar(() => {
      const dia = db.dias[f] ||= { w: W ? w : '', ex: {} };
      if (W && !q.get('d')) dia.w = w;
      (dia.ex[id] ||= [])[n] = s;
    }, record ? `Nuevo peso máximo: ${kg(s.kg)} kg` : C ? `Guardado: ${tramo(s)}` : `Serie ${n + 1} guardada: ${txt(s)}`);
    navigator.storage?.persist?.();
  };
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { edit = +b.dataset.s; pintar(); $('.panel').scrollIntoView({ block: 'start' }); });
  if (edit !== null) {
    $('#no').onclick = () => { edit = null; pintar(); };
    $('#del').onclick = () => cambiar(() => {
      const ex = db.dias[f].ex; ex[id].splice(edit, 1);
      if (!ex[id].length) delete ex[id];
      if (!Object.keys(ex).length) delete db.dias[f];
    }, `${uno} borrad${C ? 'o' : 'a'}`);
  }
}
// Cambia un ejercicio de un día, guarda y ofrece deshacer
function cambiarDia(id, f, fn, msg) {
  const copia = JSON.stringify(db), y = scrollY;
  fn();
  if (!guardar()) { db = JSON.parse(copia); return; }
  edit = null; pintar(); scrollTo(0, y);
  // Deshacer solo toca este ejercicio de este día, por si entretanto ha llegado algo de la nube
  const viejo = JSON.parse(copia).dias[f];
  aviso(msg, () => {
    const dia = db.dias[f] ||= { w: '', ex: {} };
    if (viejo?.ex[id]) { dia.ex[id] = viejo.ex[id]; dia.w = viejo.w; } else delete dia.ex[id];
    if (!Object.keys(dia.ex).length) delete db.dias[f];
    edit = null; guardar(); pintar();
  });
}
// Peso máximo y las repes con ese peso; en cardio, el día con más minutos
const mejorMarca = (h, C) => (C ? h.map(x => ({ f: x.f, kg: 0, r: suma(x.sets) })) : h.flatMap(x => x.sets.map(s => ({ ...s, f: x.f }))))
  .reduce((a, s) => s.kg > a.kg || (s.kg === a.kg && s.r > a.r) ? s : a);

/* ---------- Progreso ---------- */
const PERIODOS = { 1: '1 mes', 3: '3 meses', 12: '1 año', 0: 'Todo' };
const signo = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} %`;
function pantallaProgreso(q) {
  app.removeAttribute('data-w');
  const p = q.get('p') in PERIODOS ? q.get('p') : '3', h0 = fecha(hoy());
  const desde = +p ? iso(new Date(h0.getFullYear(), h0.getMonth() - p, h0.getDate())) : '';
  const hechos = [...new Set(Object.values(db.dias).flatMap(d => Object.keys(d.ex)))].map(ejercicio);
  const l = hechos.map(e => progreso(e, desde)).filter(Boolean).sort((a, b) => b.pct - a.pct), de = v => l.filter(x => x.va === v);
  const sem = semanas(), pasadas = sem.slice(0, -1), max = Math.max(1, ...sem.map(s => s.n));
  const fila = ({ e, a, b, pct, va }) => { const t = esCardio(e) ? tramo : enSegundos(e) ? aguante : serie;
    return `<a class="linea avance" href="#/progreso/${e.id}"><span><strong>${esc(e.name)}</strong><span class="muted">${t(a)} <span aria-label="a">→</span> <b class="ahora">${t(b)}</b></span></span><b class="num">${ico(va > 0 ? 'sube' : va < 0 ? 'baja' : 'igual')}${signo(pct)}</b></a>`; };
  const ps = pesos(), u = ps.at(-1);
  app.innerHTML = `${btnInfo}<h1>Progreso</h1>
  <div class="list cuerpo"><a class="linea" href="#/cuerpo"><span><strong>${u ? 'Tu peso' : 'Tu peso y altura'}</strong><span class="muted">${u ? `${corta(u.f)}${ps.length > 1 ? `, ${cambioPeso(u.v - ps[0].v)} desde el ${fmt(ps[0].f, { day: 'numeric', month: 'short' })}` : ''}` : 'Apúntalos para ver cómo cambias'}</span></span>${u ? `<b class="num">${kg(u.v)} kg</b>` : ''}${ico('ir')}</a></div>
  <nav class="periodo" aria-label="Periodo">${['1', '3', '12', '0'].map(k => `<a href="#/progreso?p=${k}"${k === p ? ' aria-current="true"' : ''}>${PERIODOS[k]}</a>`).join('')}</nav>
  ${l.length ? `<section class="panel nota"><p>${de(1).length ? `Mejoras en <b class="num">${de(1).length}</b> de ${pl(l.length, 'ejercicio', 'ejercicios')}` : 'Te mantienes'}</p>
    <p class="muted">Se compara tu mejor serie de los primeros días con la de los últimos. El % junta peso y repes.</p></section>
  ${[[1, 'Suben'], [0, 'Se mantienen'], [-1, 'Bajan']].map(([v, t]) => de(v).length ? `<h2>${t}</h2><div class="list">${de(v).map(fila).join('')}</div>` : '').join('')}`
    : `<p class="intro">${hechos.length ? 'Aún no hay nada que comparar en este periodo. ' : ''}Cuando repitas un ejercicio otro día, aquí verás si levantas más que antes.</p>`}
  ${sem.length ? `<h2>Días por semana</h2><section class="panel"><p class="muted">${pasadas.length ? `De media, <b class="ahora">${(pasadas.reduce((t, s) => t + s.n, 0) / pasadas.length).toLocaleString('es-ES', { maximumFractionDigits: 1 })}</b> días por semana, sin contar esta.` : 'Tu primera semana.'}</p>
  <ol class="barras">${sem.map((s, i) => `<li aria-label="Semana del ${fmt(s.l, { day: 'numeric', month: 'long' })}: ${pl(s.n, 'día', 'días')}"><b class="num">${s.n}</b><i style="height:${Math.round(72 * s.n / max)}px"></i><small>${i === sem.length - 1 ? 'Esta' : fmt(s.l, { day: 'numeric', month: 'numeric' })}</small></li>`).join('')}</ol></section>` : ''}`;
}
function pantallaHistorial(id, q) {
  const e = ejercicio(id), h = historial(id), w = q.get('w'), C = esCardio(e), K = conCarga(e), nUnos = C ? nTramos : nSeries, wc = ENTRENOS[w] ? w : wDe(id);
  if (ENTRENOS[wc]) app.dataset.w = wc; else app.removeAttribute('data-w');
  app.innerHTML = cabecera(e.name, w ? `#/e/${id}?w=${w}` : '#/progreso')
  + (h.length ? resumen(h, C, K, enSegundos(e)) + `<h2>Todos los días</h2><div class="list dias">${h.map(x => `<div class="reg"><button class="dia" data-f="${x.f}"><span class="cab"><span>${corta(x.f)}</span><b>${C ? `${suma(x.sets)} min` : !K ? nVeces(e, suma(x.sets)) : maxKg(x.sets) ? `máx. ${kg(maxKg(x.sets))} kg` : 'Peso corporal'}</b></span>
    ${C ? `<span class="muted">${nTramos(x.sets.length)}</span>` : `<span class="sets">${x.sets.map(s => `<i>${s.kg ? `${kg(s.kg)} × ${s.r}` : s.r}</i>`).join('')}</span><span class="muted">${nSeries(x.sets.length)}${K ? `, ${suma(x.sets)} repes en total` : ''}</span>`}</button><button class="borrar" data-b="${x.f}" aria-label="Borrar el registro: ${corta(x.f)}">${ico('papelera')}</button></div>`).join('')}</div>`
    : '<p>No hay nada apuntado de este ejercicio.</p>');
  app.querySelectorAll('.dia').forEach(b => b.onclick = () => { location.hash = `#/e/${id}?w=${w || db.dias[b.dataset.f].w || 'todos'}&d=${b.dataset.f}&v=progreso/${id}${w ? '&e=1' : ''}`; });
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const d = b.dataset.b, n = db.dias[d]?.ex[id]?.length;
    if (!n || !confirm(`¿Borrar ${e.name}, ${corta(d).toLowerCase()} (${nUnos(n)})?`)) return;
    cambiarDia(id, d, () => {
      delete db.dias[d].ex[id];
      if (!Object.keys(db.dias[d].ex).length) delete db.dias[d];
    }, 'Registro borrado');
  });
  grafico(h, C, enSegundos(e));
}
function resumen(h, C, K, S) {
  const graf = h.length > 1 ? '<div class="graf"></div>' : '', top = h.reduce((a, x) => suma(x.sets) > suma(a.sets) ? x : a);
  if (C) return `<dl class="resumen"><div><dt>Más tiempo en un día</dt><dd>${suma(top.sets)} <small>min</small></dd><p>${corta(top.f)}</p></div>
    <div><dt>En total</dt><dd>${suma(h.flatMap(x => x.sets))} <small>min</small></dd><p>${pl(h.length, 'día', 'días')}</p></div></dl>${graf}`;
  const all = h.flatMap(x => x.sets.map(s => ({ ...s, f: x.f })));
  const pk = all.reduce((a, s) => s.kg > a.kg || (s.kg === a.kg && s.r > a.r) ? s : a);
  const pr = all.reduce((a, s) => s.r > a.r || (s.r === a.r && s.kg > a.kg) ? s : a);
  if (!K) return `<dl class="resumen"><div><dt>Más ${S ? 'tiempo' : 'repes'} en una serie</dt><dd>${pr.r}${S ? ' <small>s</small>' : ''}</dd><p>${corta(pr.f)}</p></div>
    <div><dt>Más ${S ? 'tiempo' : 'repes'} en un día</dt><dd>${suma(top.sets)}${S ? ' <small>s</small>' : ''}</dd><p>${corta(top.f)}</p></div></dl>${graf}`;
  return `<dl class="resumen"><div><dt>Peso máximo</dt><dd>${pk.kg ? `${kg(pk.kg)} <small>kg</small>` : 'Corporal'}</dd><p>${nRepes(pk.r)}, ${corta(pk.f).toLowerCase()}</p></div>
  <div><dt>Más repes en una serie</dt><dd>${pr.r}</dd><p>${pr.kg ? `con ${kg(pr.kg)} kg` : 'sin peso extra'}</p></div></dl>${graf}`;
}
// Línea con el peso máximo de cada día (o las repes, si siempre es sin peso)
function grafico(h, C, S) {
  const conPeso = !C && h.some(x => maxKg(x.sets));
  const pts = h.slice(0, 15).reverse().map(x => ({ f: x.f, v: C ? suma(x.sets) : conPeso ? maxKg(x.sets) : Math.max(...x.sets.map(s => s.r)) }));
  linea(pts, C ? ' min' : conPeso ? ' kg' : S ? ' s' : ' repes', `${C ? 'Minutos' : conPeso ? 'Peso máximo' : S ? 'Máximo de segundos' : 'Máximo de repes'} por día`);
}
// pts: [{ f, v }] del más antiguo al más nuevo
function linea(pts, u, titulo) {
  const el = $('.graf'); if (!el) return;
  const A = 320, B = 120, vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs);
  const t0 = +fecha(pts[0].f), t1 = +fecha(pts.at(-1).f);
  const X = p => 8 + (A - 16) * (+fecha(p.f) - t0) / (t1 - t0), Y = v => hi === lo ? 55 : 92 - 72 * (v - lo) / (hi - lo);
  el.innerHTML = `<p><span>${titulo}</span><b></b></p>
  <svg viewBox="0 0 ${A} ${B}" role="img" aria-label="De ${kg(vs[0])}${u} a ${kg(vs.at(-1))}${u}. Los datos de cada día están en la lista de abajo.">
  <path d="M0 98H${A}" stroke="var(--line)"/><path d="M${pts.map(p => `${X(p).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('L')}" fill="none" stroke="var(--mark)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  ${pts.map(p => `<circle cx="${X(p)}" cy="${Y(p.v)}" r="4" fill="var(--mark)" stroke="var(--card)" stroke-width="2"/>`).join('')}
  <circle class="sel" r="7" fill="var(--mark)" stroke="var(--card)" stroke-width="2"/>
  <text x="0" y="115">${corta(pts[0].f)}</text><text x="${A}" y="115" text-anchor="end">${corta(pts.at(-1).f)}</text></svg>`;
  const svg = $('svg', el), ver = p => { $('b', el).textContent = `${corta(p.f)}: ${kg(p.v)}${u}`; $('.sel', el).setAttribute('cx', X(p)); $('.sel', el).setAttribute('cy', Y(p.v)); };
  ver(pts.at(-1));
  const mover = ev => { const b = svg.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * A; ver(pts.reduce((a, p) => Math.abs(X(p) - x) < Math.abs(X(a) - x) ? p : a)); };
  svg.onpointermove = svg.onpointerdown = mover;
}

/* ---------- Peso y altura ---------- */
const pesos = () => Object.entries(db.cuerpo.pesos).map(([f, v]) => ({ f, v })).sort((a, b) => a.f < b.f ? -1 : 1);
const cambioPeso = n => { const r = Math.round(n * 10) / 10; return r ? `${r > 0 ? '+' : '−'}${kg(Math.abs(r))} kg` : 'igual'; };
let diaPeso = '';   // día que se está apuntando, si no es hoy
addEventListener('hashchange', () => { diaPeso = ''; });
function pantallaCuerpo() {
  app.removeAttribute('data-w');
  const ps = pesos(), u = ps.at(-1), f = diaPeso || hoy(), ya = db.cuerpo.pesos[f];
  app.innerHTML = cabecera('Peso y altura', '#/progreso')
  + `<section class="panel"><h2>${ya ? 'Cambiar peso' : 'Apuntar peso'}<span class="fecha">${corta(f)}<input type="date" aria-label="Cambiar el día" value="${f}" max="${hoy()}"></span></h2>
    ${control('kg', .5, ya || u?.v || 70, 'kilos', 'kg')}<button class="main" id="ok">Guardar peso</button></section>
  <section class="panel altura"><label for="alt">Altura</label><span><input id="alt" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="175" value="${db.cuerpo.alt || ''}"> cm</span></section>
  ${ps.length ? `<h2>Tu peso</h2><dl class="resumen"><div><dt>Último</dt><dd>${kg(u.v)} <small>kg</small></dd><p>${corta(u.f)}</p></div>
    <div><dt>Cambio</dt><dd>${ps.length > 1 ? cambioPeso(u.v - ps[0].v).replace(' kg', ' <small>kg</small>') : '–'}</dd><p>${ps.length > 1 ? `desde ${kg(ps[0].v)} kg` : 'Con el próximo peso'}</p></div></dl>${ps.length > 1 ? '<div class="graf"></div>' : ''}
  <div class="list dias">${[...ps].reverse().map(x => `<div class="reg"><button class="dia" data-f="${x.f}"><span class="cab"><span>${corta(x.f)}</span><b>${kg(x.v)} kg</b></span></button><button class="borrar" data-b="${x.f}" aria-label="Borrar el peso: ${corta(x.f)}">${ico('papelera')}</button></div>`).join('')}</div>`
    : '<p class="muted" style="margin-top:14px">Pésate siempre en las mismas condiciones, por ejemplo al levantarte. Una vez por semana es suficiente.</p>'}`;
  const ir = d => { diaPeso = d === hoy() ? '' : d; pintar(true); };
  const poner = (d, v, msg) => {   // v vacío: borrar
    const antes = db.cuerpo.pesos[d], dejar = x => { if (x) db.cuerpo.pesos[d] = x; else delete db.cuerpo.pesos[d]; };
    dejar(v); if (!guardar()) return dejar(antes);
    diaPeso = ''; pintar(); aviso(msg, () => { dejar(antes); guardar(); pintar(); });
  };
  botonesMasMenos();
  const iF = $('.fecha input');
  iF.onclick = () => { try { iF.showPicker(); } catch { /* el navegador lo abre solo */ } };
  iF.onchange = () => { if (iF.value && iF.value <= hoy()) ir(iF.value); };
  $('#ok').onclick = () => {
    const v = Math.round(val('kg') * 10) / 10;
    if (!(v >= 20 && v <= 400)) { aviso('Revisa el peso: tiene que estar entre 20 y 400 kg'); return $('#kg').focus(); }
    poner(f, v, `Peso guardado: ${kg(v)} kg`);
  };
  const alt = $('#alt');
  alt.onkeydown = ev => { if (ev.key === 'Enter') alt.blur(); };
  alt.onchange = () => {
    let v = alt.value.trim() ? val('alt') : 0;
    if (v > 1 && v < 2.5) v *= 100;   // por si lo ponen en metros: 1,75
    v = Math.round(v);
    if (v && !(v >= 100 && v <= 250)) { aviso('Revisa la altura: ponla en centímetros, por ejemplo 175'); alt.value = db.cuerpo.alt || ''; return; }
    db.cuerpo.alt = v || 0; alt.value = v || ''; if (guardar()) aviso(v ? `Altura guardada: ${v} cm` : 'Altura borrada');
  };
  app.querySelectorAll('.dia').forEach(b => b.onclick = () => ir(b.dataset.f));
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { if (confirm(`¿Borrar el peso de ${corta(b.dataset.b).toLowerCase()}?`)) poner(b.dataset.b, 0, 'Peso borrado'); });
  if (ps.length > 1) linea(ps.slice(-30), ' kg', 'Peso corporal');
}

/* ---------- Calendario ---------- */
// Lo que ponen los objetivos en cada día: { fecha: [{ o, tipo, s }] }, tipo: sesion, meta, inicial o logro
function agenda() {
  const ev = {}, pon = (f, x) => { if (f) (ev[f] ||= []).push(x); };
  for (const o of db.objetivos) {
    const P = plan(o, historial(o.id), hoy());
    if (P.logro) pon(P.logro.f, { o, tipo: 'logro' });
    else {
      P.previstas.forEach(s => pon(s.f, { o, tipo: s.f === P.est ? 'meta' : 'sesion', s }));
      if (P.inicial !== P.est) pon(P.inicial, { o, tipo: 'inicial' });
    }
  }
  return ev;
}
const larga = f => fmt(f, { day: 'numeric', month: 'long', year: 'numeric' });
function pantallaCalendario(q) {
  app.removeAttribute('data-w'); diaDesde = null;
  const C = calendarioPlan(), prev = {};
  for (const s of C?.ses || []) if (s.f >= hoy() && !db.dias[s.f]) prev[s.f] = s;
  const act = hoy().slice(0, 7), ev = agenda(), h0 = fecha(hoy());
  const tope = [iso(new Date(h0.getFullYear() + 1, h0.getMonth(), 1)), ...Object.keys(ev), ...Object.keys(prev)].sort().pop().slice(0, 7);
  const m = /^\d{4}-(0[1-9]|1[0-2])$/.test(q.get('m') || '') && q.get('m') <= tope ? q.get('m') : act;
  const uno = `${m}-01`, d1 = fecha(uno), n = new Date(d1.getFullYear(), d1.getMonth() + 1, 0).getDate();
  const otro = k => iso(new Date(d1.getFullYear(), d1.getMonth() + k, 1)).slice(0, 7);
  const suyos = Object.keys(db.dias).filter(f => f.startsWith(m));
  const evs = Object.keys(ev).filter(f => f.startsWith(m)), hay = (...t) => evs.some(f => ev[f].some(x => t.includes(x.tipo)));
  const previstos = Object.keys(prev).filter(f => f.startsWith(m)), sesiones = new Set([...previstos, ...evs.filter(f => ev[f].some(x => x.s))]).size, NOMBRE = { sesion: 'sesión prevista', meta: 'fecha estimada', inicial: 'fecha inicial', logro: 'objetivo conseguido' };
  const cuenta = w => suyos.filter(f => db.dias[f].w === w).length;
  app.innerHTML = `${btnInfo}<h1>Calendario</h1>
  <div class="mes"><a class="back" href="#/calendario?m=${otro(-1)}" aria-label="Mes anterior">${ico('atras')}</a>
    <h2>${fmt(uno, { month: 'long', year: 'numeric' })}</h2>
    ${m < tope ? `<a class="back" href="#/calendario?m=${otro(1)}" aria-label="Mes siguiente">${ico('ir')}</a>` : '<span class="back"></span>'}</div>
  <p class="cuantos">${m > act ? `<b class="num">${sesiones}</b> ${sesiones === 1 ? 'sesión prevista' : 'sesiones previstas'} en ${fmt(uno, { month: 'long' })}`
    : `<b class="num">${suyos.length}</b> ${suyos.length === 1 ? 'día entrenado' : 'días entrenados'} en ${fmt(uno, { month: 'long' })}`}</p>
  <div class="cal"><div class="sem" aria-hidden="true">${[...'LMXJVSD'].map(x => `<span>${x}</span>`).join('')}</div>
  <div class="dd">${Array.from({ length: n }, (_, i) => {
    const f = `${m}-${String(i + 1).padStart(2, '0')}`, dia = db.dias[f], pv = prev[f], xs = ev[f] || [], tipos = xs.map(x => x.tipo);
    const est = i ? '' : ` style="grid-column:${diaSem(f)}"`, meta = tipos.includes('meta');
    const c = ` class="${f === hoy() ? 'hoy ' : ''}${meta ? 'es-meta ' : ''}"`;
    const marca = tipos.includes('logro') ? ico('copa') : meta ? ico('diana') : tipos.includes('inicial') ? ico('diana').replace('<svg', '<svg class="gris"')
      : tipos.includes('sesion') && !C?.de(f) ? `<i data-w="${wDe(xs.find(x => x.s).o.id)}"></i>` : '';
    if (!dia && !xs.length && !pv) return `<span${c}${est}>${i + 1}</span>`;
    const que = [dia && nEntreno(dia.w), pv && `${nEntreno(pv.w)} previsto`, ...xs.map(x => `${NOMBRE[x.tipo]} de ${ejercicio(x.o.id).name}`)].filter(Boolean).join(', ');
    return `<a href="#/dia/${f}"${dia || pv ? ` data-w="${(dia || pv).w}"` : ''}${c.replace('class="', `class="${dia ? 'lleno ' : pv ? 'previsto ' : ''}`)}${est} aria-label="${fmt(f, { day: 'numeric', month: 'long' })}: ${esc(que)}">${i + 1}${marca}</a>`;
  }).join('')}</div></div>
  <ul class="leyenda">${m > act ? '' : entrenosVisibles().map(([id, w]) => `<li data-w="${id}"><i></i>${w.name}<b class="num">${cuenta(id)}</b></li>`).join('') + `<li><i></i>Otro<b class="num">${cuenta('')}</b></li>`}
    ${previstos.length ? '<li><i class="hueco"></i>Previsto</li>' : ''}${evs.some(f => !C?.de(f) && ev[f].some(x => x.tipo === 'sesion')) ? '<li><i class="punto"></i>Sesión de tu objetivo</li>' : ''}${hay('meta') ? `<li>${ico('diana')}Fecha estimada</li>` : ''}${hay('inicial') ? `<li>${ico('diana').replace('<svg', '<svg class="gris"')}Fecha inicial</li>` : ''}${hay('logro') ? `<li>${ico('copa')}Conseguido</li>` : ''}</ul>
  ${m > act && !evs.length && !previstos.length ? '<p class="muted">No hay nada previsto este mes. Aquí salen los días de tu plan y las fechas de tus objetivos.</p>' : m <= act && !suyos.length && !evs.length && !previstos.length ? '<p class="muted">No hay entrenos apuntados este mes.</p>' : '<p class="muted">Toca un día marcado para ver el detalle.</p>'}
  ${m !== act ? '<a class="sec full" href="#/calendario">Volver a este mes</a>' : ''}
  ${db.objetivos.length ? `<h2>Tus metas</h2><div class="list">${db.objetivos.map(o => { const P = plan(o, historial(o.id), hoy()); return `<a class="linea" href="${P.est ? `#/calendario?m=${P.est.slice(0, 7)}` : `#/objetivo/${o.id}`}"><span><strong>${esc(ejercicio(o.id).name)}, ${tituloMeta(o)}</strong><span class="muted">${P.logro ? 'Conseguido el' : 'Estimado para el'} ${P.est ? larga(P.est) : '…'}</span></span>${ico('ir')}</a>`; }).join('')}</div>` : ''}`;
}
function pantallaDia(f, q) {
  if (['planificar', 'inicio'].includes(q.get('v'))) diaDesde = { f, v: q.get('v') }; else if (diaDesde?.f !== f) diaDesde = null;
  const dia = db.dias[f], volver = diaDesde ? { planificar: '#/planificar', inicio: '#/' }[diaDesde.v] : `#/calendario?m=${(f || '').slice(0, 7)}`;
  const C = calendarioPlan(), s = f >= hoy() && C?.de(f), faltan = s ? ejerciciosDe(s, C).filter(x => !dia?.ex[x.id]) : [];
  const xs = (/^\d{4}-\d\d-\d\d$/.test(f || '') ? agenda()[f] || [] : []).filter(x => !(s && x.tipo === 'sesion'));
  const metas = xs.map(({ o, tipo, s }) => { const n = `${esc(ejercicio(o.id).name)}, ${tituloMeta(o)}`;
    return `<a class="linea" data-w="${wDe(o.id)}" href="#/objetivo/${o.id}"><span>${tipo === 'sesion' ? `<strong>${esc(ejercicio(o.id).name)}</strong><b class="num">${receta(s)}</b><span class="muted">Sesión prevista para tu objetivo de ${tituloMeta(o)}</span>`
      : `<strong>${n}</strong><span class="muted">${{ meta: 'Este día podrías conseguirlo, si completas las sesiones.', inicial: 'Fecha que se calculó al crear el objetivo.', logro: '¡Objetivo conseguido este día!' }[tipo]}</span>`}</span>${ico('ir')}</a>`; }).join('');
  if (!dia && s) {
    app.dataset.w = s.w;
    app.innerHTML = cabecera(nEntreno(s.w), volver, true)
      + `<p class="sub">${fmt(f, { weekday: 'long', day: 'numeric', month: 'long' })}${s.suave ? ', semana suave' : ''}</p>${metas ? `<div class="list" style="margin-bottom:12px">${metas}</div>` : ''}${listaPlan(s, C, faltan)}
      <label class="sec full mover">Pasar a otro día<input type="date" id="mover" value="${f}" min="${hoy()}" max="${C.fin}"></label>
      <p class="muted" style="margin-top:12px">${f === hoy() ? 'Toca un ejercicio para apuntar tus series. ' : entre(hoy(), f) > 7 ? 'Los pesos te saldrán cuando se acerque el día. ' : ''}Los pesos salen de lo último que apuntaste en cada ejercicio.</p>`;
    activarPlan(s, C);
    $('#mover').onclick = ev => { try { ev.target.showPicker(); } catch { /* el navegador lo abre solo */ } };
    return;
  }
  if (!dia) {
    app.removeAttribute('data-w');
    app.innerHTML = cabecera(xs.length ? xs.some(x => x.tipo === 'meta') ? 'Día de la meta' : 'Previsto' : 'Entreno', volver)
      + (xs.length ? `<p class="sub">${fmt(f, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p><div class="list">${metas}</div>${xs.some(x => x.s) && f > hoy() ? '<p class="muted" style="margin-top:12px">Los pesos son una previsión: se ajustan con lo que vayas apuntando.</p>' : ''}` : '<p>No hay nada apuntado ese día.</p>');
    return;
  }
  if (dia.w) app.dataset.w = dia.w; else app.removeAttribute('data-w');
  const ex = Object.entries(dia.ex), de = c => ex.filter(([id]) => esCardio(ejercicio(id)) === c).flatMap(([, s]) => s), sets = de(false), min = suma(de(true)), repes = suma(ex.filter(([id]) => !esCardio(ejercicio(id)) && !enSegundos(ejercicio(id))).flatMap(([, s]) => s));
  const t = duracion(dia), E = esfuerzo(f);
  const cifra = (n, s, p) => n ? `<span><b class="num">${n}</b> ${n === 1 ? s : p}</span>` : '';
  app.innerHTML = cabecera(nEntreno(dia.w), volver, !!dia.w)
  + `<p class="sub">${fmt(f, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
  <p class="cifras">${cifra(ex.length, 'ejercicio', 'ejercicios')}${cifra(sets.length, 'serie', 'series')}${cifra(repes, 'rep', 'repes')}${cifra(min, 'min de cardio', 'min de cardio')}</p>
  ${t || E ? `<section class="panel dia-nota"><div>${t ? `<span><small>Tiempo</small><b class="num">${horas(t)}</b></span>` : ''}${E ? `<span><small>Esfuerzo${f === hoy() ? ', de momento' : ''}</small><b class="num">${E.nota}</b></span>` : ''}</div>
  ${E ? `<p>${E.nota >= 103 ? 'Más de lo que sueles hacer.' : E.nota > 97 ? 'Como sueles hacer.' : 'Menos de lo que sueles hacer.'} <span class="muted">100 es lo normal en ti.</span></p>
  <details><summary>Ver por ejercicio${ico('ir')}</summary><ul>${E.partes.map(x => `<li><span>${esc(x.e.name)}</span><b class="num">${signo(Math.round(100 * x.p) - 100)}</b></li>`).join('')}${E.nuevos.map(e => `<li><span>${esc(e.name)}</span><span class="muted">Primera vez</span></li>`).join('')}</ul><p class="muted">Cada ejercicio se compara con la media de sus últimos días (hasta 4): mitad por tu mejor serie, mitad por el total de kilos y repes. En cardio, por los minutos.</p></details>` : ''}</section>` : ''}
  ${metas ? `<div class="list" style="margin-bottom:12px">${metas}</div>` : ''}
  ${faltan.length ? `<h2>Te falta por hacer</h2>${listaPlan(s, C, faltan)}<h2>Hecho</h2>` : ''}
  <div class="list">${ex.map(([id, s]) => { const e = ejercicio(id); return `<a class="row" href="#/e/${id}?w=${dia.w}&d=${f}&v=dia/${f}">${figura(e)}<span class="t"><strong>${esc(e.name)}</strong><span class="musculo">${esc(e.m)}</span>${esCardio(e) ? `<span class="sets"><i>${enBreve(e, s)}</i></span>` : `<span class="sets">${s.map(x => `<i>${x.kg ? `${kg(x.kg)} × ${x.r}` : x.r}</i>`).join('')}</span><span class="last">${maxKg(s) ? 'máx. ' : ''}${enBreve(e, s)}</span>`}</span>${ico('ir')}</a>`; }).join('')}</div>`;
  if (faltan.length) activarPlan(s, C);
}

/* ---------- Objetivos ---------- */
const receta = s => s.intento ? `${kg(s.kg)} kg × ${s.r}` : `${nSeries(s.n)} de ${s.r} con ${kg(s.kg)} kg`;
const calentar = s => [[.5, 8], [.7, 4], [.85, 2]].map(([p, r]) => `${kg(redondo(s.kg * p))} × ${r}`).join(', ') + '.';
const wDe = id => Object.keys(ENTRENOS).find(w => ENTRENOS[w].sugeridos.includes(id)) || 'todos';
const tituloMeta = o => `${kg(o.kg)} kg${o.r > 1 ? ` × ${o.r}` : ''}`;
const barra = P => `<div class="barra" role="img" aria-label="${Math.round((P.logro ? 1 : P.avance) * 100)} % del camino"><i style="width:${(P.logro ? 1 : P.avance) * 100}%"></i></div>`;
const cuando = s => s.f === hoy() ? 'Hoy' : s.f < hoy() ? 'Pendiente' : fmt(s.f, { weekday: 'long' });
// Compara la fecha de ahora con la que se calculó al empezar
function ritmo(P) {
  const d = P.inicial && P.est ? entre(P.est, P.inicial) : 0, n = Math.abs(d), t = n < 7 ? pl(n, 'día', 'días') : pl(Math.round(n / 7), 'semana', 'semanas');
  if (P.logro) return `<b>¡Conseguido!</b> ${d > 0 ? `Lo has hecho ${t} antes de lo previsto. ` : ''}Ponte uno nuevo cuando quieras.`;
  if (!P.est) return 'Todavía queda muy lejos para calcular una fecha.';
  const q = entre(hoy(), P.est), faltan = q ? `${q === 1 ? 'Falta' : 'Faltan'} <b>${pl(q, 'día', 'días')}</b>. ` : '<b>Hoy es el día.</b> ';
  return faltan + (d > 0 ? `¡Vas ${t} por delante!` : d < 0 ? `Se ha movido ${t}. Cada sesión fuerte que completes evita que se aleje más.` : 'Vas justo en fecha: sigue así.');
}
function tarjetaObjetivo(o) {
  const P = plan(o, historial(o.id), hoy()), w = wDe(o.id);
  return `<a class="meta" data-w="${w}" href="#/objetivo/${o.id}"><span class="cab"><strong>${esc(ejercicio(o.id).name)}</strong><b class="num">${tituloMeta(o)}</b></span>${barra(P)}<span class="muted">${P.logro ? `Conseguido, ${corta(P.logro.f).toLowerCase()}` : `${P.est ? `Meta: ${larga(P.est)}<br>` : ''}Próxima, ${P.sig.otra ? 'el ' + corta(P.sig.f) : cuando(P.sig).toLowerCase()}: ${receta(P.sig)}`}</span></a>`;
}
function pantallaObjetivo(id) {
  const o = db.objetivos.find(x => x.id === id), e = ejercicio(id), w = wDe(id);
  if (!o) { app.innerHTML = cabecera('Objetivo', '#/planificar') + '<p>Ese objetivo ya no está.</p>'; return; }
  if (ENTRENOS[w]) app.dataset.w = w; else app.removeAttribute('data-w');
  const P = plan(o, historial(id), hoy()), F = FASES[P.fase], lejos = !P.logro && P.semanas > 30;
  app.innerHTML = cabecera(e.name, '#/planificar')
  + `<section class="panel"><div class="de"><span><small>Máximo estimado</small><b class="num">${kg(Math.round(P.real))} kg</b></span><span><small>Objetivo</small><b class="num">${tituloMeta(o)}</b></span></div>${barra(P)}
  ${P.est ? `<div class="fechas"><span><small>Fecha inicial</small><b>${P.inicial ? larga(P.inicial) : '–'}</b></span><span><small>${P.logro ? 'Conseguido' : 'Fecha estimada ahora'}</small><b>${larga(P.est)}</b></span></div>` : ''}
  <p>${ritmo(P)}${lejos ? ` Está lejos: te irá mejor con un paso intermedio, por ejemplo <b>${kg(redondo(P.max * 1.15 / (rm(o) / o.kg)))} kg</b>.` : ''}</p>
  ${P.est ? `<a class="enlace-izq" href="#/calendario?m=${P.est.slice(0, 7)}">Ver en el calendario</a>` : ''}</section>
  ${P.logro ? '' : `<h2>${P.baja ? 'Semana de descarga' : F[0]}</h2><p class="muted">${P.baja ? 'Menos peso y menos series para recuperar y seguir subiendo.' : F[1]}</p>
  <div class="list" style="margin-top:10px">${P.ses.map((s, i) => `<div class="ses${s.hecha ? ' hecha' : ''}"><span class="cab"><span>${!s.hecha ? cuando(s) : s.hecha.f === hoy() && s.hecha.sets.length < s.n ? 'Hoy, en marcha' : `Hecha, ${corta(s.hecha.f).toLowerCase()}`}</span><small>${s.intento ? 'Intento' : ['Fuerte', 'Ligera', 'Media'][i]}</small></span>
    <b class="num">${s.hecha ? s.hecha.sets.map(serie).join(', ') : receta(s)}</b>${s.hecha ? '' : `<span class="muted">Calienta antes: ${calentar(s)}</span>`}</div>`).join('')}</div>
  ${P.sig.otra ? `<p class="muted" style="margin-top:10px">Esta semana ya has cumplido. La próxima, ${corta(P.sig.f)}.</p>` : `<a class="main como" href="#/e/${id}?w=${db.dias[hoy()]?.w || 'todos'}&v=objetivo/${id}">Apuntar series</a>`}
  <h2>Cómo funciona</h2><p class="muted">La fecha estimada supone que completas todas las sesiones: se acerca si levantas más de lo previsto y se aleja si te saltas semanas o no llegas. Haz las sesiones en orden, aunque cambies de día. Si completas la fuerte, la semana siguiente sube un poco; si no, se repite. Descansa 2 o 3 minutos entre series fuertes. Es orientativo: si pierdes la técnica o algo te duele, baja el peso o para.</p>`}
  <div class="dos" style="margin-top:24px"><a class="sec como" href="#/meta?id=${id}">Cambiar</a><button class="sec" id="quitar">Quitar objetivo</button></div>`;
  $('#quitar').onclick = () => {
    if (!confirm(`¿Quitar el objetivo de ${e.name}? Tus registros no se borran.`)) return;
    db.objetivos = db.objetivos.filter(x => x.id !== id); if (guardar()) location.replace('#/planificar');
  };
}
function pantallaMeta(q) {
  app.removeAttribute('data-w');
  const viejo = db.objetivos.find(o => o.id === q.get('id'));
  // Los que dependen del peso corporal y el cardio, de momento, no tienen plan
  const lista = todos().filter(e => !e.corporal && !esCardio(e) && (viejo ? e.id === viejo.id : !db.objetivos.some(o => o.id === e.id)));
  const actual = id => {
    const h = historial(id), rec = h.filter(x => x.f >= sumaDias(hoy(), -42)), b = mejor((rec.length ? rec : h.slice(0, 1)).flatMap(x => x.sets));
    return b?.kg ? { kg: b.kg, r: Math.min(b.r, 12) } : null;
  };
  const diasDe = id => { if (db.plan) return diasParaObjetivo(id, 2); const d = ENTRENOS[wDe(id)]?.dia || 1; return d + 3 <= 5 ? [d, d + 3] : [d - 2, d]; };
  const id0 = viejo?.id || lista[0].id;
  app.innerHTML = cabecera(viejo ? 'Cambiar objetivo' : 'Nuevo objetivo', viejo ? `#/objetivo/${viejo.id}` : '#/planificar')
  + `<form class="panel" novalidate><label>Ejercicio<select id="ej"${viejo ? ' disabled' : ''}>${GRUPOS.map(g => { const l = lista.filter(e => grupo(e) === g); return l.length ? `<optgroup label="${g}">${l.map(e => `<option value="${e.id}"${e.id === id0 ? ' selected' : ''}>${esc(e.name)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></label>
  <fieldset><legend>Quiero llegar a</legend><div class="par"><label>Kilos<input id="ok-kg" inputmode="decimal" autocomplete="off" maxlength="6" value="${viejo ? kg(viejo.kg) : ''}"></label><label>Repes<input id="ok-r" inputmode="numeric" autocomplete="off" maxlength="2" value="${viejo?.r || 1}"></label></div></fieldset>
  <fieldset><legend>Lo máximo que hago ahora</legend><div class="par"><label>Kilos<input id="b-kg" inputmode="decimal" autocomplete="off" maxlength="6"></label><label>Repes<input id="b-r" inputmode="numeric" autocomplete="off" maxlength="2"></label></div><p class="muted" id="de"></p></fieldset>
  <fieldset><legend>Días a la semana, de 1 a 3</legend><div class="chips">${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d, i) => `<label><input type="checkbox" value="${i + 1}" aria-label="${d}"><span aria-hidden="true">${'LMXJVSD'[i]}</span></label>`).join('')}</div><p class="muted">Mejor si dejas al menos un día entre medias.</p></fieldset>
  <p id="err" role="alert"></p><button class="main">Crear plan</button></form>`;
  const cargar = () => {
    const id = $('#ej').value, a = actual(id) || (viejo && viejo.base), dias = viejo?.dias || diasDe(id);
    $('#b-kg').value = a ? kg(a.kg) : ''; $('#b-r').value = a ? a.r : '';
    $('#de').textContent = actual(id) ? 'Sacado de tus registros. Cámbialo si no es correcto.' : 'Pon una serie que puedas hacer bien, por ejemplo 60 kg y 8 repes.';
    app.querySelectorAll('.chips input').forEach(c => { c.checked = dias.includes(+c.value); });
  };
  cargar(); $('#ej').onchange = cargar;
  $('form').onsubmit = ev => {
    ev.preventDefault();
    const v = i => Number($('#' + i).value.trim().replace(',', '.') || NaN), id = $('#ej').value;
    const dias = [...app.querySelectorAll('.chips input:checked')].map(c => +c.value);
    const o = { id, kg: v('ok-kg'), r: v('ok-r'), dias, ini: hoy(), base: { kg: v('b-kg'), r: v('b-r') } };
    const mal = (t, i) => { $('#err').textContent = t; if (i) $('#' + i).focus(); };
    if (!(o.kg > 0 && o.kg < 1000)) return mal('Pon los kilos a los que quieres llegar.', 'ok-kg');
    if (!(Number.isInteger(o.r) && o.r >= 1 && o.r <= 12)) return mal('Las repes del objetivo tienen que ir de 1 a 12.', 'ok-r');
    if (!(o.base.kg > 0 && o.base.kg < 1000)) return mal('Pon los kilos que levantas ahora.', 'b-kg');
    if (!(Number.isInteger(o.base.r) && o.base.r >= 1 && o.base.r <= 12)) return mal('Las repes que haces ahora tienen que ir de 1 a 12.', 'b-r');
    if (rm(o) <= rm(o.base)) return mal(`Con lo que haces ahora ya llegas a eso: tu máximo estimado es ${kg(Math.round(rm(o.base)))} kg. Pon un objetivo mayor.`, 'ok-kg');
    if (!dias.length || dias.length > 3) return mal('Elige entre 1 y 3 días.');
    db.objetivos = [...db.objetivos.filter(x => x.id !== id), o].sort((a, b) => a.id < b.id ? -1 : 1);
    if (guardar()) location.replace(`#/objetivo/${id}`);
  };
}

/* ---------- Ejercicio nuevo ---------- */
function pantallaNuevo(q) {
  const w = q.get('w') || 'todos', viejo = db.propios.find(p => p.id === q.get('id'));
  if (ENTRENOS[w]) app.dataset.w = w; else app.removeAttribute('data-w');
  const atras = viejo ? `#/e/${viejo.id}?w=${w}` : `#/w/${w}`;
  app.innerHTML = cabecera(viejo ? 'Cambiar ejercicio' : 'Ejercicio nuevo', atras)
  + `<form class="panel"><label>Nombre<input id="n" required maxlength="50" autocomplete="off" value="${viejo ? esc(viejo.name) : ''}"></label>
  <label>Músculo o tipo<select id="m">${GRUPOS.filter(g => !viejo || !historial(viejo.id).length || (g === 'Cardio') === esCardio(viejo)).map(g => `<option${viejo?.m === g ? ' selected' : ''}>${g}</option>`).join('')}</select></label>
  <button class="main">${viejo ? 'Guardar cambio' : 'Añadir ejercicio'}</button>
  ${viejo && !historial(viejo.id).length ? '<button type="button" class="sec full" id="bor">Borrar ejercicio</button>' : ''}</form>`;
  $('form').onsubmit = ev => {
    ev.preventDefault();
    const name = $('#n').value.trim(), m = $('#m').value;
    if (!name) return $('#n').focus();
    let id = viejo?.id;
    const actual = db.propios.find(p => p.id === id);
    if (actual) Object.assign(actual, { name, m }); else if (viejo) db.propios.push({ id, name, m }); else { id = 'propio-' + Date.now(); db.propios.push({ id, name, m }); }
    if (guardar()) location.replace(`#/e/${id}?w=${w}`);
  };
  if ($('#bor')) $('#bor').onclick = () => { db.propios = db.propios.filter(p => p.id !== viejo.id); db.objetivos = db.objetivos.filter(o => o.id !== viejo.id); guardar(); location.replace(`#/w/${w}`); };
}

/* ---------- Cuenta ---------- */
function pantallaCuenta() {
  app.removeAttribute('data-w');
  const n = Object.keys(db.dias).length;
  app.innerHTML = cabecera('Tu cuenta', '#/')
  + `<form class="panel"><label>Mail<input id="mail" type="email" required autocomplete="username" autocapitalize="none" value="${esc(nube.cuenta?.mail || '')}"></label>
  <label>Contraseña<input id="pass" type="password" required minlength="6" autocomplete="current-password"></label>
  <p id="err" role="alert"></p>
  <button class="main">Entrar</button>
  <button type="button" class="sec full" id="crear">Crear cuenta</button>
  <button type="button" class="enlace" id="olvido">He olvidado la contraseña</button></form>
  <p class="muted" style="margin-top:14px">${n && !nube.cuenta ? `Lo que ya has apuntado aquí (${pl(n, 'día', 'días')}) se añadirá a tu cuenta. ` : ''}Solo tienes que entrar una vez en cada dispositivo.</p>`;
  const form = $('form'), err = $('#err');
  const hacer = async fn => {
    const bs = form.querySelectorAll('button');
    bs.forEach(b => b.disabled = true); err.textContent = '';
    try { await fn($('#mail').value.trim(), $('#pass').value); }
    catch (e) { err.textContent = mensaje(e); }
    bs.forEach(b => b.disabled = false);
  };
  const entrar = accion => hacer(async (m, p) => { if (await nube.entrar(accion, m, p)) location.replace('#/'); });
  form.onsubmit = ev => { ev.preventDefault(); entrar('signInWithPassword'); };
  $('#crear').onclick = () => { if (form.reportValidity()) entrar('signUp'); };
  $('#olvido').onclick = () => { if ($('#mail').reportValidity()) hacer(async m => { await nube.recuperar(m); err.textContent = `Si hay una cuenta con ${m}, te llegará un mail para cambiar la contraseña. Mira también en spam.`; }); };
}
const ESTADOS = {
  '': '', subiendo: 'Sincronizando…', ok: 'Todo guardado en tu cuenta.', offline: 'Sin conexión. Se subirá solo cuando vuelva.',
  error: 'No se ha podido sincronizar. Tus datos siguen guardados aquí y se volverá a intentar.',
};
function pintarEstado() { const e = $('#estado'); if (e) e.textContent = nube.cuenta?.caducada ? 'Sesión caducada.' : ESTADOS[nube.estado]; }
nube.alCambiar = () => { pintarEstado(); if (nube.cuenta?.caducada && !ruta().a && !$('.aviso [href="#/cuenta"]')) pintar(); };
// Han llegado datos: se repinta sin perder lo que estés escribiendo
nube.alRecibir = () => {
  const r = ruta(), y = scrollY;
  if ((r.a === 'planificar' && r.b) || ['nuevo', 'cuenta', 'meta', 'cuerpo'].includes(r.a)) return;
  const foco = document.activeElement?.id, v = r.a === 'e' ? ['kg', 'r'].map(i => $('#' + i)?.value) : null;
  const b = $('#busca')?.value;
  edit = null; pintar();
  if (b && $('#busca')) { $('#busca').value = b; $('#busca').oninput(); }
  if (foco === 'busca') $('#busca')?.focus();
  if (v) ['kg', 'r'].forEach((i, n) => { if (v[n] !== undefined && $('#' + i)) $('#' + i).value = v[n]; });
  if (foco === 'kg' || foco === 'r') $('#' + foco)?.focus();
  scrollTo(0, y);
};
// La misma web abierta en otra pestaña
addEventListener('storage', e => {
  if (e.key === CLAVE) { db = leer(); guardado = entradas(db); nube.alRecibir(); }
  if (e.key === CLAVE_CUENTA) location.reload();
});

pintar();
nube.sincronizar();
invitar();

/* ---------- Versiones nuevas ----------
   Se buscan al abrir y al volver a la app. La nueva se pone sola, sin interrumpir lo que estés apuntando:
   si estás escribiendo, espera a que cambies de pantalla. */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const sw = navigator.serviceWorker, habia = !!sw.controller;
  let nueva = false;
  const poner = () => {
    if (nueva && (document.hidden || !(['e', 'nuevo', 'cuenta', 'meta', 'cuerpo'].includes(ruta().a) || (ruta().a === 'planificar' && ruta().b) || $('#busca')?.value || $('dialog[open]')))) { nueva = false; location.reload(); }
  };
  sw.addEventListener('controllerchange', () => { if (habia) { nueva = true; poner(); } });
  addEventListener('hashchange', poner);
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => {
    if (!document.hidden) reg.update().catch(() => { /* sin conexión */ }); else poner();
  }));
}
