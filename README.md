# Seguimiento GYM

Web para el móvil: eliges entrenamiento (push, pull, pierna o mix), eliges ejercicio y apuntas peso y repes de cada serie.
Los registros se guardan en el propio móvil (`localStorage`) y, si entras con tu cuenta, también en Firebase.

- `ejercicios.js`: lista de ejercicios y sugerencias de cada entrenamiento.
- `nube.js`: cuenta (mail y contraseña) y sincronización. Arriba va la configuración de Firebase.
- `firestore.rules`: reglas que hay que pegar en Firebase para que cada cuenta vea solo lo suyo.
- `sw.js`: hace que funcione sin conexión. Al cambiar algo, sube el número de `VERSION`.

## Créditos

- Dibujos `img/*.png`: [Everkinetic](https://github.com/everkinetic/data), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), recortados y reducidos.
- Dibujos `img/*.svg`: propios, misma licencia CC BY-SA 4.0.
- Letra: [Barlow](https://github.com/jpt/barlow), SIL Open Font License 1.1 (`fonts/OFL.txt`).
