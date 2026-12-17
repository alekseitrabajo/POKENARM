# POKENARM | Camino a la residencia

## Diseño aprobado / alcance
Juego RPG retro educativo, sprites originales y mecánicas de combate por turnos. El Dr. Aleksei dirige al MIP, patología obtiene tres formas/casos independientes. Acierto: golpe y avance de fase; error: esquiva y contraataque. 3 aciertos antes de 3 fallos ganan. Victoria perfecta tiene bonificación. MIP > Pasante > Médico General > R1 > especialista es una progresión futura. Patodex y especialidades como gimnasios. No usar personajes, niveles ni gráficos de juegos existentes. POKENARM es nombre provisional; revisar marca antes de publicación comercial.

## Versión inicial (16 dic 2026, CDMX)
- Primer gimnasio GYO y líder ficticia Dra. Valeria.
- Desafío: preeclampsia sin severidad, preeclampsia con severidad, eclampsia; casos independientes.
- Tres tratamientos acertados, tres fallos máximo, animación de lanzamiento/impacto/esquiva/evolución; retroalimentación al acertar.
- Insignia Materna, EXP y Patodex persistidos en localStorage. Sonido opcional, controles táctiles y teclado.
- PWA base: manifest, iconos, service worker para cache. No empaquetado móvil aún.
- Gráficos propios dibujados en canvas. Buildless HTML/JS, sin dependencias. Contenido médico en `dist/content.js`, independiente del motor.
- Referencia clínica inicial: GPC IMSS 020. Validar contenido completo mediante PRONAM/GPC/NOM y aprobación del médico antes de ampliar o publicar para terceros. Juego de estudio, no herramienta clínica.

## Siguiente acción exacta
Revisar el combate y diseño con el usuario. Incorporar nuevas patologías de GYO a partir de sus tratamientos y resúmenes aprobados y crear selector de encuentros. Después, mapa explorable y movimiento, progresión de MIP, más gimnasios, almacenamiento sincronizado opcional y empaquetado móvil. Probar accesibilidad, PWA instalada y funcionamiento offline. Mantener este archivo con cada bloque de cambios. Repositorio independiente de otros proyectos.

## Verificación
Prueba de navegador: desafío, lanzamiento, respuesta errónea, avance de tres fases, victoria, insignia, Patodex, recarga con persistencia y derrota tras tres errores correctamente observados. No se probó instalación móvil ni modo offline.


## Integración del campus (16 dic 2026, CDMX)
- Se recuperó el código del gimnasio publicado y se integró la introducción existente en `dist/index.html` y `dist/intro.js`.
- El campus conserva los diálogos de DOC, creación de personaje, selección de especialidad, movimiento y colisiones. La puerta rosa abre `gimnasio.html` dentro del mismo sitio.
- El gimnasio conserva el motor, contenido y progreso existentes. Muestra el nombre del personaje y permite regresar al campus con la posición guardada al entrar.
- Perfil de campus y progreso del combate se guardan localmente en el mismo origen mediante claves independientes. Solo Ginecología está habilitada.
- Se actualizó la caché PWA para incluir los archivos del campus.
- Verificación con Node: sintaxis de JavaScript y prueba de lógica del recorrido, perfil, acceso al gimnasio y reanudación. El entorno carece de un ejecutable Chromium funcional para una prueba visual local. Queda pendiente probar en Android y la instalación offline.
- Siguiente acción: comprobar visualmente la versión publicada en móvil y ampliar encuentros clínicos de GYO con los resúmenes aprobados. Mantener el contenido clínico separado del motor.


## Rediseño de pixel art y diálogos (16 dic 2026, CDMX)
- Se revisó la escritura de diálogos, títulos y botones con mayúsculas de oración, nombres propios y siglas.
- Se incorporaron recursos gráficos originales en `dist/art/`: campus, arena, DOC, Dra. Valeria, MIP, protagonista en cuatro direcciones y tres formas de la patología.
- El campus usa cámara con acercamiento, colisiones según el mapa, movimiento interpolado y cuadros de paso. Los uniformes conservan los colores por especialidad.
- Se migran las coordenadas de partidas antiguas al punto inicial del mapa nuevo. Se conserva el perfil y el progreso del gimnasio.
- Se actualizaron la caché de la PWA y los paneles de diálogo y controles.
- Pruebas Node de rutas, perfil, acceso, victoria, derrota y persistencia aprobadas. Se inspeccionaron los recursos gráficos generados. Falta validar la interacción visual en Android.
- Próxima acción: comprobar la experiencia en el dispositivo y continuar con encuentros adicionales de GYO cuando se disponga de los resúmenes clínicos aprobados.

## Introducción y enseñanza (16 dic 2026, CDMX)
- Reinicio mediante confirmación propia del juego en campus y gimnasio. El reinicio de partida elimina perfil y progreso local, el del gimnasio reinicia solo el combate.
- Portada retro original con criatura inspirada en un dragón y el reflujo gastroesofágico.
- Internos sin gorra, ropa blanca y sprites direccionales. Doc es el médico de espaldas que presenta al MIP.
- Diálogos revisados con mayúsculas de oración, siglas y nombres propios.
- 23 academias con emblemas propios y tres confirmaciones. Al elegir se felicita al personaje.
- Centro de enseñanza con tres internos, entrada e interacción con adscritos, salida con batas de especialidad y llegada del adscrito del jugador.
- Desafío de enseñanza con retroalimentación clínica y tres tubos al perder. Banco inicial de seis casos de ginecología y obstetricia, con referencias IMSS. Pendiente ampliar por academia y aumentar dificultad.
- Pruebas Node de introducción, confirmaciones, enseñanza, derrota, tubos, rutas, reinicio y combate aprobadas. Chromium local no dispone del ejecutable real, por lo que queda pendiente la prueba visual en Android.
- Próxima acción exacta: validar en Android la portada, las animaciones y el reinicio; ampliar los casos difíciles por especialidad.

