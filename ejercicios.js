// Catálogo: [id, nombre, nombre en español, músculo, extensión del dibujo, usa el peso corporal]
// El id no se cambia nunca: los registros guardados lo usan.
const EJERCICIOS = [
  ['press-banca', 'Bench Press', 'Press banca', 'Pecho', 'png'],
  ['press-banca-maquina', 'Machine Chest Press', 'Press banca máquina', 'Pecho', 'png'],
  ['inclinado-mancuernas', 'Incline Dumbbell Press', 'Press inclinado mancuernas', 'Pecho superior', 'png'],
  ['inclinado-multipower', 'Incline Smith Machine Press', 'Press inclinado multipower', 'Pecho superior', 'png'],
  ['aperturas-maquina', 'Pec Deck', 'Aperturas máquina', 'Pecho', 'svg'],
  ['aperturas-polea', 'Cable Fly', 'Aperturas polea', 'Pecho', 'png'],
  ['press-hombro-maquina', 'Machine Shoulder Press', 'Press hombro máquina', 'Hombro', 'svg'],
  ['press-hombro-pie', 'Standing Machine Shoulder Press', 'Press hombro de pie en máquina', 'Hombro', 'svg'],
  ['laterales-polea', 'Cable Lateral Raise', 'Elevaciones laterales polea', 'Hombro lateral', 'svg'],
  ['laterales-mancuernas', 'Dumbbell Lateral Raise', 'Elevaciones laterales mancuernas', 'Hombro lateral', 'png'],
  ['laterales-maquina', 'Machine Lateral Raise', 'Elevaciones laterales máquina', 'Hombro lateral', 'svg'],
  ['frente-amplio', 'Face Pull', 'Frente amplio', 'Hombro posterior', 'svg'],
  ['triceps-cuerda', 'Rope Triceps Pushdown', 'Tríceps polea cuerda', 'Tríceps', 'png'],
  ['triceps-barra', 'Bar Triceps Pushdown', 'Tríceps polea barra', 'Tríceps', 'png'],
  ['triceps-catana', 'Katana Triceps Extension', 'Tríceps catana polea', 'Tríceps', 'png'],
  ['fondos', 'Triceps Dips', 'Fondos tríceps', 'Tríceps', 'png', true],
  ['jalon-barra', 'Lat Pulldown', 'Jalón al pecho en polea', 'Espalda', 'svg'],
  ['jalon-maquina', 'Machine Lat Pulldown', 'Jalón en máquina', 'Espalda', 'svg'],
  ['dominadas', 'Pull-Up', 'Dominadas', 'Espalda', 'png', true],
  ['remo-espalda', 'Seated Cable Row', 'Remo en polea', 'Espalda', 'png'],
  ['remo-t', 'T-Bar Row', 'Remo en T', 'Espalda', 'png'],
  ['remo-maquina', 'Machine Row', 'Remo en máquina', 'Espalda', 'svg'],
  ['biceps-barra', 'Preacher Curl', 'Bíceps barra banco', 'Bíceps', 'png'],
  ['biceps-mancuerna', 'Incline Dumbbell Curl', 'Bíceps mancuerna banco reclinado', 'Bíceps', 'png'],
  ['biceps-polea', 'Cable Curl', 'Bíceps polea', 'Bíceps', 'png'],
  ['pendulum-squat', 'Pendulum Squat', 'Sentadilla pendular en máquina', 'Cuádriceps y glúteo', 'svg'],
  ['prensa', 'Leg Press', 'Prensa', 'Cuádriceps y glúteo', 'png'],
  ['hack-squat', 'Hack Squat', 'Sentadilla hack en máquina', 'Cuádriceps y glúteo', 'png'],
  ['sentadilla', 'Back Squat', 'Sentadilla con barra', 'Cuádriceps y glúteo', 'png'],
  ['sentadilla-multipower', 'Smith Machine Squat', 'Sentadilla en multipower', 'Cuádriceps y glúteo', 'png'],
  ['extension-cuadriceps', 'Leg Extension', 'Extensión cuádriceps', 'Cuádriceps', 'png'],
  ['zancadas', 'Lunges', 'Zancadas', 'Cuádriceps y glúteo', 'png'],
  ['curl-femoral-tumbado', 'Lying Leg Curl', 'Curl femoral tumbado', 'Isquiotibiales', 'png'],
  ['curl-femoral-sentado', 'Seated Leg Curl', 'Curl femoral sentado', 'Isquiotibiales', 'png'],
  ['peso-muerto-rumano', 'Romanian Deadlift', 'Peso muerto rumano', 'Isquiotibiales y glúteo', 'png'],
  ['abductor', 'Hip Abduction', 'Aperturas abductor', 'Glúteo (abductor)', 'png'],
  ['aductor', 'Hip Adduction', 'Cierres aductor', 'Aductor', 'png'],
  ['gemelo', 'Standing Calf Raise', 'Gemelo de pie', 'Gemelo', 'png'],
].map(([id, name, es, m, ext, corporal]) => ({ id, name, es, m, ext, corporal: !!corporal }));

// Ya no se ofrecen, pero si hay registros antiguos se siguen viendo con su nombre
const RETIRADOS = [
  { id: 'empujes-inclinado', name: 'Máquina empujes inclinado', m: 'Pecho superior' },
  { id: 'remo-bajo', name: 'Remo bajo en máquina', m: 'Espalda' },
];

const GRUPOS = ['Pecho', 'Hombro', 'Tríceps', 'Espalda', 'Bíceps', 'Pierna'];

// dia: 1 = lunes. sugeridos: lo que se propone al elegir ese entrenamiento.
const ENTRENOS = {
  push: {
    name: 'Push', sub: 'Pecho, hombro, tríceps', dia: 1,
    sugeridos: ['press-banca', 'press-banca-maquina', 'inclinado-mancuernas', 'inclinado-multipower', 'aperturas-maquina',
      'aperturas-polea', 'press-hombro-maquina', 'press-hombro-pie', 'laterales-polea',
      'laterales-mancuernas', 'laterales-maquina', 'triceps-cuerda', 'triceps-barra', 'triceps-catana', 'fondos'],
  },
  pull: {
    name: 'Pull', sub: 'Espalda, hombro posterior, bíceps', dia: 2,
    sugeridos: ['jalon-barra', 'jalon-maquina', 'dominadas', 'remo-espalda', 'remo-t', 'remo-maquina',
      'frente-amplio', 'biceps-barra', 'biceps-mancuerna', 'biceps-polea'],
  },
  pierna: {
    name: 'Pierna', sub: 'Cuádriceps, glúteo, gemelo', dia: 3,
    sugeridos: ['pendulum-squat', 'prensa', 'extension-cuadriceps', 'zancadas', 'abductor', 'aductor', 'gemelo'],
  },
  mix: {
    name: 'Mix', sub: 'Un poco de todo', dia: 4,
    sugeridos: ['press-banca', 'inclinado-mancuernas', 'jalon-barra', 'remo-maquina', 'press-hombro-maquina',
      'laterales-mancuernas', 'biceps-polea', 'triceps-cuerda', 'prensa', 'extension-cuadriceps'],
  },
};
