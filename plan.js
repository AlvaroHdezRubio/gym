'use strict';
/* Plan de fuerza para un objetivo { id, kg, r, dias, ini, base: { kg, r } }.
   - Máximo a una repetición estimado con la fórmula de Epley.
   - Ciclos de 4 semanas entrenadas: tres subiendo la carga y una de descarga.
   - El máximo de trabajo solo sube cuando se completa la sesión fuerte de la semana. */
const PLAN = {
  // [series, repes, % del máximo] para la sesión fuerte, la ligera y la media
  base: [[4, 8, .70], [3, 10, .62], [3, 8, .66]],
  fuerza: [[4, 5, .78], [3, 8, .68], [3, 6, .74]],
  pico: [[4, 3, .84], [3, 6, .73], [3, 4, .79]],
  intento: [null, [3, 5, .70], [3, 5, .70]],
};
const FASES = {
  base: ['Base', 'Series más largas para coger volumen y técnica.'],
  fuerza: ['Fuerza', 'Menos repes y más peso.'],
  pico: ['Final', 'Pocas repes, cerca de tu máximo.'],
  intento: ['A por el objetivo', 'Esta semana toca intentarlo, con alguien que te ayude o con topes de seguridad.'],
};
const OLA = [0, .025, .05, -.10];
const SUBIDA = [.012, .015, .018];   // por semana completada, según 1, 2 o 3 días
const rm = s => s.kg * (s.r === 1 ? 1 : 1 + Math.min(s.r, 12) / 30);
const mejor = sets => sets.length ? sets.reduce((a, s) => rm(s) > rm(a) ? s : a) : null;
const redondo = x => { const p = x >= 20 ? 2.5 : 1; return Math.max(p, Math.floor(x / p + 1e-6) * p); };
const sumaDias = (f, n) => { const d = fecha(f); d.setDate(d.getDate() + n); return iso(d); };
const lunes = f => sumaDias(f, -((fecha(f).getDay() + 6) % 7));
const entre = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);   // días de a hasta b
const diaSem = f => (fecha(f).getDay() + 6) % 7 + 1;   // 1 = lunes
const cumple = (o, s) => s.kg >= o.kg && s.r >= o.r;

function fase(o, max) {
  const p = max / rm(o);
  return p >= .999 ? 'intento' : p >= .95 ? 'pico' : p >= .85 ? 'fuerza' : 'base';
}
function sesion(o, max, n, i) {
  const f = fase(o, max), ola = n % 4;
  if (f === 'intento' && i === 0) return { n: 1, r: o.r, kg: o.kg, intento: true };
  const [ser, r, pc] = PLAN[f][i], baja = ola === 3 && f !== 'intento';
  return { n: baja ? ser - 1 : ser, r, kg: redondo(max * (pc + (f === 'intento' ? 0 : OLA[ola]))), baja };
}
const completa = (q, sets) => sets.filter(t => t.kg >= q.kg && t.r >= q.r).length >= q.n;
// Desde el principio de esta semana, supone que se cumple lo que queda y dice qué sesiones vienen
// y qué día tocaría intentar el objetivo.
function prever(o, max, n, hechas, hoyF) {
  const esta = lunes(hoyF), sube = 1 + SUBIDA[o.dias.length - 1], previstas = [];
  for (let w = 0; w < 520; w++) {
    let q = o.dias.map((d, i) => ({ ...sesion(o, max, n, i), f: sumaDias(esta, 7 * w + d - 1) }));
    const fuerte = q[0];
    let cumplida = true;
    if (!w) {
      const hoyYa = hechas.some(x => x.f === hoyF), libres = q.map(x => x.f).filter(f => f > hoyF || (f === hoyF && !hoyYa));
      q = q.slice(hechas.length, hechas.length + libres.length).map((x, i) => ({ ...x, f: libres[i] }));
      if (!hechas.length && !q.length) continue;   // esta semana ya no da tiempo
      cumplida = !hechas.length || hechas.some(x => completa(fuerte, x.sets));
      if (fuerte.intento && hechas.length) { previstas.push(...q); max *= .97; n++; continue; }
    }
    if (fuerte.intento) return { previstas: [...previstas, q[0]], est: q[0].f };
    previstas.push(...q);
    if (cumplida && !fuerte.baja) max *= sube;
    if (!w) max = Math.max(max, ...hechas.flatMap(x => x.sets.map(rm)));
    n++;
  }
  return { previstas, est: null };
}
// hist: [{ f, sets }] del ejercicio. Repasa semana a semana desde que se puso el objetivo.
function plan(o, hist, hoyF) {
  const h = hist.filter(x => x.f >= o.ini).sort((a, b) => a.f < b.f ? -1 : 1), esta = lunes(hoyF);
  let max = rm(o.base), n = 0;
  for (let s = lunes(o.ini); s < esta; s = sumaDias(s, 7)) {
    const fin = sumaDias(s, 7), ds = h.filter(x => x.f >= s && x.f < fin);
    if (!ds.length) continue;
    const q = sesion(o, max, n, 0);
    const ok = ds.some(x => completa(q, x.sets));
    if (q.intento && !ok) max *= .97; else if (ok && !q.baja) max *= 1 + SUBIDA[o.dias.length - 1];
    max = Math.max(max, ...ds.flatMap(x => q.intento ? [] : x.sets.map(rm)));
    n++;
  }
  const hechas = h.filter(x => x.f >= esta && x.f <= hoyF), logro = h.find(x => x.sets.some(s => cumple(o, s)));
  const real = Math.max(max, ...hechas.flatMap(x => x.sets.map(rm)));
  const { est, previstas } = logro ? { est: logro.f, previstas: [] } : prever(o, max, n, hechas, hoyF);
  const inicial = prever(o, rm(o.base), 0, [], o.ini).est;
  const ses = o.dias.map((d, i) => ({ ...sesion(o, max, n, i), f: sumaDias(esta, d - 1), hecha: hechas[i] }));
  const antes = hechas.filter(x => x.f < hoyF).length;
  return {
    max, real, fase: fase(o, max), baja: n % 4 === 3 && fase(o, max) !== 'intento', logro, ses,
    inicial, est, previstas,                    // fecha calculada al empezar, la de ahora y las sesiones que vienen
    semanas: est ? Math.max(1, Math.ceil(entre(hoyF, est) / 7)) : Infinity,
    hoy: ses[antes] || null,                    // la que toca si se entrena hoy
    sig: ses.find(x => !x.hecha) || { ...sesion(o, max, n, 0), f: sumaDias(esta, 6 + o.dias[0]), otra: true },
    avance: Math.max(0, Math.min(1, (real - rm(o.base)) / (rm(o) - rm(o.base)))),
  };
}
