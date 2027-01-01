'use strict';
/* Tiempo, esfuerzo y progreso, sacados de las series guardadas.
   Siempre se compara cada ejercicio consigo mismo. */

// Minutos entre la primera y la última serie del día. Cada serie nueva lleva su hora en h (segundos).
// Los parones de más de 2 horas no cuentan. null si no hay dos series con hora.
function duracion(dia) {
  const h = Object.values(dia.ex).flat().map(s => s.h).filter(Boolean).sort((a, b) => a - b);
  let seg = 0;
  for (let i = 1; i < h.length; i++) if (h[i] - h[i - 1] <= 7200) seg += h[i] - h[i - 1];
  return h.length > 1 && seg >= 60 ? Math.round(seg / 60) : null;
}
const horas = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;

// En los ejercicios con tu cuerpo se suma tu último peso, o 70 kg si no lo has apuntado
const extra = (e, sets) => e.corporal || !conCarga(e) || sets.some(s => !s.kg) ? pesos().at(-1)?.v || 70 : 0;
const fuerza = (s, x) => (s.kg + x) * (1 + s.r / 30);
const media = l => l.reduce((a, b) => a + b, 0) / l.length;

// Esfuerzo de un día: 100 es lo que sueles hacer. De cada ejercicio cuenta a partes iguales la mejor
// serie y el trabajo total (kilos × repes), frente a la media de sus 4 días anteriores.
function esfuerzo(f) {
  const partes = [], nuevos = [];
  for (const [id, sets] of Object.entries(db.dias[f].ex)) {
    const e = ejercicio(id), antes = historial(id).filter(x => x.f < f).slice(0, 4).map(x => x.sets);
    if (!antes.length) { nuevos.push(e); continue; }
    const x = extra(e, [sets, ...antes].flat());
    const top = l => Math.max(...l.map(s => fuerza(s, x))), trabajo = l => l.reduce((t, s) => t + (s.kg + x) * s.r, 0);
    const p = esCardio(e) ? suma(sets) / media(antes.map(suma))
      : (top(sets) / media(antes.map(top)) + trabajo(sets) / media(antes.map(trabajo))) / 2;
    partes.push({ e, p: Math.min(1.5, Math.max(.5, p)) });
  }
  return partes.length ? { nota: Math.round(100 * media(partes.map(x => x.p))), partes, nuevos } : null;
}

// Progreso de un ejercicio desde una fecha: la mejor serie de los primeros días frente a la de los últimos.
// Con 4 días o más se miran 2 de cada lado, para que un día flojo no engañe.
function progreso(e, desde) {
  const h = historial(e.id).filter(x => x.f >= desde).reverse();
  if (h.length < 2) return null;
  const n = h.length > 3 ? 2 : 1, C = esCardio(e);
  const lados = [h.slice(0, n), h.slice(-n)], x = extra(e, lados.flat().flatMap(d => d.sets));
  const [a, b] = lados.map(l => C ? { kg: 0, r: Math.max(...l.map(d => suma(d.sets))) }
    : l.flatMap(d => d.sets).reduce((m, s) => fuerza(s, x) > fuerza(m, x) ? s : m));
  const pct = Math.round(100 * (!a.kg && !b.kg ? b.r / a.r : fuerza(b, x) / fuerza(a, x)) - 100);
  return { e, a, b, pct, n: h.length, va: pct >= 2 ? 1 : pct <= -2 ? -1 : 0 };
}
// Días entrenados en cada una de las últimas 8 semanas, sin contar las de antes de empezar
function semanas() {
  const fs = Object.keys(db.dias).sort(), esta = lunes(hoy());
  return Array.from({ length: 8 }, (_, i) => sumaDias(esta, 7 * (i - 7))).filter(l => fs.length && l >= lunes(fs[0]))
    .map(l => ({ l, n: fs.filter(f => lunes(f) === l).length }));
}
