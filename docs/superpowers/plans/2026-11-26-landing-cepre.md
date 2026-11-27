# Landing CEPRE UNAJMA — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing estática en Astro que muestra el ciclo activo del CEPRE desde la API (consultada al compilar), con botones Acceder/Matricularme, video guía, foto de estudiantes y contacto.

**Architecture:** Toda la lógica de datos vive en `src/lib/` como funciones puras TypeScript probadas con Vitest; el cliente de API recibe la configuración por parámetro (no lee el entorno) para poder probarse con `fetch` simulado. `src/pages/index.astro` lee los secretos con `astro:env/server`, llama a `cargarDatosCiclo()` en el frontmatter (build) y pasa los datos a componentes `.astro` sin JS de cliente salvo el modal del video.

**Tech Stack:** Astro 7.4, TypeScript estricto, Vitest, CSS con ámbito de componente, `astro:assets`, Poppins (Google Fonts), GitHub Actions + GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-26-landing-cepre-design.md`

## Global Constraints

- Idioma de la interfaz: español (`<html lang="es">`).
- `site: 'https://cepre.unajma.edu.pe'`, sin `base`; `public/CNAME` = `cepre.unajma.edu.pe`.
- Variables (secretos de servidor, nunca `PUBLIC_`): `CEPU_API_URL`, `CEPU_API_USER`, `CEPU_API_PASSWORD`. Valor de QA de `CEPU_API_URL`: `https://qa-apipregrado.unajma.edu.pe/api`.
- Matricularme → `https://sgcepre.unajma.edu.pe/postulante/inscripcion`; Acceder → `https://sgcepre.unajma.edu.pe/`.
- Video: `https://www.facebook.com/reel/896992526299945`.
- Zona horaria para "hoy": `America/Lima`.
- Colores: azul institucional `#1d3f9e` (oscuro `#132b6e`), naranja `#f7931e`, amarillo `#ffc629`; tipografía Poppins.
- Ninguna credencial ni token en el repo ni en `dist/`.
- Fallo de API (red, HTTP ≠ 2xx, JSON inválido) → excepción → build falla. Ciclo activo vacío → build OK con estado "sin ciclo".

## Review Focus

- Fecha de API con formato inesperado (p. ej. `2026-12-01` o vacía) → `parsearFecha` devuelve `null`, el dato se omite y el build no se rompe.
- Día exacto de cierre (`hoy === inscriptionEndDate`) → matrícula sigue **abierta** ese día; se cierra desde el día siguiente.
- Carrera nueva sin área o con nombre en mayúsculas/sin tildes distintas → aparece en "Otros programas" o en su área por comparación normalizada (sin tildes, minúsculas).
- `modalidades` sin ítem que coincida con el ciclo activo, o `durationWeeks: 0` → duración/precio se omiten.
- Login responde 200 pero sin `token` → error claro ("login sin token"), build falla.

---

### Task 1: Base del proyecto (git, Vitest, config, assets)

**Files:**
- Create: `.env.example`, `.env` (local, ignorado), `public/CNAME`, `vitest.config.ts`, `src/assets/logo-cepre.jpg`, `src/assets/estudiantes/grupo-estudiantes.jpg`
- Modify: `astro.config.mjs`, `package.json` (scripts `test`, devDependency `vitest`), `.gitignore` (añadir `.env.*` excepto `.env.example`)
- Delete: `src/components/Welcome.astro`, `src/assets/astro.svg`, `src/assets/background.svg`

- [ ] `git init -b main`; `pnpm add -D vitest`; script `"test": "vitest run"`.
- [ ] `astro.config.mjs`: `site`, y `env.schema` con los tres secretos `envField.string({ context: 'server', access: 'secret' })`.
- [ ] Copiar logo (`2.jpg`) y foto (`3.jpg`) del usuario a las rutas indicadas.
- [ ] `.env` con valores de QA leídos de la colección Postman del usuario (sin mostrarlos en chat). `.env.example` con claves vacías y URL de QA.
- [ ] Verificar: `pnpm test` (sin tests → "No test files found", aceptable) y `git status` no lista `.env`.
- [ ] Commit `chore: configurar proyecto base`.

### Task 2: Utilidades de formato (`src/lib/formato.ts`)

