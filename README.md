# Atlas visual

La portada de la colección está en index.html. Música, volumen 02, se abre desde music/index.html. Las fichas admiten enlaces como music/#jazz. Los antiguos enlaces a la fonoteca (music/?estilo=jazz) redirigen a la ficha correspondiente.

## Publicación

En GitHub Pages selecciona la rama main y la carpeta raíz. El archivo .nojekyll permite servir los documentos estáticos directamente. No hay compilación ni dependencias. Cada carpeta con index.html tiene su propia dirección dentro del mismo sitio.

Para añadir un volumen crea una carpeta al mismo nivel que music, usa rutas relativas e incorpora su enlace a la portada. Mantén music/atlas.css mientras la portada lo utilice.

## Edición

- music/datos.js contiene las fechas, pistas, ejemplos, definiciones y ejercicios. Conserva los identificadores al editar.
- music/atlas.js dibuja los esquemas, combina el audio muestreado y la percusión didáctica localmente y gestiona la navegación.
- Sobre cada muro se muestran instrumentos y voces habituales. Los grabados de instrumentos (music/instrumentos-a.png y music/instrumentos-b.png) se agrupan a la izquierda; las dieciséis escenas de reproducción (music/escena-*.png) se colorean de forma gradual con un tono suave de fondo y acentos más intensos en instrumentos y voces conforme avanza la escucha. El reproductor alterna reproducción y pausa; al aislar una pista, la mezcla atenúa las restantes.
- music/styles.webp contiene dieciséis ilustraciones en el orden de las fichas. music/cover.webp es la portada. Las miniaturas se guardan en music/obras.webp y music/obras-extra.webp, y las ocho paredes en music/antigua.webp y music/moderna.webp. Todas las ilustraciones se generaron con IA.
- En los ejercicios cada fila dura cuatro segundos. El punto prolonga el intervalo sin ataques, los dígitos indican grados de una escala y k, s, x son percusión grave, caja y ruido agudo. Son ejercicios independientes del repertorio. La búsqueda en Spotify y YouTube requiere conexión.

## Audio muestreado

Los ejercicios conservan sus propios patrones rítmicos y grados de escala, con registros, articulaciones y programas MIDI elegidos por pista. Trece archivos MP3 de descarga bajo demanda en music/audio contienen tres pistas mono consecutivas de 16 segundos; las pistas de percusión se generan como antes. El aislamiento sigue funcionando y no requiere cargar archivos de audio cuando se aísla solo percusión. Los otros tres estilos usan únicamente percusión.

Para regenerar los instrumentos: desde music ejecuta `python tools/render_audio.py --soundfont /usr/share/sounds/sf2/TimGM6mb.sf2`. Se requieren Python con numpy, Node.js, libfluidsynth y FFmpeg. Consulta music/audio/CREDITOS.txt para la atribución y la licencia del SoundFont. No se incluyen grabaciones comerciales ni interpretaciones de las obras del muro.
