'use strict';
/* Plan general de entrenamiento.
   db.plan = { ini, enfasis, estilo, cardio, nivel, dias: [1, 3, 5], min, prio, evitar,
               rutina: { push: [[id, series, de, a], …], … },   // en cardio: [id, 1, minutos, minutos]
               mov: { '2027-01-05': '2027-01-06' } }            // entrenos pasados a otro día
   Los planes antiguos tienen «busca» en vez de enfasis, estilo y cardio, y siguen igual hasta que se hace otro.
   Los pesos no se guardan: salen siempre de lo último que se apuntó en ese mismo ejercicio. Así da igual
   la máquina, y si el peso se apunta por lado o en total. */
const BUSCA = { musculo: 'Ganar músculo', fuerza: 'Ganar fuerza', grasa: 'Perder grasa', forma: 'Estar en forma' };
const ENFASIS = {
  torso: ['Torso', 'Más torso, pero con pierna todas las semanas'],
  pierna: ['Pierna y glúteo', 'Más pierna, pero con torso todas las semanas'],
  igual: ['Todo por igual', 'Torso y pierna, a partes parecidas'],
};
const ESTILOS = {
  normal: ['Normal', 'De 8 a 12 repes. Si dudas, elige este'],
  pesado: ['Pesado', 'Menos repes y más peso'],
  ligero: ['Ligero', 'Más repes y menos peso'],
};
const MINUTOS = { 45: '45 minutos', 60: '1 hora', 90: '1 hora y media' };
const EVITAR = {
  hombro: ['Hombro', ['press-banca', 'press-hombro-maquina', 'press-hombro-pie', 'press-hombro-mancuernas', 'fondos', 'triceps-catana', 'dominadas', 'laterales-mancuernas']],
  rodilla: ['Rodilla', ['sentadilla', 'pendulum-squat', 'hack-squat', 'sentadilla-multipower', 'zancadas', 'sentadilla-bulgara', 'extension-cuadriceps', 'escaladora', 'cinta']],
  espalda: ['Espalda baja', ['peso-muerto-rumano', 'sentadilla', 'remo-ergometro', 'oblicuos-banco', 'rueda-abdominal', 'zancadas']],
};
// Huecos de cada entreno, por orden de importancia. «*»: principal. Se coge el que más hayas hecho.
const HUECOS = {
  push: ['* press-banca press-banca-maquina convergente-plano plano-mancuernas', '* press-hombro-maquina press-hombro-pie press-hombro-mancuernas', 'inclinado-mancuernas inclinado-multipower convergente-inclinado',
    'laterales-mancuernas laterales-polea laterales-maquina', 'triceps-cuerda triceps-barra', 'aperturas-maquina aperturas-polea', 'triceps-catana fondos triceps-barra'],
  pull: ['* jalon-barra dominadas jalon-maquina', '* remo-espalda remo-maquina remo-bajo remo-t', 'frente-amplio', 'biceps-barra biceps-polea',
    'remo-maquina remo-bajo remo-t remo-espalda', 'biceps-mancuerna curl-martillo biceps-polea', 'jalon-maquina dominadas jalon-barra'],
  pierna: ['* sentadilla pendulum-squat hack-squat sentadilla-multipower prensa', '* peso-muerto-rumano curl-femoral-tumbado', 'prensa hack-squat pendulum-squat', 'curl-femoral-sentado curl-femoral-tumbado',
    'extension-cuadriceps', 'gemelo', 'abductor hip-thrust zancadas sentadilla-bulgara patada-gluteo', 'aductor'],
  gluteo: ['* hip-thrust', '* peso-muerto-rumano curl-femoral-tumbado', 'sentadilla-bulgara zancadas prensa curl-femoral-sentado', 'abductor', 'patada-gluteo', 'curl-femoral-sentado curl-femoral-tumbado', 'gemelo'],
  torso: ['* press-banca press-banca-maquina convergente-plano plano-mancuernas', '* jalon-barra dominadas jalon-maquina', '* remo-espalda remo-maquina remo-bajo remo-t', 'press-hombro-maquina press-hombro-pie press-hombro-mancuernas laterales-polea',
    'laterales-mancuernas laterales-polea laterales-maquina', 'biceps-barra biceps-polea', 'triceps-cuerda triceps-barra', 'frente-amplio'],
  mix: ['* prensa pendulum-squat sentadilla hack-squat', '* press-banca press-banca-maquina convergente-plano plano-mancuernas', '* jalon-barra jalon-maquina dominadas', 'press-hombro-maquina laterales-polea laterales-maquina',
    'curl-femoral-tumbado curl-femoral-sentado', 'biceps-polea biceps-barra', 'triceps-cuerda triceps-barra'],
  mixb: ['* peso-muerto-rumano curl-femoral-sentado', '* inclinado-mancuernas inclinado-multipower convergente-inclinado', '* remo-espalda remo-maquina remo-bajo remo-t', 'extension-cuadriceps zancadas sentadilla-bulgara abductor',
    'laterales-mancuernas laterales-maquina laterales-polea', 'biceps-barra biceps-mancuerna curl-martillo biceps-polea', 'triceps-barra triceps-cuerda'],
};
// El abdomen va aparte: corto, al final y en dos tipos de día (o en todos, si es la prioridad)
const ABDOMEN = ['crunch crunch-polea', 'elevacion-piernas plancha rueda-abdominal'];
const MAQUINA = /maquina|remo-bajo|remo-t|convergente|prensa|jalon|polea|cuerda|multipower|extension|curl-femoral|ductor/;
// En los días de cuerpo entero, lo que va primero según el énfasis. El resto sigue el orden de HUECOS.
const ANTES = {
  'mix torso': ['press-hombro-maquina laterales-polea laterales-maquina', 'biceps-polea biceps-barra', 'triceps-cuerda triceps-barra'],
  'mixb torso': ['laterales-mancuernas laterales-maquina laterales-polea', 'biceps-barra biceps-mancuerna curl-martillo biceps-polea', 'triceps-barra triceps-cuerda'],
  'mix pierna': ['hip-thrust', 'curl-femoral-tumbado curl-femoral-sentado', 'abductor patada-gluteo'],
  'mixb pierna': ['hip-thrust', 'extension-cuadriceps zancadas sentadilla-bulgara', 'abductor patada-gluteo'],
};
function huecosDe(k, enfasis) {
  const pri = HUECOS[k].filter(h => h[0] === '*'), antes = ANTES[`${k} ${enfasis}`] || [];
  return [...pri, ...antes, ...HUECOS[k].filter(h => h[0] !== '*' && !antes.includes(h))];
}
// Tipo de día según el énfasis y los días por semana. Con 1 o 2 días, siempre cuerpo entero.
const REPARTO = {
  torso: { 3: 'push pull pierna', 4: 'push pull pierna torso', 5: 'push pull pierna push pull', 6: 'push pull pierna push pull torso' },
  igual: { 3: 'push pull pierna', 4: 'push pierna pull pierna', 5: 'push pierna pull gluteo torso', 6: 'push pull pierna push pull pierna' },
  pierna: { 3: 'pierna torso gluteo', 4: 'pierna torso gluteo mix', 5: 'pierna push gluteo pull pierna', 6: 'pierna push gluteo pierna pull gluteo' },
};
const tipoDe = r => ({ mixb: 'mix', gluteo: 'pierna' })[r] || r;
// Qué entreno toca: semana w, día i de esa semana
function repartir({ dias: { length: n }, enfasis }, w, i) {
  if (n < 3) return ['mix', 'mixb'][n === 1 ? w % 2 : i];
  if (enfasis) return REPARTO[enfasis][n].split(' ')[i];
  return n === 4 ? ['push', 'pull', 'pierna', 'mix'][i] : ['push', 'pull', 'pierna'][(w * n + i) % 3];
}
const claves = p => p.dias.length < 3 ? ['mix', 'mixb'] : p.enfasis ? [...new Set(REPARTO[p.enfasis][p.dias.length].split(' '))]
  : p.dias.length === 4 ? ['push', 'pull', 'pierna', 'mix'] : ['push', 'pull', 'pierna'];

