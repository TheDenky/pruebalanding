const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const CONECTORES = new Set(['de', 'del', 'y', 'e', 'la', 'las', 'los', 'en']);

/** Convierte "dd/MM/yyyy" en una fecha (UTC, mediodía). Devuelve null si no es válida. */
export function parsearFecha(texto: string | null | undefined): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto?.trim() ?? '');
  if (!m) return null;
  const [d, mes, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(Date.UTC(a, mes - 1, d, 12));
  if (fecha.getUTCDate() !== d || fecha.getUTCMonth() !== mes - 1) return null;
  return fecha;
}

export function formatearFecha(fecha: Date, conAnio = false): string {
  const base = `${fecha.getUTCDate()} de ${MESES[fecha.getUTCMonth()]}`;
  return conAnio ? `${base} de ${fecha.getUTCFullYear()}` : base;
}

export function formatearRangoFechas(inicio: Date, fin: Date): string {
  const mismoMes =
    inicio.getUTCMonth() === fin.getUTCMonth() && inicio.getUTCFullYear() === fin.getUTCFullYear();
  const desde = mismoMes ? String(inicio.getUTCDate()) : formatearFecha(inicio);
  return `Del ${desde} al ${formatearFecha(fin)}`;
}

export function normalizarNombreCarrera(nombre: string): string {
  return nombre
    .trim()
    .toLocaleLowerCase('es')
    .split(/\s+/)
    .map((p, i) => (i > 0 && CONECTORES.has(p) ? p : p.charAt(0).toLocaleUpperCase('es') + p.slice(1)))
    .join(' ');
}

export function claveComparacion(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatearSoles(monto: number): string {
  return `S/ ${monto.toFixed(2)}`;
}

/** Fecha de hoy en Lima (UTC-5, sin horario de verano), como fecha UTC a mediodía. */
export function hoyEnLima(ahora: Date = new Date()): Date {
  const lima = new Date(ahora.getTime() - 5 * 60 * 60 * 1000);
  return new Date(Date.UTC(lima.getUTCFullYear(), lima.getUTCMonth(), lima.getUTCDate(), 12));
}
