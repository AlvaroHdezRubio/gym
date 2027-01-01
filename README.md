# Seguimiento GYM

Web para el móvil: eliges entrenamiento (push, pull, pierna o mix), eliges ejercicio y apuntas peso y repes de cada serie.
Los registros se guardan en el propio móvil (`localStorage`) y, si entras con tu cuenta, también en Firebase.

- `ejercicios.js`: lista de ejercicios y sugerencias de cada entrenamiento.
- `tecnica.js`: cómo se hace cada ejercicio, en tres frases.
- `nube.js`: cuenta (mail y contraseña) y sincronización. Arriba va la configuración de Firebase.
- `firestore.rules`: reglas que hay que pegar en Firebase para que cada cuenta vea solo lo suyo.
- `sw.js`: hace que funcione sin conexión. Al cambiar algo, sube el número de `VERSION`.

## Créditos

- Dibujos `img/*.webp`: propios, hechos en 3D con Blender. El cuerpo sale de [MakeHuman](https://github.com/makehumancommunity/makehuman) (modelos con licencia CC0). En `dibujos/` está cómo se generan.
- Letra: [Barlow](https://github.com/jpt/barlow), SIL Open Font License 1.1 (`fonts/OFL.txt`).
