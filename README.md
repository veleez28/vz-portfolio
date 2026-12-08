# Pablo Vélez · VZ Studio

Portfolio de Pablo Vélez (VZ Studio): ropa personalizada, prendas para videojuegos, modelado 3D y branding.

## Cómo está montado
- `index.html`: la web (diseño negro y beige).
- `data/content.json`: los trabajos, categorías, «Mi historia» y la trayectoria.
- `img/works/`: las imágenes de los trabajos.
- `img/`: logos e iconos de VZ Studio.
- `manifest.webmanifest` y `sw.js`: para instalar la web como app en móvil, tablet y PC con el icono propio.

Se publica en Cloudflare Pages conectando este repositorio (sin comando de build; carpeta de salida: la raíz).
Cada cambio que se sube a `main` se publica solo.