// Hoy, o el lunes si esta semana ya no queda ningún día
const inicioPlan = dias => dias.some(d => d >= diaSem(hoy())) ? hoy() : sumaDias(lunes(hoy()), 7);

// Series y repes de un ejercicio que no es de los principales
const SERIES = { normal: [3, 8, 12], pesado: [3, 8, 10], ligero: [3, 12, 15] };
const seriesAbdomen = e => enSegundos(e) ? [3, 30, 60] : [3, 10, 20];
function crearRutina({ enfasis, estilo, cardio: minCardio, nivel, dias, min, prio, evitar }) {
  const malos = EVITAR[evitar]?.[1] || [], deObjetivo = db.objetivos.map(o => o.id), veces = id => historial(id).length;
  // Los descansos largos y el cardio quitan tiempo de ejercicios
  const cuantos = Math.max(3, { 45: 5, 60: 6, 90: 8 }[min] - (estilo === 'pesado' ? 1 : 0) - minCardio / 10);
  const series = [{ normal: [nivel > 2 ? 4 : 3, 8, 12], pesado: nivel > 1 ? [4, 4, 6] : [3, 6, 8], ligero: SERIES.ligero }[estilo], SERIES[estilo]];
  const cardio = todos().filter(e => esCardio(e) && !malos.includes(e.id)).sort((a, b) => veces(b.id) - veces(a.id) || (a.id === 'bicicleta' ? -1 : b.id === 'bicicleta' ? 1 : 0))[0];
  const ks = claves({ dias, enfasis }), conAbdomen = prio === 'Abdomen' ? ks : [ks[0], ks.at(-1)];
  const elige = (hueco, usados) => hueco.replace('* ', '').split(' ').filter(x => !usados.has(x) && !malos.includes(x) && !deObjetivo.includes(x))
    .map((x, i) => ({ x, i: i + (nivel === 1 && !MAQUINA.test(x) ? 10 : 0), v: veces(x) })).sort((a, b) => b.v - a.v || a.i - b.i)[0]?.x;
  return Object.fromEntries(ks.map(k => {
    const usados = new Set(), l = [];
    for (const hueco of huecosDe(k, enfasis)) {
      const principal = hueco[0] === '*';
      const id = elige(hueco, usados);
      if (!id) continue;
      usados.add(id);
      const e = ejercicio(id);
      l.push({ id, g: grupo(e), s: [...series[principal ? 0 : 1]], principal });
    }
    const dentro = l.slice(0, cuantos), extraP = l.slice(cuantos).find(x => x.g === prio);
    if (extraP && tipoDe(k) !== 'pierna') { const q = dentro.findLastIndex(x => !x.principal && x.g !== prio); if (q >= 0) dentro[q] = extraP; }
    const p = dentro.find(x => x.g === prio); if (p) p.s[0]++;
    // Con 3 días el reparto es el mismo que «por igual», así que el torso se refuerza con una serie más
    if (enfasis === 'torso' && dias.length === 3 && k !== 'pierna') dentro.slice(0, 2).forEach(x => { if (x !== p) x.s[0]++; });
    const r = dentro.map(x => [x.id, ...x.s]);
    const q = conAbdomen.indexOf(k), abd = q >= 0 && elige(ABDOMEN[q % 2], usados);
    if (abd) r.push([abd, min === 45 ? 2 : 3, ...seriesAbdomen(ejercicio(abd)).slice(1)]);
    if (minCardio && cardio) r.push([cardio.id, 1, minCardio, minCardio]);
    return [k, r];
  }));
}
function validarPlan(p) {
  const F = /^\d{4}-\d\d-\d\d$/;
  if (!p || !F.test(p.ini) || !(BUSCA[p.busca] || ENFASIS[p.enfasis] && ESTILOS[p.estilo]) || !MINUTOS[p.min] || !Array.isArray(p.dias)) return null;
  const dias = [...new Set(p.dias)].filter(d => Number.isInteger(d) && d >= 1 && d <= 7).sort(), rutina = {};
  if (!dias.length || dias.length > 6) return null;
  const tipo = ENFASIS[p.enfasis] ? { enfasis: p.enfasis, estilo: ESTILOS[p.estilo] ? p.estilo : 'normal', cardio: [0, 10, 20].includes(p.cardio) ? p.cardio : 0 } : { busca: p.busca };
  for (const k of claves({ dias, ...tipo })) {
    if (!Array.isArray(p.rutina?.[k])) return null;
    rutina[k] = p.rutina[k].filter(x => Array.isArray(x) && /^[\w-]+$/.test(x[0]) && x.slice(1, 4).every(n => Number.isInteger(n) && n > 0 && n < 200)).map(x => x.slice(0, 4));
  }
  return { ini: p.ini, ...tipo, nivel: [1, 2, 3].includes(p.nivel) ? p.nivel : 2, dias, min: +p.min, prio: GRUPOS.includes(p.prio) ? p.prio : '', evitar: EVITAR[p.evitar] ? p.evitar : '',
    rutina, mov: Object.fromEntries(Object.entries(p.mov || {}).filter(([a, b]) => F.test(a) && F.test(b))) };
}

