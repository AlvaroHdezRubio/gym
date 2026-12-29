// Catálogo: [id, nombre, músculo, extensión del dibujo, usa el peso corporal]
const EJERCICIOS = [
  ['press-banca', 'Press banca', 'Pecho', 'png'],
  ['press-banca-maquina', 'Press banca máquina', 'Pecho', 'png'],
  ['inclinado-mancuernas', 'Press inclinado mancuernas', 'Pecho superior', 'png'],
  ['inclinado-multipower', 'Press inclinado multipower', 'Pecho superior', 'png'],
  ['empujes-inclinado', 'Máquina empujes inclinado', 'Pecho superior', 'svg'],
  ['aperturas-maquina', 'Aperturas máquina', 'Pecho', 'svg'],
  ['aperturas-polea', 'Aperturas polea', 'Pecho', 'png'],
  ['press-hombro-maquina', 'Press hombro máquina', 'Hombro', 'svg'],
  ['press-hombro-pie', 'Press hombro de pie', 'Hombro', 'png'],
  ['laterales-polea', 'Elevaciones laterales polea', 'Hombro lateral', 'svg'],
  ['laterales-mancuernas', 'Elevaciones laterales mancuernas', 'Hombro lateral', 'png'],
  ['laterales-maquina', 'Elevaciones laterales máquina', 'Hombro lateral', 'svg'],
  ['frente-amplio', 'Frente amplio', 'Hombro posterior', 'svg'],
  ['triceps-cuerda', 'Tríceps polea cuerda', 'Tríceps', 'png'],
  ['triceps-barra', 'Tríceps polea barra', 'Tríceps', 'png'],
  ['triceps-catana', 'Tríceps catana polea', 'Tríceps', 'png'],
  ['fondos', 'Fondos tríceps', 'Tríceps', 'png', true],
  ['jalon-barra', 'Jalón pecho polea barra', 'Espalda', 'svg'],
  ['jalon-maquina', 'Jalón en máquina', 'Espalda', 'svg'],
  ['dominadas', 'Dominadas', 'Espalda', 'png', true],
  ['remo-espalda', 'Remo espalda', 'Espalda', 'png'],
  ['remo-t', 'Remo en T', 'Espalda', 'png'],
  ['remo-maquina', 'Remo en máquina', 'Espalda', 'svg'],
  ['remo-bajo', 'Remo bajo en máquina', 'Espalda', 'png'],
  ['biceps-barra', 'Bíceps barra banco', 'Bíceps', 'png'],
  ['biceps-mancuerna', 'Bíceps mancuerna banco reclinado', 'Bíceps', 'png'],
  ['biceps-polea', 'Bíceps polea', 'Bíceps', 'png'],
  ['prensa', 'Prensa', 'Cuádriceps y glúteo', 'png'],
  ['extension-cuadriceps', 'Extensión cuádriceps', 'Cuádriceps', 'png'],
  ['zancadas', 'Zancadas', 'Cuádriceps y glúteo', 'png'],
  ['abductor', 'Aperturas abductor', 'Glúteo (abductor)', 'png'],
  ['aductor', 'Cierres aductor', 'Aductor', 'png'],
  ['gemelo', 'Gemelo de pie', 'Gemelo', 'png'],
].map(([id, name, m, ext, corporal]) => ({ id, name, m, ext, corporal: !!corporal }));

const GRUPOS = ['Pecho', 'Hombro', 'Tríceps', 'Espalda', 'Bíceps', 'Pierna'];

// dia: 1 = lunes. sugeridos: lo que se propone al elegir ese entrenamiento.
const ENTRENOS = {
  push: {
    name: 'Push', sub: 'Pecho, hombro, tríceps', dia: 1,
    sugeridos: ['press-banca', 'press-banca-maquina', 'inclinado-mancuernas', 'inclinado-multipower', 'aperturas-maquina',
      'aperturas-polea', 'empujes-inclinado', 'press-hombro-maquina', 'press-hombro-pie', 'laterales-polea',
      'laterales-mancuernas', 'laterales-maquina', 'triceps-cuerda', 'triceps-barra', 'triceps-catana', 'fondos'],
  },
  pull: {
    name: 'Pull', sub: 'Espalda, hombro posterior, bíceps', dia: 2,
    sugeridos: ['jalon-barra', 'jalon-maquina', 'dominadas', 'remo-espalda', 'remo-t', 'remo-maquina', 'remo-bajo',
      'frente-amplio', 'biceps-barra', 'biceps-mancuerna', 'biceps-polea'],
  },
  pierna: {
    name: 'Pierna', sub: 'Cuádriceps, glúteo, gemelo', dia: 3,
    sugeridos: ['prensa', 'extension-cuadriceps', 'zancadas', 'abductor', 'aductor', 'gemelo'],
  },
  mix: {
    name: 'Mix', sub: 'Un poco de todo', dia: 4,
    sugeridos: ['press-banca', 'inclinado-mancuernas', 'jalon-barra', 'remo-maquina', 'press-hombro-maquina',
      'laterales-mancuernas', 'biceps-polea', 'triceps-cuerda', 'prensa', 'extension-cuadriceps'],
  },
};
