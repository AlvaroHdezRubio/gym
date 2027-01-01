# Cómo se generan los dibujos

Cada ejercicio es una función con la postura al inicio y al final; Blender saca 12 imágenes y se juntan en una animación.

1. En esta carpeta: `python3 -m venv v && v/bin/pip install bpy pillow numpy`
2. El cuerpo: `git clone --depth 1 https://github.com/makehumancommunity/makehuman mh` (modelos CC0)
3. Imágenes: `v/bin/python render.py press-banca` (van a `o/`; unos minutos por ejercicio)
4. Animación e imagen fija: `cp orden.txt ids.txt && v/bin/python exporta.py ../img`
5. Sube el número de `DIBUJOS` y de `VERSION` en `sw.js`.

`push3d.py`, `pull3d.py`, `pierna3d.py` y `resto3d.py` tienen los ejercicios. `orden.txt` decide quién sale hombre o mujer (se alternan); los nuevos van al final.