const SEMANAS = 12, TOPE = 26;
// Todos los entrenos del plan, con sus fechas. null si no hay plan.
function calendarioPlan() {
  const pl = db.plan; if (!pl) return null;
  const obj = db.objetivos.map(o => ({ o, P: plan(o, historial(o.id), hoy()) })).filter(x => !x.P.logro), l0 = lunes(pl.ini);
  // Si un objetivo acaba más tarde, el plan llega hasta su fecha
  const lejos = Math.max(0, ...obj.filter(x => x.P.est).map(x => Math.floor(entre(l0, x.P.est) / 7) + 1)), semanas = Math.min(TOPE, Math.max(SEMANAS, lejos));
  const ses = [];
  for (let w = 0; w < semanas; w++) {
    const l = sumaDias(l0, 7 * w), deObj = obj.flatMap(x => x.P.previstas).filter(s => lunes(s.f) === l);
    // La semana suave es la misma que la del objetivo
    const suave = obj.length && l === lunes(hoy()) ? obj.some(x => x.P.baja) : deObj.length ? deObj.some(s => s.baja) : w % 4 === 3;
    pl.dias.forEach((d, i) => {
      const orig = sumaDias(l, d - 1), r = repartir(pl, w, i);
      if (orig >= pl.ini) ses.push({ f: pl.mov[orig] || orig, orig, r, w: tipoDe(r), sem: w + 1, suave });
    });
  }
  ses.sort((a, b) => a.f < b.f ? -1 : 1);
  return { ses, obj, semanas, fin: sumaDias(l0, 7 * semanas - 1), sem: Math.floor(entre(l0, hoy()) / 7) + 1, de: f => ses.find(s => s.f === f) };
}
// Ejercicios de un entreno: los del plan, con los del objetivo primero los días que le tocan
function ejerciciosDe(s, C) {
  let l = db.plan.rutina[s.r].filter(([id]) => todos().some(e => e.id === id)).map(([id, n, de, a]) => ({ id, n, de, a, suave: s.suave }));
  for (const { o, P } of C.obj) {
    const hechoHoy = s.f === hoy() && db.dias[s.f]?.ex[o.id] && o.dias.includes(diaSem(s.f)), q = P.previstas.find(x => x.f === s.f) || (hechoHoy ? P.ses.find(x => x.hecha?.f === s.f) : null);
    l = l.filter(x => x.id !== o.id);
    if (!q) continue;
    // Se quita uno del mismo músculo para no acumular demasiado
    const e = ejercicio(o.id), mismos = l.filter(x => grupo(ejercicio(x.id)) === grupo(e));
    if (mismos.length > 1) { const fuera = mismos.filter(x => ejercicio(x.id).m === e.m).pop() || mismos.pop(); l = l.filter(x => x !== fuera); }
    l.unshift({ id: o.id, obj: o, q });
  }
  return l.map(x => x.obj || x.suave === false || esCardio(ejercicio(x.id)) ? x : { ...x, n: Math.max(2, x.n - 1) });
}
const porLado = id => db.ajustes[id] === 'lado' ? ' por lado' : '';
/* Qué hacer en un ejercicio: { kg, r, txt, nota }. Se parte solo de la última vez que se hizo:
   si llegaste a las repes de arriba en todas las series, sube; si no, repite. */
