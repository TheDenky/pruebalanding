# Landing del CEPRE UNAJMA — Documento de diseño

Fecha: 2026-11-26 · Proyecto: `certain-chroma` (Astro 7, pnpm)

## 1. Intención

Una landing enfocada en que el postulante **se matricule** en el ciclo vigente del Centro Preuniversitario de la Universidad Nacional José María Arguedas (UNAJMA, Andahuaylas, Apurímac). Público: postulantes (escolares y egresados) y sus familias, mayoritariamente desde celular.

Hoy el sitio `cepreunajma.com` tiene fechas y vacantes escritas a mano que quedan desactualizadas (muestra agosto 2026 mientras el sistema ya va en otro ciclo). La nueva landing toma esos datos de la **API oficial** del sistema académico, para que la web siempre refleje lo que está cargado en el sistema.

## 2. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Mostrar en la sección principal los botones **"Acceder"** y **"Matricularme"**.
- Mostrar **todo lo que entrega la API** del ciclo activo: nombre, fechas, duración, precio, cuotas, programas con vacantes y requisitos.
- Opción visible para **ver el video guía** de preinscripción/matrícula.
- Espacio para **fotos de estudiantes**.
- Publicable de dos formas: desde **GitHub** (recompilación automática) y **manual** (`pnpm build` → subir `dist/`).

**No-objetivos (por ahora)**
- No replica todo `cepreunajma.com`: quedan fuera resultados, comunicados, nosotros/misión/visión, equipo, testimonios y la lista de ciclos.
- No usa el endpoint de **resultados de exámenes** (`/Cepu/resultados/get`).
- Sin login, formularios ni backend propio.

**Anti-objetivos (sería un fracaso aunque "funcione")**
- Que las **credenciales de la API** lleguen al navegador, al repositorio o a `dist/`.
- Que se publique una página con datos vacíos o rotos porque la API falló.
- Escribir a mano datos que la API ya entrega (se vuelven a desactualizar).
- Que sea lenta o difícil de leer en un celular de gama media con datos móviles.

## 3. Restricciones

- **API** (QA hoy): `https://qa-apipregrado.unajma.edu.pe/api`. Requiere `POST /Auth/login` con `{ userName, password }` → `{ token, expiration }`, luego `Authorization: Bearer <token>`. **No permite CORS**: no se puede llamar desde el navegador. Producción tendrá otra URL base y otras credenciales.
- Proyecto Astro 7 recién creado (plantilla base, sin integraciones). Node ≥ 22, pnpm.
- El dev server se inicia con `astro dev --background` (regla del proyecto, `AGENTS.md`).
- El proyecto aún no es un repositorio git; se subirá a GitHub.

## 4. Enfoques considerados

| Enfoque | Cómo | A favor | En contra |
|---|---|---|---|
| **A. Estático + recompilación (elegido)** | Astro consulta la API **al compilar** y genera HTML puro. GitHub Actions recompila cada 6 h y a demanda. | Credenciales solo en el entorno de build; sin servidor expuesto; hosting gratis/cualquiera; muy rápido. | Los cambios de la API tardan hasta la próxima recompilación. |
| B. SSR con caché | Adaptador Node/Vercel; el servidor consulta la API por visita, con caché. | Datos siempre al día. | Requiere hosting con Node; más piezas; si la API cae, cae la página. |
| C. Llamada desde el navegador | `fetch` en el cliente. | — | **Descartado**: expone credenciales y la API no permite CORS. |

**Elegido: A**, por el usuario. Los datos de un ciclo cambian pocas veces al día y A es el más seguro y simple de publicar.

## 5. Datos: qué viene de la API y qué de configuración

### 5.1 De la API (fuente de verdad, nunca se escriben a mano)

| Dato en la web | Endpoint | Campo(s) |
|---|---|---|
| Nombre del ciclo | `GET /Cepu/ciclo-activo/get` | `name` |
| Periodo de matrículas | `ciclo-activo` | `inscriptionStartDate`, `inscriptionEndDate` |
| Inicio y fin de clases | `ciclo-activo` | `classStartDate`, `classEndDate` |
| Inicio y fin del ciclo | `ciclo-activo` | `startDate`, `endDate` |
| Número de cuotas | `ciclo-activo` | `feeCount` |
| Duración | `GET /Cepu/modalidades/get` (ítem con `id` = id del ciclo activo) | `durationWeeks`, `classMonths` |
| Precio | `modalidades` | `price` |
| Programas y vacantes | `GET /Cepu/programas-vacantes/get?applicationTermId=<id>` | `careerName`, `vacancies` |
| Requisitos | `GET /Cepu/requisitos/get?applicationTermId=<id>` | `name`, `description` |

