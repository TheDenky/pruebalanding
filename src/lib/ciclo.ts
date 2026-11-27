import { claveComparacion } from './formato';

export type Programa = { nombre: string; vacantes: number };
export type Area = { nombre: string; carreras: string[] };
export type GrupoArea = { nombre: string; programas: Programa[] };

export const GRUPO_SIN_AREA = 'Otros programas';

/** Agrupa los programas según las áreas configuradas; los que no tienen área van al final. */
export function agruparPorArea(programas: Programa[], areas: Area[]): GrupoArea[] {
  const areaDe = new Map<string, string>();
  for (const area of areas) {
    for (const carrera of area.carreras) areaDe.set(claveComparacion(carrera), area.nombre);
  }

  const grupos: GrupoArea[] = [...areas.map((a) => ({ nombre: a.nombre, programas: [] as Programa[] })),
    { nombre: GRUPO_SIN_AREA, programas: [] }];
  for (const p of programas) {
    const nombreArea = areaDe.get(claveComparacion(p.nombre)) ?? GRUPO_SIN_AREA;
    grupos.find((g) => g.nombre === nombreArea)!.programas.push(p);
  }
  return grupos.filter((g) => g.programas.length > 0);
}

/** Descripción para buscadores y vistas previas al compartir el enlace. */
export function descripcionPagina(nombreCiclo: string | null, abierta: boolean, base: string): string {
  if (!nombreCiclo) return base;
  return abierta
    ? `Matrículas abiertas para el ${nombreCiclo}. Vacantes, costos, requisitos y video guía de preinscripción del CEPRE UNAJMA.`
    : `${nombreCiclo}: vacantes, costos y requisitos del CEPRE UNAJMA. Ingresa al sistema con tu cuenta.`;
}

/** La matrícula sigue abierta hasta el último día inclusive. */
export function matriculaAbierta(fin: Date | null, hoy: Date): boolean {
  return fin === null || hoy.getTime() <= fin.getTime();
}
