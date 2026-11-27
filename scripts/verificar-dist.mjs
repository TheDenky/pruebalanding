// Revisa que la carpeta dist/ no contenga credenciales de la API ni tokens.
// Uso: node scripts/verificar-dist.mjs  (lee CEPU_API_USER y CEPU_API_PASSWORD del entorno o de .env)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXT_BINARIAS = /\.(jpe?g|png|webp|avif|gif|ico|woff2?)$/i;

function* archivos(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const ruta = join(dir, e.name);
    if (e.isDirectory()) yield* archivos(ruta);
    else if (!EXT_BINARIAS.test(e.name)) yield ruta;
  }
}

/** @returns {{archivo: string, motivo: string}[]} */
export function buscarFiltraciones(dir, secretos) {
  const hallazgos = [];
  for (const ruta of archivos(dir)) {
    const texto = readFileSync(ruta, 'utf8');
    const archivo = relative(dir, ruta);
    secretos.forEach((s, i) => {
      if (s && texto.includes(s)) hallazgos.push({ archivo, motivo: `secreto #${i + 1}` });
    });
    if (/Bearer\s+[A-Za-z0-9._-]+/.test(texto)) hallazgos.push({ archivo, motivo: 'token Bearer' });
  }
  return hallazgos;
}

function leerEnv() {
  const env = { ...process.env };
  if (existsSync('.env')) {
    for (const linea of readFileSync('.env', 'utf8').split(/\r?\n/)) {
      const i = linea.indexOf('=');
      if (i > 0 && !linea.startsWith('#')) env[linea.slice(0, i).trim()] ??= linea.slice(i + 1).trim();
    }
  }
  return env;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const env = leerEnv();
  const hallazgos = buscarFiltraciones('dist', [env.CEPU_API_USER, env.CEPU_API_PASSWORD]);
  if (hallazgos.length) {
    console.error('✗ Se encontraron posibles credenciales en dist/:');
    for (const h of hallazgos) console.error(`  - ${h.archivo}: ${h.motivo}`);
    process.exit(1);
  }
  console.log('✓ dist/ no contiene credenciales ni tokens.');
}