Notas de forma (observadas en QA el 2026-11-26):
- `ciclo-activo` devuelve un **arreglo**; se usa el primer elemento. Si viene vacío → no hay ciclo activo (ver 5.3).
- Las fechas vienen como texto `dd/MM/yyyy`; se muestran en español ("01 de diciembre", "4 de enero").
- El `applicationTermId` se toma del `id` de `ciclo-activo`; **no se fija en el código**.
- Los nombres de carrera llegan con mayúsculas inconsistentes ("CONTABILIDAD" vs "Administración de Empresas"); se muestran normalizados a formato título respetando tildes y conectores ("de", "y").
- `modalidades` devuelve varios ciclos (incluidos ciclos de prueba); solo se usa el que coincide con el ciclo activo. Si no hay coincidencia, se omiten duración y precio (no se inventan).
- `durationWeeks`/`classMonths` en 0 se tratan como "sin dato" y no se muestran.

### 5.2 De configuración (`src/config/sitio.ts`, editable sin tocar el diseño)

Datos que la API **no** entrega, con los valores del afiche del Ciclo Intensivo 2027 y del sitio actual:

- **URLs**: Matricularme → `https://sgcepre.unajma.edu.pe/postulante/inscripcion`; Acceder → `https://sgcepre.unajma.edu.pe/`.
- **Lema**: "Ingresa a la UNAJMA a través del CEPRE".
- **Áreas** (mapa carrera → área, comparando nombres normalizados):
  - Área A: Ingeniería Civil, Ingeniería Agroindustrial, Ingeniería de Sistemas, Ingeniería Ambiental, Matemáticas y Estadística Aplicadas.
  - Área B: Enfermería, Psicología.
  - Área C: Administración de Empresas, Contabilidad, Educación Primaria Intercultural.
  - Carrera de la API sin área asignada → grupo **"Otros programas"** (nunca se oculta).
- **Horario de clases**: lunes a viernes, 7:00 a. m. – 1:00 p. m.
- **Cuotas**: montos opcionales (p. ej. pago único S/ 600 o en cuotas S/ 650: 1.ª S/ 500, 2.ª S/ 150). Si no se configuran, solo se muestra "hasta N cuotas" con `feeCount`.
- **Pasos para matricularse** (texto del sitio actual: pago en caja de la sede administrativa, requisitos, ver video, registrarse en el sistema, recoger carné).
- **Video guía**: reel de Facebook `https://www.facebook.com/reel/896992526299945` (con enlace de respaldo "Ábrelo en Facebook").
- **Contacto**: Av. Sol Naciente – Totoral (Ref. altura del Óvalo del Niño); WhatsApp/teléfonos 912 757 826 y 922 803 833; atención lunes a viernes 08:00 a. m. – 01:00 p. m. y 02:00 p. m. – 04:30 p. m.; web `cepre.unajma.edu.pe`; TikTok `Cepre.Unajma`; Facebook `Cepre Unajma`; correo `cepre@unajma.edu.pe`.

### 5.3 Fallos de la API al compilar

- Si el login o cualquier endpoint falla (red, 401, 5xx, JSON inválido) → **la compilación termina con error** y un mensaje claro. El sitio ya publicado se queda con la versión anterior; nunca se publica una página vacía.
- Si la API responde bien pero **no hay ciclo activo** (arreglo vacío) → la compilación termina bien y la página muestra "Pronto anunciaremos el próximo ciclo", manteniendo botones, video, fotos y contacto.
- Lista de requisitos o programas vacía → la sección se oculta.

## 6. Página

Una sola página (`/`), en español, con la identidad visual del afiche y del sitio actual: azul institucional intenso, acentos naranja/amarillo, tipografía Poppins, logos CEPRE y UNAJMA.

```
┌ Barra: logo CEPRE · UNAJMA ──────────── [Acceder] [Matricularme] ┐
│ HERO: nombre del ciclo (API)            │  foto de estudiante     │
│  "Ingresa a la UNAJMA a través del CEPRE"                         │
│  [Matricularme]  [Acceder]  ▶ Ver cómo preinscribirme            │
│  chips: Matrículas (API) · Inicio de clases (API) · Duración (API)│
├ PROGRAMAS Y VACANTES (API, agrupado por Área) ───────────────────┤
├ COSTOS (precio API + cuotas) · HORARIO DE CLASES (config) ───────┤
├ REQUISITOS (API) · PASOS PARA MATRICULARTE (config) ─────────────┤
├ VIDEO GUÍA (ventana emergente con el reel) ──────────────────────┤
├ NUESTROS ESTUDIANTES (galería) ──────────────────────────────────┤
└ CONTACTO: dirección, horarios, WhatsApp, redes, web ─────────────┘
```

