# POKENARM

RPG de estudio médico con pixel art de consola portátil.

## Ejecutar

Desde la raíz del proyecto, ejecutar:

```bash
python3 -m http.server 8000 --directory dist
```

Abrir http://localhost:8000. La partida se guarda en el almacenamiento local del navegador.

## Pruebas

```bash
node tests/sprites.test.cjs
node tests/battle.test.cjs
node tests/campus.test.cjs
```

## Estructura

- `dist/` contiene el juego web y sus recursos.
- `dist/art/staff/` contiene las cuatro direcciones de cada adscrito.
- `assets/adscritos/` conserva las hojas y referencias de diseño.
- `GUIA_VISUAL.md` documenta el estilo aprobado.
- `ESTADO_PROYECTO.md` registra avances y pendientes.
