// Catálogo: [id, nombre, músculo, extensión del dibujo, usa el peso corporal]
// El id no se cambia nunca: los registros guardados lo usan.
const EJERCICIOS = [
  ['press-banca', 'Press banca', 'Pecho', 'png'],
  ['press-banca-maquina', 'Press de pecho en máquina', 'Pecho', 'png'],
  ['plano-mancuernas', 'Press plano con mancuernas', 'Pecho', 'png'],
  ['convergente-plano', 'Press plano en máquina convergente', 'Pecho', 'svg'],
  ['inclinado-mancuernas', 'Press inclinado con mancuernas', 'Pecho superior', 'png'],
  ['inclinado-multipower', 'Press inclinado en multipower', 'Pecho superior', 'png'],
  ['convergente-inclinado', 'Press inclinado en máquina convergente', 'Pecho superior', 'svg'],
  ['aperturas-maquina', 'Aperturas en máquina', 'Pecho', 'svg'],
  ['aperturas-polea', 'Cruce de poleas', 'Pecho', 'png'],
  ['press-hombro-maquina', 'Press de hombro en máquina', 'Hombro', 'svg'],
  ['press-hombro-pie', 'Press de hombro de pie en máquina', 'Hombro', 'svg'],
  ['laterales-polea', 'Elevaciones laterales en polea', 'Hombro lateral', 'svg'],
  ['laterales-mancuernas', 'Elevaciones laterales con mancuernas', 'Hombro lateral', 'png'],
  ['laterales-maquina', 'Elevaciones laterales en máquina', 'Hombro lateral', 'svg'],
  ['frente-amplio', 'Face pull', 'Hombro posterior', 'svg'],
  ['triceps-cuerda', 'Extensión de tríceps con cuerda', 'Tríceps', 'png'],
  ['triceps-barra', 'Extensión de tríceps con barra', 'Tríceps', 'png'],
  ['triceps-catana', 'Extensión de tríceps katana', 'Tríceps', 'png'],
  ['fondos', 'Fondos de tríceps', 'Tríceps', 'png', true],
  ['jalon-barra', 'Jalón al pecho', 'Espalda', 'svg'],
  ['jalon-maquina', 'Jalón en máquina', 'Espalda', 'svg'],
  ['dominadas', 'Dominadas', 'Espalda', 'png', true],
  ['remo-espalda', 'Remo en polea', 'Espalda', 'png'],
  ['remo-t', 'Remo en T', 'Espalda', 'png'],
  ['remo-maquina', 'Remo en máquina', 'Espalda', 'svg'],
  ['biceps-barra', 'Curl en banco Scott', 'Bíceps', 'png'],
  ['biceps-mancuerna', 'Curl inclinado con mancuernas', 'Bíceps', 'png'],
  ['biceps-polea', 'Curl de bíceps en polea', 'Bíceps', 'png'],
  ['pendulum-squat', 'Sentadilla pendular', 'Cuádriceps y glúteo', 'svg'],
  ['prensa', 'Prensa de piernas', 'Cuádriceps y glúteo', 'png'],
  ['hack-squat', 'Sentadilla hack', 'Cuádriceps y glúteo', 'png'],
  ['sentadilla', 'Sentadilla con barra', 'Cuádriceps y glúteo', 'png'],
  ['sentadilla-multipower', 'Sentadilla en multipower', 'Cuádriceps y glúteo', 'png'],
  ['extension-cuadriceps', 'Extensión de cuádriceps', 'Cuádriceps', 'png'],
  ['zancadas', 'Zancadas', 'Cuádriceps y glúteo', 'png'],
  ['curl-femoral-tumbado', 'Curl femoral tumbado', 'Isquiotibiales', 'png'],
  ['curl-femoral-sentado', 'Curl femoral sentado', 'Isquiotibiales', 'png'],
  ['peso-muerto-rumano', 'Peso muerto rumano', 'Isquiotibiales y glúteo', 'png'],
  ['abductor', 'Máquina de abductores', 'Glúteo (abductor)', 'png'],
  ['aductor', 'Máquina de aductores', 'Aductor', 'png'],
  ['gemelo', 'Elevación de gemelos de pie', 'Gemelo', 'png'],
  ['rueda-abdominal', 'Rueda abdominal', 'Abdomen', 'svg', true],
  ['elevacion-piernas', 'Elevación de piernas', 'Abdomen', 'png', true],
  ['crunch', 'Crunch abdominal', 'Abdomen', 'png', true],
  ['crunch-polea', 'Crunch en polea', 'Abdomen', 'png', true],
  ['oblicuos-banco', 'Oblicuos en banco romano', 'Abdomen (oblicuos)', 'svg', true],
  ['cinta', 'Cinta de correr', 'Cardio', 'svg'],
  ['bicicleta', 'Bicicleta estática', 'Cardio', 'svg'],
  ['eliptica', 'Elíptica', 'Cardio', 'svg'],
  ['remo-ergometro', 'Máquina de remo', 'Cardio', 'svg'],
  ['escaladora', 'Escaladora', 'Cardio', 'svg'],
].map(([id, name, m, ext, corporal]) => ({ id, name, m, ext, corporal: !!corporal }));

// Ya no se ofrecen, pero si hay registros antiguos se siguen viendo con su nombre
const RETIRADOS = [
  { id: 'empujes-inclinado', name: 'Máquina empujes inclinado', m: 'Pecho superior' },
  { id: 'remo-bajo', name: 'Remo bajo en máquina', m: 'Espalda' },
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
};