function sugerir(x) {
  const e = ejercicio(x.id), h = historial(x.id).find(d => d.f < hoy());
  if (x.obj) return { ...x.q, txt: receta(x.q), nota: `Por tu objetivo de ${tituloMeta(x.obj)}` };
  if (esCardio(e)) return { kg: 0, r: x.de, txt: `${x.de} min`, nota: 'A un ritmo en el que puedas hablar' };
  const txt = `${nSeries(x.n)} de ${x.de} a ${x.a}${enSegundos(e) ? ' s' : ''}`, W = h ? maxKg(h.sets) : 0;
  if (!conCarga(e) || !W) return { kg: e.corporal || !conCarga(e) ? 0 : undefined, r: h ? Math.min(h.sets[0].r, x.a) : x.de, txt,
    nota: e.corporal || !conCarga(e) ? (h ? `La última vez: ${h.sets.map(s => s.r).join(', ')}${enSegundos(e) ? ' s. Intenta aguantar algo' : '. Intenta alguna'} más` : enSegundos(e) ? 'Para cuando empieces a perder la postura' : 'Para cuando te sobren 1 o 2 repes') : 'Primera vez: elige un peso con el que te sobren 2 repes' };
  const top = h.sets.filter(s => s.kg === W), paso = W < 20 ? 1 : 2.5, sinHacer = Math.floor(entre(h.f, hoy()) / 7);
  let k = W, nota = `Repite peso hasta llegar a ${x.a} en todas las series`, r = Math.max(x.de, Math.min(x.a, top[0].r));
  if (sinHacer > 3) { k = Math.min(W, redondo(W * .9)); nota = `Llevas ${sinHacer} semanas sin hacerlo: empieza más suave`; r = x.de; }
  else if (Math.max(...top.map(s => s.r)) < x.de) { k = Math.min(W, redondo(rm(mejor(h.sets)) / (1 + (x.de + 1) / 30))); nota = `Menos peso que la última vez, para hacer más repes`; r = x.de; }
  else if (!x.suave && top.length >= Math.min(x.n, 3) && top.every(s => s.r >= x.a)) { k = W + paso; nota = `La última vez llegaste a ${x.a} con ${kg(W)}. Sube a este o al siguiente peso que tengas`; r = x.de; }
  if (x.suave) { k = Math.min(k, redondo(W * .9)); nota = 'Semana suave: menos peso y una serie menos'; }
  return { kg: k, r, txt: `${txt} con ${kg(k)} kg${porLado(x.id)}`, nota };
}
// Días del plan que mejor le van a un objetivo: los de su entrenamiento, y separados
function diasParaObjetivo(id, cuantos) {
  const { dias, enfasis } = db.plan, w = wDe(id), va = i => { const t = enfasis || dias.length < 5 ? tipoDe(repartir(db.plan, 0, i)) : w; return t === w ? 0 : t === 'mix' || (t === 'torso' && w !== 'pierna') ? 1 : 2; };
  const orden = dias.map((d, i) => ({ d, v: va(i) })).sort((a, b) => a.v - b.v || a.d - b.d), l = [];
  for (const pegados of [false, true]) for (const { d } of orden) if (l.length < cuantos && !l.includes(d) && (pegados || l.every(x => Math.abs(x - d) > 1))) l.push(d);
  return l.sort();
}

