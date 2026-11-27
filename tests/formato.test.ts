import { describe, expect, it } from 'vitest';
import {
  claveComparacion,
  formatearFecha,
  formatearRangoFechas,
  formatearSoles,
  hoyEnLima,
  normalizarNombreCarrera,
  parsearFecha,
} from '../src/lib/formato';

const f = (d: number, m: number, y: number) => new Date(Date.UTC(y, m - 1, d, 12));

describe('parsearFecha', () => {
  it('convierte dd/MM/yyyy a fecha', () => {
    expect(parsearFecha('01/12/2026')).toEqual(f(1, 12, 2026));
  });
  it('devuelve null para formatos no esperados', () => {
    expect(parsearFecha('2026-12-01')).toBeNull();
    expect(parsearFecha('')).toBeNull();
    expect(parsearFecha(undefined)).toBeNull();
    expect(parsearFecha('31/02/2026')).toBeNull();
  });
});

describe('formatearFecha', () => {
  it('escribe día y mes en español', () => {
    expect(formatearFecha(f(4, 1, 2027))).toBe('4 de enero');
    expect(formatearFecha(f(4, 1, 2027), true)).toBe('4 de enero de 2027');
  });
});

describe('formatearRangoFechas', () => {
  it('agrupa el mes cuando coincide', () => {
    expect(formatearRangoFechas(f(1, 12, 2026), f(22, 12, 2026))).toBe('Del 1 al 22 de diciembre');
  });
  it('muestra ambos meses cuando difieren', () => {
    expect(formatearRangoFechas(f(28, 11, 2026), f(5, 12, 2026))).toBe(
      'Del 28 de noviembre al 5 de diciembre',
    );
  });
});

describe('normalizarNombreCarrera', () => {
  it('pasa a formato título respetando conectores y tildes', () => {
    expect(normalizarNombreCarrera('MATEMÁTICAS Y ESTADÍSTICA APLICADAS')).toBe(
      'Matemáticas y Estadística Aplicadas',
    );
    expect(normalizarNombreCarrera('EDUCACIÓN PRIMARIA INTERCULTURAL')).toBe(
      'Educación Primaria Intercultural',
    );
    expect(normalizarNombreCarrera('Administración de Empresas')).toBe('Administración de Empresas');
  });
});

describe('claveComparacion', () => {
  it('quita tildes, mayúsculas y espacios repetidos', () => {
    expect(claveComparacion('Ingeniería  CIVIL')).toBe('ingenieria civil');
  });
});

describe('formatearSoles', () => {
  it('usa S/ con dos decimales', () => {
    expect(formatearSoles(600)).toBe('S/ 600.00');
  });
});

describe('hoyEnLima', () => {
  it('usa la fecha de Lima (UTC-5)', () => {
    expect(hoyEnLima(new Date('2026-12-23T03:00:00Z'))).toEqual(f(22, 12, 2026));
  });
});
