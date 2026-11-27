import { describe, expect, it } from 'vitest';
import { agruparPorArea, descripcionPagina, matriculaAbierta, type Programa } from '../src/lib/ciclo';
import { sitio } from '../src/config/sitio';

const f = (d: number, m: number, y: number) => new Date(Date.UTC(y, m - 1, d, 12));

const programasQA: Programa[] = [
  'Administración de Empresas', 'Contabilidad', 'Educación Primaria Intercultural', 'Enfermería',
  'Ingeniería Agroindustrial', 'Ingeniería Ambiental', 'Ingeniería Civil', 'Ingeniería de Sistemas',
  'Matemáticas y Estadística Aplicadas', 'Psicología',
].map((nombre) => ({ nombre, vacantes: 3 }));

describe('agruparPorArea', () => {
  it('reparte las 10 carreras en las áreas A, B y C', () => {
    const grupos = agruparPorArea(programasQA, sitio.areas);
    expect(grupos.map((g) => [g.nombre, g.programas.length])).toEqual([
      ['Área A', 5],
      ['Área B', 2],
      ['Área C', 3],
    ]);
  });

  it('pone carreras sin área en "Otros programas" al final', () => {
    const grupos = agruparPorArea([...programasQA, { nombre: 'Carrera Nueva', vacantes: 4 }], sitio.areas);
    expect(grupos.at(-1)).toEqual({ nombre: 'Otros programas', programas: [{ nombre: 'Carrera Nueva', vacantes: 4 }] });
  });

  it('reconoce el área aunque falten tildes o cambien mayúsculas', () => {
    const grupos = agruparPorArea([{ nombre: 'INGENIERIA CIVIL', vacantes: 8 }], sitio.areas);
    expect(grupos).toEqual([{ nombre: 'Área A', programas: [{ nombre: 'INGENIERIA CIVIL', vacantes: 8 }] }]);
  });
});

describe('descripcionPagina', () => {
  it('anuncia matrículas abiertas solo mientras lo están', () => {
    expect(descripcionPagina('CICLO X', true, 'base')).toContain('Matrículas abiertas para el CICLO X');
    expect(descripcionPagina('CICLO X', false, 'base')).not.toContain('Matrículas abiertas');
    expect(descripcionPagina('CICLO X', false, 'base')).toContain('CICLO X');
  });
  it('usa la descripción base si no hay ciclo', () => {
    expect(descripcionPagina(null, false, 'base')).toBe('base');
  });
});

describe('matriculaAbierta', () => {
  it('sigue abierta el último día', () => {
    expect(matriculaAbierta(f(22, 12, 2026), f(22, 12, 2026))).toBe(true);
  });
  it('se cierra al día siguiente', () => {
    expect(matriculaAbierta(f(22, 12, 2026), f(23, 12, 2026))).toBe(false);
  });
  it('se considera abierta si la API no da fecha de cierre', () => {
    expect(matriculaAbierta(null, f(23, 12, 2026))).toBe(true);
  });
});
