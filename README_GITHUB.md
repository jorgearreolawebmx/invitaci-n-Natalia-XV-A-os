# Invitación de XV años · Natalia Guadalupe

Sitio estático exportado desde Weddit Studio 0.14.3. Está preparado para GitHub Pages y no necesita compilación ni dependencias de Node.

## Publicar en GitHub Pages

1. Descarga y extrae el ZIP completo.
2. Sube **el contenido de esta carpeta** al directorio raíz del repositorio (no subas solo el ZIP).
3. Conserva juntos `index.html`, `styles.css`, `script.js`, `design.js`, `design.json` y la carpeta `assets/`.
4. En GitHub abre **Settings → Pages**.
5. En **Build and deployment**, elige **Deploy from a branch**, selecciona la rama principal y la carpeta `/ (root)`, y guarda.
6. Espera a que GitHub Pages publique el cambio. La invitación usa rutas relativas, por lo que funciona en un dominio propio o en `usuario.github.io/repositorio/`.

## Archivos principales

- `index.html`: página de entrada y metadatos para móvil.
- `styles.css` y `script.js`: estilos y motor de visualización exportado.
- `design.js`: diseño que carga el navegador.
- `design.json`: copia legible del diseño para respaldos y futuras ediciones.
- `assets/`: imágenes, videos y audio utilizados por la invitación.
- `.nojekyll`: evita que GitHub Pages procese la carpeta como un sitio Jekyll.

## Vista previa local

Abre `index.html` después de extraer todos los archivos. Para entrar directamente a la invitación (sin la portada), usa `index.html?vista=invitacion`.

## Edición futura

Conserva `design.json` y el ZIP completo como respaldo de esta exportación. Para modificar objetos desde Weddit Studio, abre el proyecto editable `.xalli` correspondiente; los cambios de la web exportada se regeneran desde el editor.

## Optimización y compatibilidad

- No hay dependencias de CDN, paquetes npm ni rutas absolutas.
- Las imágenes lejanas se cargan de forma diferida mediante el exportador de Weddit Studio.
- El audio mantiene carga de metadatos hasta que el invitado activa la música.
- Los MP4 están codificados en H.264 y los recursos gráficos usan WebP/JPEG/PNG según su formato original.
- El paquete web está por debajo de 10 MB comprimido, adecuado para un repositorio estático normal.
