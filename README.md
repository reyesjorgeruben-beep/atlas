# Atlas visual

La portada de la colección está en index.html. Música, volumen 02, se abre desde music/index.html. Las fichas admiten enlaces como music/#jazz y la fonoteca usa music/?estilo=jazz.

## Publicación

En GitHub Pages selecciona la rama main y la carpeta raíz. El archivo .nojekyll permite servir los documentos estáticos directamente. No hay compilación ni dependencias. Cada carpeta con index.html tiene su propia dirección dentro del mismo sitio.

Para añadir un volumen crea una carpeta al mismo nivel que music, usa rutas relativas e incorpora su enlace a la portada. Mantén music/atlas.css mientras la portada lo utilice.

## Edición

- music/datos.js contiene las fechas, pistas, ejemplos, definiciones y ejercicios. Conserva los identificadores al editar.
- music/atlas.js dibuja los esquemas, genera el audio didáctico localmente y gestiona la navegación.
- music/styles.webp contiene dieciséis ilustraciones en el orden de las fichas. music/cover.webp es la portada. Las miniaturas se guardan en music/obras.webp y music/obras-extra.webp, y las ocho paredes en music/antigua.webp y music/moderna.webp. Todas las ilustraciones se generaron con IA.
- En los ejercicios cada fila dura cuatro segundos. El punto prolonga el intervalo sin ataques, los dígitos indican grados de una escala y k, s, x son percusión grave, caja y ruido agudo. Son ejercicios independientes del repertorio. La búsqueda en Spotify y YouTube requiere conexión.
