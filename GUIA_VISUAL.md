# POKENARM · Estilo visual oficial

## Personajes

El estilo aprobado es pixel art chibi de RPG de consola portátil. La referencia principal son los cuatro adscritos en dist/art/att-surgery.png, att-gyne.png, att-peds.png y att-internal.png.

- Cabeza grande, cuerpo compacto, extremidades cortas y silueta reconocible.
- Píxeles cuadrados visibles, contorno oscuro y formas escalonadas.
- Colores planos con sombras en bloques. Evitar degradados, desenfoque, suavizado y trazos vectoriales.
- Humanos de 34 × 50 px, fondo transparente y hasta 24 colores por sprite.
- Criaturas en el mismo estilo, hasta 64 × 56 px y 32 colores.
- Bata blanca para internos sin especialidad. Cirugía roja, Ginecología rosa, Pediatría azul y Medicina Interna verde.
- Cada personaje tiene rasgos propios y conserva su identidad en todas las direcciones.
- Escalar con vecino más cercano y mantener desactivado imageSmoothingEnabled en canvas.

## Aplicación

Estas reglas rigen protagonistas, internos, residentes, adscritos, especialistas, NPC y criaturas nuevos. Las ilustraciones de escenarios y portada tienen escala propia y conservan el lenguaje pixel art.

Agregar cada sprite activo a sprite-manifest.json y ejecutar node tests/sprites.test.cjs antes de publicar. Los cuatro adscritos son la referencia de proporción y detalle. Conservar sus diseños aprobados salvo que el usuario pida cambiarlos.

## Animaciones de adscritos

Los fotogramas activos están en dist/art/staff/. Cada personaje tiene frente, espalda, izquierda y derecha, con dos pasos y reposo. Las hojas de referencia están en assets/adscritos/. Medicina Interna es una adscrita con mechón blanco, lentes y ojeras.

## Doc Medrano y MIP

Doc Medrano usa lentes, barba de candado y bata de subespecialista con bordados dorados. Los MIP tienen bata y ropa blanca antes de elegir academia. Los MIP 1 a 3 representan compañeros y el MIP 4 es el protagonista. Cada uno tiene variantes masculina y femenina en dist/art/mips/. Las hojas nativas están en assets/mips/.

## MIP con bata de especialidad
- Los cuatro MIP, en sus variantes masculina y femenina, tienen batas de Cirugía, Ginecología, Pediatría y Medicina Interna.
- Se conserva la ropa blanca visible, la identidad y las cuatro direcciones de movimiento.
- Los 384 fotogramas están organizados en cuatro hojas PNG en dist/art/mips-especialidad/. La vista general está en assets/mips_especialidades/vista_general.png.
- Para regenerarlos, ejecutar python tools/generar_mips_especialidades.py con Pillow instalado.