**Interfaces — Produces:**
- `parsearFecha(texto: string | null | undefined): Date | null` — acepta `dd/MM/yyyy`; devuelve fecha UTC a mediodía; `null` si no coincide.
- `formatearFecha(fecha: Date, conAnio?: boolean): string` — `"1 de diciembre"` / `"1 de diciembre de 2026"` (es-PE, UTC).
- `formatearRangoFechas(inicio: Date, fin: Date): string` — mismo mes: `"Del 1 al 22 de diciembre"`; distinto: `"Del 28 de noviembre al 5 de diciembre"`.
- `normalizarNombreCarrera(nombre: string): string` — título, conectores `de, del, y, e, la, las, los, en` en minúscula salvo la primera palabra, conserva tildes.
- `claveComparacion(texto: string): string` — minúsculas, sin tildes (NFD), espacios colapsados.
- `formatearSoles(monto: number): string` — `"S/ 600.00"`.
- `hoyEnLima(ahora?: Date): Date` — fecha (UTC mediodía) del día actual en America/Lima.

- [ ] Tests `tests/formato.test.ts`:
  - `parsearFecha('01/12/2026')` → `2026-12-01`; `parsearFecha('2026-12-01')`, `''`, `undefined` → `null`.
  - `formatearRangoFechas(01/12/2026, 22/12/2026)` → `'Del 1 al 22 de diciembre'`.
  - `normalizarNombreCarrera('MATEMÁTICAS Y ESTADÍSTICA APLICADAS')` → `'Matemáticas y Estadística Aplicadas'`; `'EDUCACIÓN PRIMARIA INTERCULTURAL'` → `'Educación Primaria Intercultural'`.
  - `claveComparacion('Ingeniería  CIVIL')` → `'ingenieria civil'`.
  - `formatearSoles(600)` → `'S/ 600.00'`.
  - `hoyEnLima(new Date('2026-12-23T03:00:00Z'))` → 22/12/2026 (Lima UTC-5).
- [ ] Ejecutar → falla; implementar; ejecutar → pasa. Commit `feat: utilidades de formato`.

### Task 3: Configuración del sitio y lógica de dominio

**Files:** Create `src/config/sitio.ts`, `src/lib/ciclo.ts`, `tests/ciclo.test.ts`

**Interfaces — Produces:**
- `sitio` (export const) con: `urls.{matricularme, acceder}`, `lema`, `areas: { nombre: string; carreras: string[] }[]` (A/B/C del spec), `horarioClases`, `cuotas?: { pagoEnCuotas: number; detalle: string[] }` (S/ 650; `['1.ª cuota S/ 500', '2.ª cuota S/ 150']`), `pasos: string[]`, `video.{url, embedUrl}`, `contacto.{direccion, referencia, telefonos: string[], correo, web, atencion: string[], tiktok.{usuario,url}, facebook.{nombre,url}}`, `fotoDestacada?: string`.
- `agruparPorArea(programas: Programa[], areas: Area[]): { nombre: string; programas: Programa[] }[]` — orden de `areas`; sin área → grupo `'Otros programas'` al final; grupos vacíos omitidos.
- `matriculaAbierta(fin: Date | null, hoy: Date): boolean` — `true` si `fin` es `null` o `hoy <= fin`.
- Tipo `Programa = { nombre: string; vacantes: number }`.

- [ ] Tests: agrupación con las 10 carreras de QA da A(5)/B(2)/C(3); `'CARRERA NUEVA'` → `'Otros programas'`; `'INGENIERIA CIVIL'` (sin tilde) → Área A; `matriculaAbierta(22/12, 22/12)` → `true`; `(22/12, 23/12)` → `false`; `(null, x)` → `true`.
- [ ] Fallar → implementar → pasar. Commit `feat: configuración y lógica de ciclo`.

### Task 4: Cliente de API (`src/lib/api.ts`)

**Interfaces:**
- Consumes: `parsearFecha`, `normalizarNombreCarrera` (Task 2).
- Produces:
  - `type ConfigApi = { url: string; usuario: string; clave: string; fetch?: typeof fetch }`
  - `type DatosCiclo = { nombre: string; matricula: { inicio: Date | null; fin: Date | null }; clases: { inicio: Date | null; fin: Date | null }; ciclo: { inicio: Date | null; fin: Date | null }; cuotas: number | null; duracionSemanas: number | null; meses: number | null; precio: number | null; programas: Programa[]; requisitos: { nombre: string; descripcion: string }[] }`
  - `cargarDatosCiclo(cfg: ConfigApi): Promise<DatosCiclo | null>` — `null` = sin ciclo activo.
  - `class ErrorApi extends Error`.

