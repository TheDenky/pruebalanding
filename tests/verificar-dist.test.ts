import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buscarFiltraciones } from '../scripts/verificar-dist.mjs';

function carpetaCon(archivos: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'dist-'));
  for (const [ruta, contenido] of Object.entries(archivos)) {
    mkdirSync(join(dir, ruta, '..'), { recursive: true });
    writeFileSync(join(dir, ruta), contenido);
  }
  return dir;
}

describe('buscarFiltraciones', () => {
  it('no encuentra nada en un dist limpio', () => {
    const dir = carpetaCon({ 'index.html': '<h1>CEPRE</h1>', '_astro/app.js': 'console.log(1)' });
    expect(buscarFiltraciones(dir, ['usuario-secreto', 'clave-secreta'])).toEqual([]);
  });

  it('detecta un secreto dentro de un archivo anidado', () => {
    const dir = carpetaCon({ 'index.html': 'ok', '_astro/app.js': 'const c = "clave-secreta"' });
    expect(buscarFiltraciones(dir, ['usuario-secreto', 'clave-secreta'])).toEqual([
      { archivo: join('_astro', 'app.js'), motivo: 'secreto #2' },
    ]);
  });

  it('detecta un token Bearer', () => {
    const dir = carpetaCon({ 'index.html': 'Authorization: Bearer abc.def' });
    expect(buscarFiltraciones(dir, [])).toEqual([{ archivo: 'index.html', motivo: 'token Bearer' }]);
  });

  it('ignora secretos vacíos', () => {
    const dir = carpetaCon({ 'index.html': 'hola' });
    expect(buscarFiltraciones(dir, ['', undefined])).toEqual([]);
  });
});
