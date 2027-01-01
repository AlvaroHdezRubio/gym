// Catálogo: [id, nombre, músculo, usa el peso corporal]. Cada uno tiene img/ID.webp (animación) e img/ID-mini.webp
// El id no se cambia nunca: los registros guardados lo usan.
const EJERCICIOS = [
  ['press-banca', 'Press banca', 'Pecho'],
  ['press-banca-maquina', 'Press de pecho en máquina', 'Pecho'],
  ['plano-mancuernas', 'Press plano con mancuernas', 'Pecho'],
  ['convergente-plano', 'Press plano en máquina convergente', 'Pecho'],
  ['inclinado-mancuernas', 'Press inclinado con mancuernas', 'Pecho superior'],
  ['inclinado-multipower', 'Press inclinado en multipower', 'Pecho superior'],
  ['convergente-inclinado', 'Press inclinado en máquina convergente', 'Pecho superior'],
  ['aperturas-maquina', 'Aperturas en máquina', 'Pecho'],
  ['aperturas-polea', 'Cruce de poleas', 'Pecho'],
  ['press-hombro-maquina', 'Press de hombro en máquina', 'Hombro'],
  ['press-hombro-pie', 'Press de hombro de pie en máquina', 'Hombro'],
  ['press-hombro-mancuernas', 'Press de hombro con mancuernas', 'Hombro'],
  ['laterales-polea', 'Elevaciones laterales en polea', 'Hombro lateral'],
  ['laterales-mancuernas', 'Elevaciones laterales con mancuernas', 'Hombro lateral'],
  ['laterales-maquina', 'Elevaciones laterales en máquina', 'Hombro lateral'],
  ['frente-amplio', 'Face pull', 'Hombro posterior'],
  ['triceps-cuerda', 'Extensión de tríceps con cuerda', 'Tríceps'],
  ['triceps-barra', 'Extensión de tríceps con barra', 'Tríceps'],
  ['triceps-catana', 'Extensión de tríceps katana', 'Tríceps'],
  ['fondos', 'Fondos de tríceps', 'Tríceps', true],
  ['jalon-barra', 'Jalón al pecho', 'Espalda'],
  ['jalon-maquina', 'Jalón en máquina', 'Espalda'],
  ['dominadas', 'Dominadas', 'Espalda', true],
  ['remo-espalda', 'Remo en polea', 'Espalda'],
  ['remo-t', 'Remo en T con pecho apoyado', 'Espalda'],
  ['remo-maquina', 'Remo en máquina', 'Espalda'],
  ['remo-bajo', 'Remo bajo en máquina', 'Espalda'],
  ['biceps-barra', 'Curl en banco Scott', 'Bíceps'],
  ['biceps-mancuerna', 'Curl inclinado con mancuernas', 'Bíceps'],
  ['curl-martillo', 'Curl martillo con mancuernas', 'Bíceps'],
  ['biceps-polea', 'Curl de bíceps en polea', 'Bíceps'],
  ['pendulum-squat', 'Sentadilla pendular', 'Cuádriceps y glúteo'],
  ['prensa', 'Prensa de piernas', 'Cuádriceps y glúteo'],
  ['hack-squat', 'Sentadilla hack', 'Cuádriceps y glúteo'],
  ['sentadilla', 'Sentadilla con barra', 'Cuádriceps y glúteo'],
  ['sentadilla-multipower', 'Sentadilla en multipower', 'Cuádriceps y glúteo'],
  ['extension-cuadriceps', 'Extensión de cuádriceps', 'Cuádriceps'],
  ['zancadas', 'Zancadas', 'Cuádriceps y glúteo'],
  ['sentadilla-bulgara', 'Sentadilla búlgara con mancuernas', 'Cuádriceps y glúteo'],
  ['curl-femoral-tumbado', 'Curl femoral tumbado', 'Isquiotibiales'],
  ['curl-femoral-sentado', 'Curl femoral sentado', 'Isquiotibiales'],
  ['peso-muerto-rumano', 'Peso muerto rumano', 'Isquiotibiales y glúteo'],
  ['hip-thrust', 'Hip thrust con barra', 'Glúteo'],
  ['patada-gluteo', 'Patada de glúteo en polea', 'Glúteo'],
  ['abductor', 'Máquina de abductores', 'Glúteo (abductor)'],
  ['aductor', 'Máquina de aductores', 'Aductor'],
  ['gemelo', 'Elevación de gemelos de pie', 'Gemelo'],
  ['rueda-abdominal', 'Rueda abdominal', 'Abdomen', true],
  ['elevacion-piernas', 'Elevación de piernas', 'Abdomen', true],
  ['crunch', 'Crunch abdominal', 'Abdomen', true],
  ['plancha', 'Plancha', 'Abdomen', true],
  ['crunch-polea', 'Crunch en polea', 'Abdomen', true],
  ['oblicuos-banco', 'Oblicuos en banco romano', 'Abdomen (oblicuos)', true],
  ['cinta', 'Cinta de correr', 'Cardio'],
  ['bicicleta', 'Bicicleta estática', 'Cardio'],
  ['eliptica', 'Elíptica', 'Cardio'],
  ['remo-ergometro', 'Máquina de remo', 'Cardio'],
  ['escaladora', 'Escaladora', 'Cardio'],
].map(([id, name, m, corporal]) => ({ id, name, m, dibujo: true, corporal: !!corporal }));

// Ya no se ofrecen, pero si hay registros antiguos se siguen viendo con su nombre
const RETIRADOS = [
  { id: 'empujes-inclinado', name: 'Máquina empujes inclinado', m: 'Pecho superior' },
];

const GRUPOS = ['Pecho', 'Hombro', 'Tríceps', 'Espalda', 'Bíceps', 'Pierna', 'Abdomen', 'Cardio'];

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
  // No se sugiere en el inicio: solo sale si el plan tiene días de torso
  torso: {
    name: 'Torso', sub: 'Pecho, espalda, hombro, brazos', soloPlan: true,
    sugeridos: ['press-banca', 'inclinado-mancuernas', 'jalon-barra', 'remo-espalda', 'remo-maquina', 'press-hombro-maquina',
      'laterales-mancuernas', 'frente-amplio', 'biceps-barra', 'triceps-cuerda'],
  },
};