Flujo: `POST {url}/Auth/login` `{userName, password}` → `token`; `GET /Cepu/ciclo-activo/get` → `[0]`; en paralelo `programas-vacantes`, `requisitos` (con `applicationTermId`) y `modalidades` (filtrar por `id`). `0` en duración/meses → `null`. Mensajes de error sin incluir credenciales ni token.

- [ ] Tests con `fetch` simulado (`tests/api.test.ts`) usando las respuestas reales de QA del 2026-11-26 como fixtures (`tests/fixtures/*.json`):
  - camino feliz → `nombre === 'CICLO ORDINARIO II - 2026'`, `programas.length === 10`, `precio === 600`, `duracionSemanas === 3`, `cuotas === 2`, `requisitos.length === 2`, envía `Authorization: Bearer <token>`.
  - `ciclo-activo` `[]` → `null`.
  - login 401 → rechaza con `ErrorApi`; mensaje no contiene la clave.
  - login 200 sin `token` → `ErrorApi` con `'login sin token'`.
  - `modalidades` sin coincidencia → `precio === null`, `duracionSemanas === null`.
- [ ] Fallar → implementar → pasar. Commit `feat: cliente de API CEPU`.

### Task 5: Layout, componentes y página

**Files:** Modify `src/layouts/Layout.astro`, `src/pages/index.astro`; Create `src/components/{Encabezado,Hero,Programas,Costos,Requisitos,VideoGuia,Estudiantes,Contacto}.astro`, `src/styles/global.css`.

**Interfaces — Consumes:** `cargarDatosCiclo`, `agruparPorArea`, `matriculaAbierta`, `hoyEnLima`, `formatear*`, `sitio`; `getSecret`/imports de `astro:env/server`.

- [ ] `Layout.astro`: `lang="es"`, Poppins, título/description/OG (imagen = logo procesado), canonical, favicon desde el logo.
- [ ] `index.astro`: carga datos; `mostrarMatricula = datos !== null && matriculaAbierta(datos.matricula.fin, hoyEnLima())`; pasa `mostrarMatricula` a Encabezado y Hero (el botón no se renderiza si es `false`). Sin ciclo → Hero muestra "Pronto anunciaremos el próximo ciclo" y se omiten Programas/Costos/Requisitos.
- [ ] Logo sobre placa blanca redondeada; foto con `<Image>` / `<Picture>` (avif/webp, `widths`).
- [ ] `VideoGuia`: `<dialog>` nativo; iframe (`embedUrl`) insertado al abrir y removido al cerrar; cerrar con Esc/backdrop; foco vuelve al botón; enlace "Ábrelo en Facebook" siempre visible. Botón del hero con `data-abrir-video`.
- [ ] Contacto: `https://wa.me/51912757826` etc.
- [ ] Mobile-first; verificar a 375 px y 1280 px.
- [ ] Verificar: `pnpm build` termina OK con QA; `astro dev --background` y revisar en navegador. Commit `feat: landing del ciclo activo`.

### Task 6: Publicación (GitHub Actions + README)

**Files:** Create `.github/workflows/deploy.yml`, `scripts/verificar-dist.mjs`; Modify `README.md`, `package.json` (script `verificar`).

- [ ] Workflow: `on: push (main)`, `workflow_dispatch`, `schedule: ['0 */6 * * *', '5 5 * * *']` (00:05 Lima = 05:05 UTC). Jobs: checkout, pnpm/action-setup, setup-node 22, `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm build` con `env` desde `secrets.*`, `pnpm verificar`, `actions/upload-pages-artifact` (dist), `actions/deploy-pages`. Permisos `pages: write`, `id-token: write`.
- [ ] `verificar-dist.mjs`: recorre `dist/` y falla si algún archivo contiene `CEPU_API_USER`, `CEPU_API_PASSWORD` (valores del entorno) o la palabra `Bearer `.
- [ ] README en español: requisitos, `.env`, desarrollo, build manual + subir `dist/`, GitHub (crear repo, Secrets, activar Pages con "GitHub Actions", dominio `cepre.unajma.edu.pe` + registro DNS CNAME a `<usuario>.github.io`), recompilar a mano, aviso de 60 días, cambiar a API de producción, editar `src/config/sitio.ts`, añadir fotos.
- [ ] Verificar: `pnpm build && pnpm verificar` → OK. Commit `ci: publicación automática y documentación`.