## Reparto de adscritos
- 05 Dr. Medrano «Doc», profesor de la introducción.
- 06 Dra. MAG, adscrita de Ginecología y líder del gimnasio.
- 07 Dr. Misterioso retirado del juego. Su arte se conserva en archive para posible uso posterior.
- 08 Adscrito de Cirugía, bata roja.
- 09 Adscrito de Ginecología, bata rosa y sprite propio.
- 10 Adscrita de Pediatría, bata azul.
- Adscrito de Medicina Interna, bata verde, lentes y estetoscopio.
- Los nombres personales de los últimos cuatro adscritos quedan pendientes.
- La representación provisional del jugador usa el sprite del interno sin el Dr. Misterioso.

## Rediseño pixel art de los cuatro adscritos
- Cirugía, Ginecología, Pediatría y Medicina Interna tienen sprites nuevos de 34 × 50 píxeles.
- Siluetas compactas de estilo RPG de consola portátil, con batas roja, rosa, azul y verde respectivamente.
- Se conservan los roles, nombres y mecánicas existentes. Los sprites anteriores quedan en archive.
- Caché PWA actualizada. Revisados los sprites ampliados con vecino más cercano y las pruebas de lógica con Node.

## Estilo oficial fijado
- Pixel art chibi de RPG de consola portátil para todos los personajes.
- GUIA_VISUAL.md y AGENTS.md conservan la decisión y las reglas de producción.
- Se unificaron sprites anteriores de Doc, MAG, internos y criaturas. Los cuatro adscritos aprobados permanecen intactos.
- sprite-manifest.json y tests/sprites.test.cjs verifican dimensiones, paleta y transparencia.
- Recursos antiguos con gorra se archivaron fuera del juego.

## Ajuste de Cirugía y Medicina Interna
- Cirugía tiene una sonrisa visible y un peinado con brillo ajustado.
- Medicina Interna es una adscrita con lentes y mechón blanco.
- Correcciones realizadas sobre la cuadrícula original de 34 × 50 píxeles para conservar la congruencia con los otros adscritos.

## Sprites direccionales integrados (17 dic 2026, CDMX)
- Se integraron los 48 fotogramas de los cuatro adscritos en dist/art/staff/. Las hojas y referencias se conservan en assets/adscritos/.
- La escena de enseñanza usa pasos frontales al entrar y de espalda al salir. El adscrito del jugador llega con su sprite frontal. Las cuatro vistas están disponibles mediante PokenArt.staff.
- Medicina Interna figura como adscrita. Se mantienen los colores y la progresión existente.
- Se actualizó la caché PWA a v10 y se validan tamaño, paleta y transparencia de los fotogramas.
- Pendiente: validar visualmente en Android y ampliar los casos clínicos de las academias.

- Repositorio del proyecto https://github.com/alekseitrabajo/POKENARM. La versión jugable está publicada en Sites.

## Integración de Doc y MIP v11
- Doc Medrano usa lentes y bata dorada de subespecialista.
- Tres compañeros y el protagonista tienen variantes masculina y femenina.
- Los 108 fotogramas direccionales están disponibles en dist/art/mips/. El protagonista camina con pasos y conserva el color de academia al elegirla.
- La introducción, enseñanza, campus y gimnasio usan los nuevos sprites.
- Caché PWA v11 y pruebas de recursos actualizadas.

## Portada y campus v12
- Portada con rotulación propia amarilla y azul, dragón reducido y bordes naranjas.
- Campus sustituido por la ilustración proporcionada. Los caminos y accesos se ajustaron a los cinco edificios.
- Las partidas anteriores conservan su perfil y se reubican en el nuevo campus.
- Enseñanza y el gimnasio de Ginecología conservan sus funciones. Los otros tres servicios muestran su estado pendiente.
- Caché PWA v12. Pruebas de rutas, introducción, combate y sprites correctas.

## MIP de especialidades troncales v13
- Se crearon 32 variantes de los MIP 1 a 4, masculinas y femeninas, con batas de Cirugía, Ginecología, Pediatría y Medicina Interna.
- Cada variante tiene cuatro direcciones y tres fotogramas, organizados en cuatro hojas PNG. El juego carga el sprite de bata correspondiente a la academia.
- La vista general está en assets/mips_especialidades/vista_general.png. Se conserva la ropa blanca visible y la identidad de cada MIP.
- Se verificaron paleta, transparencia, dimensiones, rutas de carga, caché y pruebas de juego.

## Corrección de batas y enseñanza v15
- Se redibujaron las batas de las cuatro troncales con tela continua, solapas y bolsillos. Se conservaron las manos, el rostro y la ropa interior blanca visible.
- En enseñanza, los tres compañeros reciben las otras especialidades troncales cuando el protagonista elige una de ellas.
- Se separaron las posiciones del adscrito y del protagonista para evitar superposiciones.
- Se comprobó visualmente la selección de Ginecología en el navegador y se ejecutaron las pruebas automatizadas.
