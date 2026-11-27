# Landing CEPRE UNAJMA

Página de inicio del Centro Preuniversitario de la UNAJMA (`https://cepre.unajma.edu.pe`).

Es un **sitio estático** hecho con [Astro](https://astro.build). Los datos del ciclo (nombre, fechas, vacantes,
precio, cuotas y requisitos) se leen de la **API del CEPRE al compilar**. Las credenciales nunca llegan al
navegador ni a la carpeta publicada.

## ¿Qué viene de dónde?

| Dato | Origen |
|---|---|
| Nombre del ciclo, fechas de matrícula, clases y ciclo, cuotas | API `ciclo-activo` |
| Programas y vacantes | API `programas-vacantes` |
| Requisitos | API `requisitos` |
| Precio y duración | API `modalidades` |
| Áreas (A/B/C), horario de clases, montos de cuotas, pasos, video, contacto, enlaces de los botones | `src/config/sitio.ts` |
| Fotos de estudiantes | `src/assets/estudiantes/` |

Cuando termina el periodo de matrícula (`inscriptionEndDate`), el botón **Matricularme** se oculta solo en la
siguiente compilación y queda únicamente **Acceder**.

## Requisitos

- Node.js 22.23 o superior
- pnpm (`npm install -g pnpm`)

## Configuración inicial

```powershell
pnpm install
Copy-Item .env.example .env
```

Edita `.env` y completa:

```
CEPU_API_URL=https://qa-apipregrado.unajma.edu.pe/api
CEPU_API_USER=...
CEPU_API_PASSWORD=...
```

> ⚠️ `.env` **no se sube** a GitHub (está en `.gitignore`). No compartas las credenciales.

## Desarrollo

```powershell
pnpm astro dev --background
```

Abre `http://localhost:4321`. Para detenerlo: `pnpm astro dev stop`.

Pruebas: `pnpm test`.

## Opción 1: Publicar a mano (cualquier servidor)

```powershell
pnpm build
pnpm verificar
```

1. `pnpm build` consulta la API y genera la carpeta **`dist/`**. Si la API falla, la compilación se detiene con
   un mensaje y no se genera una página rota.
2. `pnpm verificar` comprueba que `dist/` no contenga credenciales.
3. Sube **el contenido** de `dist/` a la raíz del sitio `cepre.unajma.edu.pe` (Apache, Nginx, cPanel, SFTP…).

Recuerda volver a compilar y subir cuando cambien los datos en el sistema; con la opción 2 esto es automático.

## Opción 2: Publicar con GitHub (automático)

El workflow `.github/workflows/deploy.yml` compila y publica en **GitHub Pages**:

- al subir cambios a `main`,
- cada 6 horas,
- todos los días a las 00:05 (hora de Perú),
- y cuando quieras, desde **Actions → Publicar landing → Run workflow**.

### Pasos (una sola vez)

1. Crea un repositorio en GitHub y sube el proyecto:
   ```powershell
   git remote add origin https://github.com/<usuario>/<repositorio>.git
   git push -u origin main
   ```
2. En el repositorio: **Settings → Secrets and variables → Actions → New repository secret**. Crea
   `CEPU_API_URL`, `CEPU_API_USER` y `CEPU_API_PASSWORD`.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Ejecuta el workflow. El sitio queda en `https://<usuario>.github.io/<repositorio>/` (hoy:
   `https://thedenky.github.io/pruebalanding/`). El workflow detecta esa dirección solo.
5. (Cuando se quiera el dominio final) **Settings → Pages → Custom domain**: `cepre.unajma.edu.pe`, y en el DNS
   de `unajma.edu.pe` (área de TI) un registro **CNAME** `cepre` → `<usuario>.github.io`. Vuelve a ejecutar el
   workflow: la página pasa a servirse en la raíz del dominio sin cambiar código. Activa **Enforce HTTPS**.

La dirección también se puede fijar a mano al compilar con las variables `SITE_URL` y `BASE_PATH` (por defecto
`https://cepre.unajma.edu.pe` y `/`, que es lo que sirve para la publicación manual).

> GitHub desactiva las tareas programadas de un repositorio público tras **60 días sin cambios**. Si eso
> pasa, entra a **Actions → Publicar landing → Enable workflow**.

### Publicar en el servidor de la UNAJMA en lugar de GitHub Pages

Reemplaza los pasos `upload-pages-artifact` y el job `deploy` del workflow por una subida por SFTP/rsync a tu
servidor (por ejemplo con `appleboy/scp-action`) usando secretos para el host, usuario y clave SSH.

## Cambiar a la API de producción

Solo cambia los valores de `CEPU_API_URL`, `CEPU_API_USER` y `CEPU_API_PASSWORD` en `.env` y en los Secrets de
GitHub. No hay que tocar el código.

## Editar contenido

- Textos, botones, áreas, horarios, cuotas, pasos, video y contacto: `src/config/sitio.ts`.
- Fotos de estudiantes: copia imágenes `.jpg`, `.png` o `.webp` en `src/assets/estudiantes/`. La primera en
  orden alfabético es la foto principal; las demás aparecen en la galería.
- Logo: `src/assets/logo-cepre.jpg` (si consigues una versión PNG transparente, reemplázalo y ajusta las
  importaciones).

## Estructura

```
src/
  config/sitio.ts      datos editables que la API no entrega
  lib/api.ts           cliente de la API (solo se ejecuta al compilar)
  lib/ciclo.ts         áreas y estado de matrícula
  lib/formato.ts       fechas, soles y nombres
  components/          secciones de la página
  pages/index.astro    página principal
scripts/verificar-dist.mjs  revisa que dist/ no tenga credenciales
tests/                 pruebas (Vitest)
```