/* ---------- Pantallas ---------- */
const PREGUNTAS = [
  { k: 'enfasis', t: '¿En qué quieres enfatizar?', sub: 'Elijas lo que elijas, entrenas todo el cuerpo cada semana, también el abdomen.', ops: () => Object.entries(ENFASIS).map(([v, [t, s]]) => [v, t, s]) },
  { k: 'estilo', t: '¿Cómo te gusta entrenar?', ops: () => Object.entries(ESTILOS).map(([v, [t, s]]) => [v, t, s]) },
  { k: 'nivel', t: '¿Qué nivel tienes?', ops: () => [[1, 'Empiezo ahora', 'Más máquinas, para coger la técnica'], [2, 'Menos de 1 año'], [3, 'Más de 1 año']] },
  { k: 'dias', t: '¿Qué días entrenas?' },
  { k: 'min', t: '¿Cuánto tiempo por día?', ops: () => Object.entries(MINUTOS).map(([v, t]) => [+v, t]) },
  { k: 'cardio', t: '¿Quieres cardio al final?', sub: 'Si quieres perder grasa, es muy recomendable: junto con la dieta y las pesas, ayuda a gastar más.', ops: () => [[0, 'No'], [10, '10 minutos'], [20, '20 minutos', 'Mejor si quieres perder grasa']] },
  { k: 'prio', t: '¿Das prioridad a algún músculo?', ops: () => [['', 'Ninguno, todo por igual'], ...GRUPOS.filter(g => g !== 'Cardio').map(g => [g, g])], dos: true },
  { k: 'evitar', t: '¿Hay alguna zona que quieras evitar?', sub: 'Se quitan los ejercicios que más la cargan. Si tienes una lesión, consulta antes con un profesional.', ops: () => [['', 'Ninguna'], ...Object.entries(EVITAR).map(([v, [t]]) => [v, t])] },
];
let resp = {};
function pantallaPreguntas(q) {
  app.removeAttribute('data-w');
  let i = Math.max(0, (+q.get('s') || 1) - 1);
  const faltaCuerpo = !pesos().length || !db.cuerpo.alt;
  if (i === 0 && !resp.dias && db.plan) { const { enfasis, estilo, cardio, nivel, dias, min, prio, evitar } = db.plan; resp = { ...(enfasis ? { enfasis, estilo, cardio } : {}), nivel, dias, min, prio, evitar }; }
  if (PREGUNTAS.slice(0, i).some(p => resp[p.k] === undefined)) { location.replace('#/planificar/nuevo'); return; }
  const P = PREGUNTAS[i], total = PREGUNTAS.length + (faltaCuerpo ? 1 : 0), atras = i ? `#/planificar/nuevo?s=${i}` : '#/planificar';
  const sigue = () => i + 1 < total ? location.hash = `#/planificar/nuevo?s=${i + 2}` : crear();
  const crear = () => {
    db.plan = validarPlan({ ...resp, ini: inicioPlan(resp.dias), rutina: crearRutina(resp), mov: {} });
    if (guardar()) { resp = {}; location.replace('#/planificar'); aviso('Plan creado'); }
  };
  const cab = `<header class="top"><a class="back" href="${atras}" aria-label="Volver">${ico('atras')}</a><span class="muted">${i + 1} de ${total}</span></header>`;
  if (!P) {
    app.innerHTML = cab + `<h1>Tu peso y tu altura</h1><p class="intro">Para seguir tu progreso. Puedes saltarlo.</p>
    <form class="panel" novalidate><div class="par"><label>Peso (kg)<input id="c-kg" inputmode="decimal" autocomplete="off" maxlength="5" value="${pesos().at(-1)?.v ? kg(pesos().at(-1).v) : ''}"></label><label>Altura (cm)<input id="c-alt" inputmode="numeric" autocomplete="off" maxlength="3" value="${db.cuerpo.alt || ''}"></label></div>
    <p id="err" role="alert"></p><button class="main">Crear plan</button><button type="button" class="enlace" id="saltar">Saltar</button></form>`;
    $('#saltar').onclick = crear;
    $('form').onsubmit = ev => {
      ev.preventDefault();
      const p = $('#c-kg').value.trim() ? Math.round(val('c-kg') * 10) / 10 : 0, a = $('#c-alt').value.trim() ? Math.round(val('c-alt')) : 0;
      if (p && !(p >= 20 && p <= 400) || Number.isNaN(p)) { $('#err').textContent = 'Revisa el peso: tiene que estar entre 20 y 400 kg.'; return; }
      if (a && !(a >= 100 && a <= 250) || Number.isNaN(a)) { $('#err').textContent = 'Revisa la altura: ponla en centímetros, por ejemplo 175.'; return; }
      if (p && p !== pesos().at(-1)?.v) db.cuerpo.pesos[hoy()] = p;
      if (a) db.cuerpo.alt = a;
      crear();
    };
  } else if (P.k === 'dias') {
    app.innerHTML = cab + `<h1>${P.t}</h1><form class="panel dias-plan"><div class="chips">${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d, n) => `<label><input type="checkbox" value="${n + 1}" aria-label="${d}"${resp.dias?.includes(n + 1) ? ' checked' : ''}><span aria-hidden="true">${'LMXJVSD'[n]}</span></label>`).join('')}</div>
    <p class="muted" id="reparto"></p><p id="err" role="alert"></p><button class="main">Siguiente</button></form>`;
    const leidos = () => [...app.querySelectorAll('.chips input:checked')].map(c => +c.value);
    const ver = () => { const n = leidos().length; $('#err').textContent = ''; $('#reparto').textContent = !n ? 'Marca los días que puedas cumplir casi siempre.' : n > 6 ? '' : n < 3 ? `Cuerpo entero (Mix) cada día${{ torso: ', con más torso', pierna: ', con más pierna y glúteo', igual: '' }[resp.enfasis]}.` : `Por orden: ${REPARTO[resp.enfasis][n].split(' ').map(r => nEntreno(tipoDe(r))).join(', ')}.`; };
    ver(); app.querySelectorAll('.chips input').forEach(c => { c.onchange = ver; });
    $('form').onsubmit = ev => {
      ev.preventDefault(); const d = leidos();
      if (!d.length || d.length > 6) { $('#err').textContent = d.length ? 'Deja al menos un día de descanso.' : 'Marca al menos un día.'; return; }
      resp.dias = d; sigue();
    };
  } else {
    app.innerHTML = cab + `<h1>${P.t}</h1>${P.sub ? `<p class="intro">${P.sub}</p>` : ''}<div class="opciones${P.dos ? ' dos-col' : ''}">${P.ops().map(([v, t, s], n) => `<button class="opcion" data-n="${n}"${resp[P.k] === v ? ' aria-pressed="true"' : ''}><b>${t}</b>${s ? `<span>${s}</span>` : ''}</button>`).join('')}</div>`;
    app.querySelectorAll('.opcion').forEach(b => b.onclick = () => { resp[P.k] = P.ops()[b.dataset.n][0]; sigue(); });
  }
}
const opcion = (href, t, s) => `<a class="opcion" href="${href}"><b>${t}</b><span>${s}</span></a>`;
function pantallaPlanificar(q) {
  app.removeAttribute('data-w'); resp = {};
  const C = calendarioPlan(), ob = db.objetivos;
  const general = opcion('#/planificar/nuevo', 'Todo mi entrenamiento', 'Responde unas preguntas y te digo qué hacer cada día'), uno = opcion('#/meta', 'Un ejercicio concreto', 'Por ejemplo, llegar a 100 kg en press banca');
  const objs = ob.length ? `<h2>${ob.length > 1 ? 'Tus objetivos' : 'Tu objetivo'}</h2>${ob.map(tarjetaObjetivo).join('')}` : '';
  if (!C) {
    app.innerHTML = `${btnInfo}<h1>Planificar</h1>${ob.length ? objs + `<h2>Añadir</h2><div class="opciones">${general}${uno.replace('Un ejercicio', 'Otro ejercicio')}</div>` : `<p class="intro">¿Qué quieres planificar? Puedes hacer una cosa o las dos.</p><div class="opciones">${general}${uno}</div>`}`;
    return;
  }
  const pl = db.plan, acabado = hoy() > C.fin, act = Math.min(C.semanas, Math.max(1, C.sem)), n = Math.min(C.semanas, Math.max(1, +q.get('s') || act));
  const pasadas = C.ses.filter(s => s.f < hoy() || (s.f === hoy() && db.dias[s.f])), hechas = pasadas.filter(s => db.dias[s.f]).length, esta = C.ses.filter(s => s.sem === n), l = sumaDias(lunes(pl.ini), 7 * (n - 1));
  const sube = acabado ? Object.values(db.dias).flatMap(d => Object.keys(d.ex)).filter((x, i, a) => a.indexOf(x) === i).map(id => progreso(ejercicio(id), pl.ini)).filter(Boolean) : [];
  const fuera = ob.filter(o => C.obj.some(x => x.o === o) && o.dias.some(d => !pl.dias.includes(d)));
  app.innerHTML = `${btnInfo}<h1>Planificar</h1>
  <section class="panel resumen-plan"><p><strong>${pl.enfasis ? pl.enfasis === 'igual' ? ENFASIS.igual[0] : `Más ${ENFASIS[pl.enfasis][0].toLowerCase()}` : BUSCA[pl.busca]}</strong><span>${acabado ? 'Terminado' : C.sem < 1 ? 'Empieza el lunes' : `Semana ${act} de ${C.semanas}`}</span></p>
  <div class="barra" role="img" aria-label="Semana ${act} de ${C.semanas}"><i style="width:${acabado ? 100 : 100 * (act - 1) / C.semanas}%"></i></div>
  <p class="muted">${acabado ? `Has hecho ${hechas} de ${pl.dias.length ? C.ses.length : 0} entrenos.${sube.length ? ` Mejoras en ${sube.filter(x => x.va > 0).length} de ${pl_(sube.length)}.` : ''}` : `${pasadas.length ? `Has hecho ${hechas} de ${pasadas.length}. ` : ''}Hasta el ${larga(C.fin)}.`}</p>
  ${acabado ? '<button class="main" id="seguir">Seguir 12 semanas más</button>' : ''}</section>
  ${fuera.map(o => `<div class="aviso">Tu objetivo de ${esc(ejercicio(o.id).name)} cae en días que no entrenas.<button class="sec full" data-pasar="${o.id}">Pasarlo a mis días</button></div>`).join('')}
  ${acabado ? '' : `<div class="mes">${n > 1 ? `<a class="back" href="#/planificar?s=${n - 1}" aria-label="Semana anterior">${ico('atras')}</a>` : '<span class="back"></span>'}<h2>${n === C.sem ? 'Esta semana' : `Semana del ${fmt(l, { day: 'numeric', month: 'short' })}`}${esta[0]?.suave ? '<small>Suave, para recuperar</small>' : ''}</h2>${n < C.semanas ? `<a class="back" href="#/planificar?s=${n + 1}" aria-label="Semana siguiente">${ico('ir')}</a>` : '<span class="back"></span>'}</div>
  <div class="list">${esta.map(s => { const d = db.dias[s.f], x = ejerciciosDe(s, C);
    return `<a class="linea dia-plan" data-w="${s.w}" href="#/dia/${s.f}?v=planificar"><i class="w"></i><span><strong>${fmt(s.f, { weekday: 'long', day: 'numeric' })}: ${nEntreno(d ? d.w : s.w)}</strong><span class="muted">${d ? 'Hecho' : s.f < hoy() ? 'Sin hacer' : x.map(y => esc(ejercicio(y.id).name)).join(', ')}</span></span>${s.f === hoy() && !d ? '<em>Hoy</em>' : ico('ir')}</a>`; }).join('')}</div>`}
  ${objs}
  <a class="sec full" style="margin-top:16px" href="#/meta">${ob.length ? 'Añadir otro objetivo' : 'Añadir un objetivo de un ejercicio'}</a>
  <div class="dos"><a class="sec como" href="#/planificar/nuevo">Cambiar plan</a><button class="sec" id="quitar-plan">Quitar plan</button></div>`;
  if (acabado) $('#seguir').onclick = () => { Object.assign(db.plan, { ini: inicioPlan(pl.dias), mov: {} }); if (guardar()) pintar(true); };
  app.querySelectorAll('[data-pasar]').forEach(b => b.onclick = () => { const o = ob.find(x => x.id === b.dataset.pasar); o.dias = diasParaObjetivo(o.id, o.dias.length); if (guardar()) { pintar(); aviso('Objetivo pasado a tus días'); } });
  $('#quitar-plan').onclick = () => { if (confirm('¿Quitar el plan? Tus registros y tus objetivos no se borran.')) { db.plan = null; if (guardar()) pintar(true); } };
}
const pl_ = n => pl(n, 'ejercicio', 'ejercicios');
// Lo que queda por hacer de un entreno, con sus botones para cambiar ejercicios
function listaPlan(s, C, l) {
  return `<div class="list">${l.map(x => { const e = ejercicio(x.id), g = sugerir(x), lejos = entre(hoy(), s.f) > 7;
    // A más de una semana vista no se dan kilos: dependen de lo que hagas antes
    const dentro = `${figura(e)}<span class="t"><strong>${esc(e.name)}</strong><b class="num">${lejos && !x.obj && g.kg ? `${nSeries(x.n)} de ${x.de} a ${x.a}` : g.txt}</b><span class="last">${lejos && !x.obj ? '' : g.nota}</span></span>`;
    const otros = todos().filter(y => grupo(y) === grupo(e) && (y.id === e.id || !l.some(z => z.id === y.id)));
    return `<div class="plan-fila">${s.f === hoy() ? `<a class="row" href="#/e/${e.id}?w=${s.w}&v=dia/${s.f}">${dentro}${ico('ir')}</a>` : `<div class="row">${dentro}</div>`}
    ${x.obj ? '' : `<label class="cambiar">Cambiar<select data-c="${e.id}" aria-label="Cambiar ${esc(e.name)} por otro">${otros.map(y => `<option value="${y.id}"${y.id === e.id ? ' selected' : ''}>${esc(y.name)}</option>`).join('')}<option value="">Quitarlo del plan</option></select></label>`}</div>`; }).join('')}</div>
  <label class="sec full mover">Añadir un ejercicio<select id="anadir" aria-label="Añadir un ejercicio"><option value="">Elige un ejercicio</option>${GRUPOS.map(g => {
    const ya = new Set([...db.plan.rutina[s.r].map(x => x[0]), ...db.objetivos.map(o => o.id), ...Object.keys(db.dias[s.f]?.ex || {})]), os = todos().filter(e => grupo(e) === g && !ya.has(e.id));
    return os.length ? `<optgroup label="${g}">${os.map(e => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></label>`;
}
// Con dos tipos de Pierna o de Mix en el plan, el cambio solo afecta a uno
const enQueDias = s => claves(db.plan).filter(k => tipoDe(k) === s.w).length > 1 ? `en los días de ${nEntreno(s.w)} como este` : `en todos los días de ${nEntreno(s.w)}`;
function anadirAlPlan(r, id) {
  const e = ejercicio(id), p = db.plan, estilo = p.estilo || { fuerza: 'pesado', grasa: 'ligero' }[p.busca] || 'normal';
  const x = esCardio(e) ? [id, 1, p.cardio || 10, p.cardio || 10] : [id, ...(grupo(e) === 'Abdomen' ? seriesAbdomen(e) : SERIES[estilo])];
  // El abdomen y el cardio se quedan al final
  const orden = y => { const g = grupo(ejercicio(y)); return g === 'Cardio' ? 2 : g === 'Abdomen' ? 1 : 0; }, i = r.findIndex(y => orden(y[0]) > orden(id));
  r.splice(i < 0 ? r.length : i, 0, x);
}
function activarPlan(s, C) {
  app.querySelectorAll('[data-c]').forEach(c => c.onchange = () => {
    const r = db.plan.rutina[s.r], i = r.findIndex(x => x[0] === c.dataset.c), copia = JSON.stringify(db.plan);
    if (!c.value && r.length === 1) { aviso('Tiene que quedar al menos un ejercicio'); return pintar(); }
    if (!c.value) r.splice(i, 1); else { const q = r.findIndex(x => x[0] === c.value); r[i][0] = c.value; if (q >= 0) r.splice(q, 1); }
    if (guardar()) { pintar(); aviso(`Cambiado ${enQueDias(s)}`, () => { db.plan = JSON.parse(copia); guardar(); pintar(); }); }
  });
  const mas = $('#anadir');
  if (mas) mas.onchange = () => {
    if (!mas.value) return;
    const copia = JSON.stringify(db.plan); anadirAlPlan(db.plan.rutina[s.r], mas.value);
    if (guardar()) { pintar(); aviso(`Añadido ${enQueDias(s)}`, () => { db.plan = JSON.parse(copia); guardar(); pintar(); }); }
  };
  const m = $('#mover');
  if (m) m.onchange = () => {
    const a = m.value; if (!a || a === s.f) return;
    if (a < hoy() || a > C.fin) { aviso('Elige un día de hoy en adelante, dentro del plan'); m.value = s.f; return; }
    if (db.dias[a]) { aviso('Ese día ya has entrenado. Elige otro.'); m.value = s.f; return; }
    const o = C.de(a), copia = JSON.stringify(db.plan);
    db.plan.mov[s.orig] = a; if (o) db.plan.mov[o.orig] = s.f;
    if (!guardar()) return;
    history.replaceState(null, '', `#/dia/${a}`); rutaActual = location.hash; if (diaDesde) diaDesde.f = a; pintar(true);
    aviso(o ? `Cambiado por el ${nEntreno(o.w)} de ese día` : `Pasado al ${fmt(a, { weekday: 'long', day: 'numeric' })}`, () => { db.plan = JSON.parse(copia); guardar(); location.replace(`#/dia/${s.f}`); });
  };
}
