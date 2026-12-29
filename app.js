'use strict';
const CLAVE = 'seguimiento-gym';
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');

/* ---------- Datos ----------
   db.dias['2026-12-29'] = { w: 'pull', ex: { dominadas: [{ kg: 0, r: 10 }, …] } } */
let db = leer();
let guardado = entradas(db);   // lo último guardado, para saber qué ha cambiado
function vacia() { return { v: 1, dias: {}, propios: [], t: {} }; }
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
      const ok = sets.filter(s => s && s.kg >= 0 && s.r > 0).map(s => ({ kg: +s.kg, r: +s.r }));
      if (ok.length) ex[id] = ok;
    }
    if (Object.keys(ex).length) out.dias[f] = { w: ENTRENOS[dia.w] ? dia.w : '', ex };
  }
  for (const p of Array.isArray(d.propios) ? d.propios : [])
    if (p && /^[\w-]+$/.test(p.id) && p.name) out.propios.push({ id: p.id, name: String(p.name), m: GRUPOS.includes(p.m) ? p.m : GRUPOS[0] });
  return out;
}
// Cada ejercicio de cada día (y cada ejercicio propio) como una entrada suelta: es lo que se sincroniza
function entradas(d) {
  const o = {};
  for (const [f, dia] of Object.entries(d.dias)) for (const [id, s] of Object.entries(dia.ex)) o[`${f}/${id}`] = { w: dia.w, s };
  for (const p of d.propios) o[`p/${p.id}`] = { name: p.name, m: p.m };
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
  const d = { dias: {}, propios: [] }, t = {}, ult = {};
  for (const [k, x] of Object.entries(o)) {
    t[k] = x.t;
    const [f, id] = k.split('/');
    if (f === 'p') { if (x.name) d.propios.push({ id, name: x.name, m: x.m }); continue; }
    if (!x.s) continue;
    const dia = d.dias[f] ||= { w: '', ex: {} };
    dia.ex[id] = x.s;
    if (x.t >= (ult[f] || 0)) { ult[f] = x.t; dia.w = x.w; }
  }
  d.propios.sort((a, b) => a.id < b.id ? -1 : 1);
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
const nSeries = n => pl(n, 'serie', 'series');
const nRepes = n => pl(n, 'rep', 'repes');
const suma = sets => sets.reduce((t, s) => t + s.r, 0);
const maxKg = sets => Math.max(...sets.map(s => s.kg));
const serie = s => s.kg ? `${kg(s.kg)}\u00a0kg\u00a0×\u00a0${s.r}` : nRepes(s.r);
const ICO = {
  atras: '<path d="M15 5l-7 7 7 7"/>', ir: '<path d="M9 5l7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  lapiz: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
};
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;

const todos = () => [...EJERCICIOS, ...db.propios];
const ejercicio = id => todos().find(e => e.id === id) || { id, name: 'Ejercicio borrado', m: '' };
const grupo = e => GRUPOS.find(g => e.m.startsWith(g)) || 'Pierna';
const historial = id => Object.keys(db.dias).filter(f => db.dias[f].ex[id]).sort().reverse().map(f => ({ f, sets: db.dias[f].ex[id] }));
const figura = (e, n = 2) => e.ext
  ? `<span class="fig"><img src="img/${e.id}-${n}.${e.ext}" alt="" ></span>`
  : `<span class="fig"><span class="inicial" aria-hidden="true">${esc(e.name[0].toUpperCase())}</span></span>`;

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
  else pantallaInicio();
  if (arriba) scrollTo(0, 0);
}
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