- **Botones**: "Matricularme" es el principal (naranja); "Acceder" secundario. Ambos aparecen en el hero y en la barra. Abren en la misma pestaña.
- **Video**: botón "Ver cómo preinscribirme" en el hero y sección propia; abre una ventana modal accesible (cierra con Esc/clic fuera, el foco vuelve al botón) con el iframe del reel cargado **solo al abrir**. Siempre visible el enlace "Ábrelo en Facebook".
- **Fotos de estudiantes**: se leen automáticamente de `src/assets/estudiantes/` (jpg/png/webp), optimizadas por Astro (`astro:assets`). Una foto destacada en el hero (la primera por orden alfabético, o la que se indique en configuración) y el resto en galería. Foto entregada por el usuario: grupo de estudiantes con polos del CEPRE frente al local (2000×1333) → `src/assets/estudiantes/grupo-estudiantes.jpg`, usada como foto destacada y primera de la galería.
- **Logo**: "El CEPRE de la UNAJMA" entregado por el usuario (JPG 881×648, fondo blanco) → `src/assets/logo-cepre.jpg`. Al no tener transparencia, se muestra sobre una "placa" blanca redondeada en la barra y el pie, en lugar de directamente sobre el fondo azul. Sirve también para el favicon y la imagen Open Graph.
- **WhatsApp**: los números enlazan a `https://wa.me/51<número>`.
- **Responsive**: diseño pensado primero para celular.
- **SEO básico**: título, descripción y Open Graph con el nombre del ciclo; URLs canónicas sobre `https://cepre.unajma.edu.pe`.

## 7. Seguridad

- Credenciales en variables de entorno **solo de build**: `CEPU_API_URL`, `CEPU_API_USER`, `CEPU_API_PASSWORD`. Se leen con `astro:env` como secretos de servidor (o `import.meta.env` en código de build), nunca con prefijo `PUBLIC_`.
- `.env` en `.gitignore`; se incluye `.env.example` sin valores.
- En GitHub, se guardan como **Repository Secrets**.
- El token se usa solo durante el build; no se escribe en disco ni en `dist/`. Tras compilar, se verifica que `dist/` no contenga el usuario, la contraseña ni el token.
- El archivo de Postman (con la contraseña en texto plano) **no** se copia al proyecto.

## 8. Publicación

- **Manual**: `pnpm install` → crear `.env` → `pnpm build` → subir el contenido de `dist/` a cualquier hosting estático (Apache/Nginx de la universidad, cPanel, Netlify drag-and-drop, etc.).
- **GitHub**: workflow `.github/workflows/deploy.yml` que se ejecuta en push a `main`, cada 6 horas (cron) y manualmente (`workflow_dispatch`); instala, compila con los secretos y publica. Destino por defecto: **GitHub Pages**; el workflow deja documentado cómo cambiarlo a otro destino (p. ej. subir por SFTP al servidor de la UNAJMA).
- `README.md` con ambos procedimientos, paso a paso, en español.

## 9. Decisiones del usuario

- Enfoque A (estático + recompilación).
- Versión enfocada (no reemplazo completo del sitio).
- Usar los datos del afiche del Ciclo Intensivo 2027 para lo que la API no entrega; todo lo que entrega la API debe reflejarse en la web.
- URL de "Matricularme": `https://sgcepre.unajma.edu.pe/postulante/inscripcion`.
- **API**: por ahora se usa la de **QA** (también para publicar); el usuario enviará luego la URL y credenciales de producción, que solo requieren cambiar las variables de entorno/Secrets.
- **Dominio**: la landing vivirá en `https://cepre.unajma.edu.pe` (raíz del dominio). Astro se configura con `site: 'https://cepre.unajma.edu.pe'` y sin `base`; el mismo `dist/` sirve para GitHub Pages con dominio propio (archivo `public/CNAME`) y para subida manual.
- **Matrículas cerradas**: si la fecha de compilación (zona horaria America/Lima) es posterior a `inscriptionEndDate`, el botón "Matricularme" **se oculta** en todo el sitio (barra, hero y secciones) y solo se muestra "Acceder". Como el sitio es estático, el cambio se aplica en la siguiente recompilación; el workflow además compila a las 00:05 hora de Perú para que el cambio sea puntual.
- Código en GitHub y publicable también con build manual.

## 10. Decisiones tomadas por el diseñador (corregibles)

- Recompilación cada 6 h; fallo de API = build fallido.
- GitHub Pages como destino automático por defecto.
- Configuración en un archivo TypeScript (`src/config/sitio.ts`).
- Normalización de nombres de carrera y grupo "Otros programas".
- Video en ventana modal con carga diferida.
- **Costos**: el precio de la API es el "Pago único" y es el que se muestra siempre. Los montos de cuotas de la configuración se muestran como "En cuotas"; si la configuración incluye un pago único distinto del `price` de la API, se usa el de la API y el build muestra una advertencia.
- **Recompilación programada**: GitHub desactiva los workflows con `cron` en repos públicos tras 60 días sin actividad. El README lo explica y el workflow puede reactivarse con un clic; además el workflow manual (`workflow_dispatch`) siempre está disponible.

## 11. Pendiente / a criterio del constructor

- **Pendiente del usuario**: URL y credenciales de **producción** de la API (hoy QA); apuntar el DNS de `cepre.unajma.edu.pe` al hosting elegido; más fotos de estudiantes (opcional); logo en PNG con transparencia (opcional, mejora el resultado).
- **A criterio del constructor**: estructura de componentes, estilos (CSS de Astro o Tailwind), animaciones sutiles, tipo de galería (cuadrícula o carrusel), pruebas para el cliente de la API y el formateo de fechas/nombres.
