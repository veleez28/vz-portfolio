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

## Panel de admin
Entra en `/admin` con tu correo y tu contraseña. Desde ahí añades, editas y borras trabajos, categorías, «Mi historia» y la trayectoria; cada cambio se guarda en este repositorio y Cloudflare publica la web sola.

Variables en Cloudflare (proyecto vz-portfolio → Settings → Variables and Secrets, tipo *Secret*):
- `GITHUB_TOKEN`: token de GitHub (fine-grained) solo para este repositorio, con permiso **Contents: Read and write**.
- `ADMIN_PASSWORD`: la contraseña del panel.
- `ADMIN_EMAIL` (opcional): el correo para entrar. Por defecto, pablovelez.creative@gmail.com.