/* ---------- Inicio ---------- */
function pantallaInicio() {
  app.removeAttribute('data-w');
  const f = hoy(), dsem = new Date().getDay(), dias = Object.keys(db.dias).sort().reverse();
  const cta = nube.activa && nube.cuenta;
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  app.innerHTML = `
  <p class="home-date">${fmt(f, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
  <h1>¿Qué entrenas hoy?</h1>
  ${nube.activa && (!cta || cta.caducada) ? `<div class="aviso">${cta ? 'Tu sesión ha caducado. Lo que apuntes se guarda aquí y se subirá al entrar.' : 'Entra con tu mail para tener tu histórico en cualquier dispositivo.'}<a class="sec full" href="#/cuenta">Entrar</a></div>` : ''}
  <nav class="entrenos">${Object.entries(ENTRENOS).map(([id, w]) => {
    const enCurso = db.dias[f]?.w === id;
    return `<a class="entreno" data-w="${id}" href="#/w/${id}"><b>${w.name}</b><span>${w.sub}</span>${enCurso ? '<em>Seguir</em>' : !db.dias[f] && w.dia === dsem ? '<em>Toca hoy</em>' : ''}</a>`;
  }).join('')}</nav>
  <a class="sec full" href="#/w/todos">Ver todos los ejercicios</a>
  ${instalada ? '' : `<p class="aviso">Pon la web en la pantalla de inicio y ábrela siempre desde ese icono: funciona sin cobertura y tus registros quedan ahí. En iPhone: Compartir, «Añadir a pantalla de inicio». En Android: menú ⋮, «Instalar aplicación».</p>`}
  ${dias.length ? `<h2>Últimos entrenos</h2><div class="list">${dias.slice(0, 20).map(d => {
    const dia = db.dias[d], ex = Object.entries(dia.ex);
    return `<details class="dia" data-w="${dia.w}"><summary><span class="w"></span><span class="t"><strong>${corta(d)}</strong><span class="muted">${ENTRENOS[dia.w]?.name || 'Entreno'}, ${pl(ex.length, 'ejercicio', 'ejercicios')}</span></span>${ico('ir')}</summary>
    <div class="in">${ex.map(([id, s]) => `<a href="#/e/${id}?w=${dia.w}&d=${d}"><span>${esc(ejercicio(id).name)}</span><span>${maxKg(s) ? kg(maxKg(s)) + ' kg, ' : ''}${nRepes(suma(s))}</span></a>`).join('')}</div></details>`;
  }).join('')}</div>` : ''}
  ${cta ? `<h2>Tu cuenta</h2><p>${esc(cta.mail)}</p><p class="muted" id="estado"></p><button class="sec full" id="salir">Cerrar sesión</button>` : ''}
  <h2>Copia de seguridad</h2>
  <p class="muted">${cta ? 'Tus registros están en tu cuenta. Si quieres, guarda también una copia en un archivo.' : 'Los registros se guardan solo en este dispositivo. Guarda una copia de vez en cuando.'}</p>
  <div class="dos"><button class="sec" id="exp"${dias.length ? '' : ' disabled'}>Guardar copia</button><button class="sec" id="imp">Recuperar copia</button></div>
  <input type="file" id="file" accept=".json,application/json" hidden>
  <p class="creditos">Dibujos de <a href="https://github.com/everkinetic/data">Everkinetic</a>, licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>, adaptados. Algunas máquinas son dibujos propios.</p>`;
  pintarEstado();
  if (cta) $('#salir').onclick = async ev => { ev.target.disabled = true; await nube.salir(); pintar(!nube.cuenta); };
  $('#exp').onclick = exportar;
  $('#imp').onclick = () => $('#file').click();
  $('#file').onchange = e => importar(e.target.files[0]);
}
async function exportar() {
  const file = new File([JSON.stringify({ ...db, t: undefined })], `gym-${hoy()}.json`, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function importar(file) {
  if (!file) return;
  let d = null;
  try { d = validar(JSON.parse(await file.text())); } catch { /* no es JSON */ }
  if (!d) return aviso('Ese archivo no es una copia de esta web');
  const n = Object.keys(d.dias).length, tengo = Object.keys(db.dias).length;
  if (tengo && !confirm(`La copia tiene ${pl(n, 'día', 'días')}. Sustituirá los ${pl(tengo, 'día', 'días')} que hay ahora${nube.cuenta ? ', también en tu cuenta' : ''}. ¿Seguir?`)) return;
  const antes = db; d.t = db.t; db = d;
  if (!guardar()) { db = antes; return; }
  pintar(true); aviso(`Copia recuperada: ${pl(n, 'día', 'días')}`);
}

/* ---------- Entreno: elegir ejercicio ---------- */
function fila(e, w) {
  const h = historial(e.id), dia = h[0]?.f === hoy() ? h[0] : null;
  const info = dia ? `<span class="last ok">Hoy: ${nSeries(dia.sets.length)}, ${nRepes(suma(dia.sets))}</span>`
    : h[0] ? `<span class="last">${corta(h[0].f)}: ${maxKg(h[0].sets) ? kg(maxKg(h[0].sets)) + ' kg, ' : ''}${nRepes(suma(h[0].sets))}</span>` : '';
  return `<a class="row" href="#/e/${e.id}?w=${w}">${figura(e)}<span class="t"><strong>${esc(e.name)}</strong><span class="musculo">${esc(e.m)}</span>${info}</span>${ico('ir')}</a>`;
}
function pantallaEntreno(w) {
  const W = ENTRENOS[w];
  if (W) app.dataset.w = w; else { app.removeAttribute('data-w'); w = 'todos'; }
  const deHoy = W ? Object.keys(db.dias[hoy()]?.ex || {}) : [];
  let sug = [];
  if (W) {
    // Lo sugerido, más lo que hayas hecho por tu cuenta en los 3 últimos entrenos de este tipo
    const previos = Object.keys(db.dias).filter(f => f !== hoy() && db.dias[f].w === w).sort().reverse().slice(0, 3);
    sug = [...new Set([...W.sugeridos, ...previos.flatMap(f => Object.keys(db.dias[f].ex))])]
      .filter(id => !deHoy.includes(id) && todos().some(e => e.id === id));
  }
  const resto = todos().filter(e => !deHoy.includes(e.id) && !sug.includes(e.id));
  const lista = ids => `<div class="list">${ids.map(id => fila(ejercicio(id), w)).join('')}</div>`;
  app.innerHTML = cabecera(W ? W.name : 'Todos los ejercicios', '#/', !!W)
    + (deHoy.length ? `<h2>Hechos hoy</h2>${lista(deHoy)}` : '')
    + (sug.length ? `<h2>Sugeridos</h2>${lista(sug)}` : '')
    + (W && resto.length ? '<h2>Otros ejercicios</h2><p class="muted">También puedes hacer cualquiera de estos.</p>' : '')
    + GRUPOS.map(g => { const l = resto.filter(e => grupo(e) === g); return l.length ? `<h2>${g}</h2>${lista(l.map(e => e.id))}` : ''; }).join('')
    + `<a class="sec full" style="margin-top:24px" href="#/nuevo?w=${w}">Añadir un ejercicio nuevo</a>`;
}

/* ---------- Ejercicio: anotar e historial ---------- */
function pantallaEjercicio(id, q) {
  const e = ejercicio(id), w = q.get('w') || '', W = ENTRENOS[w];
  if (W) app.dataset.w = w; else app.removeAttribute('data-w');
  const pedida = q.get('d'), f = /^\d{4}-\d\d-\d\d$/.test(pedida || '') && pedida <= hoy() ? pedida : hoy();
  const h = historial(id), sets = db.dias[f]?.ex[id] || [], antes = h.find(x => x.f < f);
  if (edit !== null && !sets[edit]) edit = null;
  const base = edit !== null ? sets[edit] : sets.at(-1) || antes?.sets[0] || { kg: e.corporal ? 0 : 20, r: 10 };
  const propio = db.propios.includes(e);

  app.innerHTML = cabecera(e.name, q.get('d') ? '#/' : `#/w/${w || 'todos'}`)
  + `<section class="ficha"><div class="figs">${e.ext ? figura(e, 1) + figura(e, 2) : figura(e)}</div>
    <dl><div><dt>Músculo</dt><dd>${esc(e.m)}</dd></div><div><dt>Día</dt><dd><span class="fecha">${corta(f)}<input type="date" aria-label="Cambiar el día" value="${f}" max="${hoy()}"></span></dd></div></dl></section>
  <section class="panel">
    <h2>Serie ${edit !== null ? edit + 1 : sets.length + 1}${edit !== null ? '<small>Corrigiendo</small>' : e.corporal ? '<small>0 kg = solo tu peso</small>' : ''}</h2>
    <div class="ctl"><button data-d="-2.5" data-i="kg" aria-label="Quitar 2,5 kg">${ico('menos')}</button><label><input class="kg" id="kg" inputmode="decimal" autocomplete="off" maxlength="6" aria-label="Peso en kilos" value="${kg(base.kg)}"><span>kg</span></label><button data-d="2.5" data-i="kg" aria-label="Añadir 2,5 kg">${ico('mas')}</button></div>
    <div class="ctl"><button data-d="-1" data-i="r" aria-label="Quitar una repetición">${ico('menos')}</button><label><input id="r" class="kg" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="Repeticiones" value="${base.r}"><span>repes</span></label><button data-d="1" data-i="r" aria-label="Añadir una repetición">${ico('mas')}</button></div>
    <button class="main" id="ok">${edit !== null ? 'Guardar cambio' : `Guardar serie ${sets.length + 1}`}</button>
    ${edit !== null ? '<div class="dos"><button class="sec" id="no">Cancelar</button><button class="sec" id="del">Borrar serie</button></div>' : ''}
    ${sets.length ? `<ol class="series">${sets.map((s, i) => `<li><button data-s="${i}" class="${i === edit ? 'on' : ''}" aria-label="Corregir serie ${i + 1}: ${serie(s)}"><small>Serie ${i + 1}</small><span><b>${kg(s.kg)}</b> <small>kg</small></span><span><b>${s.r}</b> <small>repes</small></span>${ico('lapiz')}</button></li>`).join('')}</ol>
    <p class="total"><span>Total, ${nSeries(sets.length)}</span><span><b class="num">${suma(sets)}</b> repes</span></p>` : ''}
    ${antes ? `<p class="ultima"><b>Última vez, ${corta(antes.f)}:</b> ${antes.sets.map(serie).join(', ')}</p>` : ''}
  </section>
  <h2>Historial</h2>
  ${h.length ? resumen(h) + `<div class="list dias">${h.map(x => `<button class="dia" data-f="${x.f}"><span class="cab"><span>${corta(x.f)}</span><b>${maxKg(x.sets) ? `máx. ${kg(maxKg(x.sets))} kg` : 'Peso corporal'}</b></span>
    <span class="sets">${x.sets.map(s => `<i>${s.kg ? `${kg(s.kg)} × ${s.r}` : s.r}</i>`).join('')}</span><span class="muted">${nSeries(x.sets.length)}, ${suma(x.sets)} repes en total</span></button>`).join('')}</div>`
    : '<p class="muted">Aquí verás cada día que hagas este ejercicio, con tu peso máximo y tus repes.</p>'}
  ${propio ? `<a class="sec full" href="#/nuevo?w=${w}&id=${id}">Cambiar nombre o músculo</a>` : ''}`;

  const irA = d => { const n = `#/e/${id}?w=${w}${d === hoy() ? '' : `&d=${d}`}`; edit = null; if (n === location.hash) pintar(); else { history.replaceState(null, '', n); rutaActual = n; pintar(); } scrollTo(0, 0); };
  const iF = $('.fecha input');
  iF.onclick = () => { try { iF.showPicker(); } catch { /* el navegador lo abre solo */ } };
  iF.onchange = () => { if (iF.value && iF.value <= hoy()) irA(iF.value); };
  app.querySelectorAll('.dia').forEach(b => b.onclick = () => irA(b.dataset.f));

  const val = i => { const t = $('#' + i).value.trim().replace(',', '.'); return t === '' ? NaN : Number(t); };
  app.querySelectorAll('.ctl button').forEach(b => b.onclick = () => {
    const i = b.dataset.i, n = Math.max(i === 'r' ? 1 : 0, (val(i) || 0) + Number(b.dataset.d));
    $('#' + i).value = kg(Math.min(n, 999));
  });
  app.querySelectorAll('.ctl input').forEach(i => {
    i.onfocus = () => setTimeout(() => i.select());
    i.onkeydown = ev => { if (ev.key === 'Enter') i.id === 'kg' ? $('#r').focus() : (i.blur(), $('#ok').click()); };
  });
  const cambiar = (fn, msg) => {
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
  };
  $('#ok').onclick = () => {
    const s = { kg: Math.round(val('kg') * 100) / 100, r: val('r') };
    if (!(s.kg >= 0 && s.kg < 1000)) { aviso('Revisa el peso: tiene que ser un número'); return $('#kg').focus(); }
    if (!(Number.isInteger(s.r) && s.r > 0)) { aviso('Revisa las repes: tiene que ser un número entero'); return $('#r').focus(); }
    const tope = Math.max(-1, ...h.flatMap(x => x.f === f ? [] : x.sets.map(t => t.kg))), deHoy = sets.length ? maxKg(sets) : -1;
    const record = tope >= 0 && s.kg > tope && s.kg > deHoy;
    const n = edit !== null ? edit : sets.length;
    cambiar(() => {
      const dia = db.dias[f] ||= { w: W ? w : '', ex: {} };
      if (W && !q.get('d')) dia.w = w;
      (dia.ex[id] ||= [])[n] = s;
    }, record ? `Nuevo peso máximo: ${kg(s.kg)} kg` : `Serie ${n + 1} guardada: ${serie(s)}`);
    navigator.storage?.persist?.();
  };
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { edit = +b.dataset.s; pintar(); $('.panel').scrollIntoView({ block: 'start' }); });
  if (edit !== null) {
    $('#no').onclick = () => { edit = null; pintar(); };
    $('#del').onclick = () => cambiar(() => {
      const ex = db.dias[f].ex; ex[id].splice(edit, 1);
      if (!ex[id].length) delete ex[id];
      if (!Object.keys(ex).length) delete db.dias[f];
    }, 'Serie borrada');
  }
  grafico(h);
}
function resumen(h) {
  const all = h.flatMap(x => x.sets.map(s => ({ ...s, f: x.f })));
  const pk = all.reduce((a, s) => s.kg > a.kg || (s.kg === a.kg && s.r > a.r) ? s : a);
  const pr = all.reduce((a, s) => s.r > a.r || (s.r === a.r && s.kg > a.kg) ? s : a);
  return `<dl class="resumen"><div><dt>Peso máximo</dt><dd>${pk.kg ? `${kg(pk.kg)} <small>kg</small>` : 'Corporal'}</dd><p>${nRepes(pk.r)}, ${corta(pk.f).toLowerCase()}</p></div>
  <div><dt>Más repes en una serie</dt><dd>${pr.r}</dd><p>${pr.kg ? `con ${kg(pr.kg)} kg` : 'sin peso extra'}</p></div></dl>${h.length > 1 ? '<div class="graf"></div>' : ''}`;
}
// Línea con el peso máximo de cada día (o las repes, si siempre es sin peso)
function grafico(h) {
  const el = $('.graf'); if (!el) return;
  const conPeso = h.some(x => maxKg(x.sets));
  const pts = h.slice(0, 15).reverse().map(x => ({ f: x.f, v: conPeso ? maxKg(x.sets) : Math.max(...x.sets.map(s => s.r)) }));
  const u = conPeso ? ' kg' : ' repes', A = 320, B = 120, vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs);
  const t0 = +fecha(pts[0].f), t1 = +fecha(pts.at(-1).f);
  const X = p => 8 + (A - 16) * (+fecha(p.f) - t0) / (t1 - t0), Y = v => hi === lo ? 55 : 92 - 72 * (v - lo) / (hi - lo);
  el.innerHTML = `<p><span>${conPeso ? 'Peso máximo' : 'Máximo de repes'} por día</span><b></b></p>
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

/* ---------- Ejercicio nuevo ---------- */
function pantallaNuevo(q) {
  const w = q.get('w') || 'todos', viejo = db.propios.find(p => p.id === q.get('id'));
  if (ENTRENOS[w]) app.dataset.w = w; else app.removeAttribute('data-w');
  const atras = viejo ? `#/e/${viejo.id}?w=${w}` : `#/w/${w}`;
  app.innerHTML = cabecera(viejo ? 'Cambiar ejercicio' : 'Ejercicio nuevo', atras)
  + `<form class="panel"><label>Nombre<input id="n" required maxlength="50" autocomplete="off" value="${viejo ? esc(viejo.name) : ''}"></label>
  <label>Músculo<select id="m">${GRUPOS.map(g => `<option${viejo?.m === g ? ' selected' : ''}>${g}</option>`).join('')}</select></label>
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
  if ($('#bor')) $('#bor').onclick = () => { db.propios = db.propios.filter(p => p.id !== viejo.id); guardar(); location.replace(`#/w/${w}`); };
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
  if (r.a === 'nuevo' || r.a === 'cuenta') return;
  const foco = document.activeElement?.id, v = r.a === 'e' ? ['kg', 'r'].map(i => $('#' + i)?.value) : null;
  edit = null; pintar();
  if (v) ['kg', 'r'].forEach((i, n) => { if (v[n] !== undefined) $('#' + i).value = v[n]; });
  if (foco === 'kg' || foco === 'r') $('#' + foco).focus();
  scrollTo(0, y);
};
// La misma web abierta en otra pestaña
addEventListener('storage', e => {
  if (e.key === CLAVE) { db = leer(); guardado = entradas(db); nube.alRecibir(); }
  if (e.key === CLAVE_CUENTA) location.reload();
});

pintar();
nube.sincronizar();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
