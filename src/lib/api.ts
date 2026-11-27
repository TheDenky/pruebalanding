/**
 * Cliente de la API del CEPRE. Se ejecuta SOLO al compilar (nunca en el navegador):
 * las credenciales y el token no llegan a la página generada.
 */
import type { Programa } from './ciclo';
import { normalizarNombreCarrera, parsearFecha } from './formato';

export type ConfigApi = { url: string; usuario: string; clave: string; fetch?: typeof fetch };

type Rango = { inicio: Date | null; fin: Date | null };

export type DatosCiclo = {
  nombre: string;
  matricula: Rango;
  clases: Rango;
  ciclo: Rango;
  cuotas: number | null;
  duracionSemanas: number | null;
  meses: number | null;
  precio: number | null;
  programas: Programa[];
  requisitos: { nombre: string; descripcion: string }[];
};

export class ErrorApi extends Error {
  override name = 'ErrorApi';
}

type CicloApi = {
  id: string;
  name: string;
  startDate?: string;
  endDate?: string;
  inscriptionStartDate?: string;
  inscriptionEndDate?: string;
  classStartDate?: string;
  classEndDate?: string;
  feeCount?: number;
};
type ProgramaApi = { careerName: string; vacancies: number };
type RequisitoApi = { name: string; description?: string };
type ModalidadApi = { id: string; durationWeeks?: number; classMonths?: number; price?: number };

const positivo = (n: number | undefined | null) => (typeof n === 'number' && n > 0 ? n : null);

async function pedirJson<T>(f: typeof fetch, url: string, init: RequestInit, recurso: string): Promise<T> {
  let res: Response;
  try {
    res = await f(url, init);
  } catch (e) {
    throw new ErrorApi(`No se pudo conectar con la API (${recurso}): ${(e as Error).message}`);
  }
  if (!res.ok) throw new ErrorApi(`La API respondió ${res.status} en ${recurso}`);
  try {
    return (await res.json()) as T;
  } catch {
    throw new ErrorApi(`La API devolvió una respuesta no válida en ${recurso}`);
  }
}

/** Devuelve los datos del ciclo activo o `null` si no hay ninguno. Lanza ErrorApi ante cualquier fallo. */
export async function cargarDatosCiclo(cfg: ConfigApi): Promise<DatosCiclo | null> {
  const f = cfg.fetch ?? fetch;
  const base = cfg.url.replace(/\/+$/, '');

  const login = await pedirJson<{ token?: string }>(
    f,
    `${base}/Auth/login`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userName: cfg.usuario, password: cfg.clave }),
    },
    'login',
  );
  if (!login.token) throw new ErrorApi('La API respondió al login sin token');

  const init: RequestInit = { headers: { Authorization: `Bearer ${login.token}` } };
  const get = <T>(ruta: string) => pedirJson<T>(f, `${base}${ruta}`, init, ruta.split('?')[0]);

  const ciclos = await get<CicloApi[]>('/Cepu/ciclo-activo/get');
  const ciclo = Array.isArray(ciclos) ? ciclos[0] : undefined;
  if (!ciclo) return null;

  // Sin fecha de cierre legible no se puede saber cuándo ocultar "Matricularme": mejor detener el build.
  const finMatricula = parsearFecha(ciclo.inscriptionEndDate);
  if (!finMatricula) {
    throw new ErrorApi(
      `La API devolvió una fecha de fin de matrícula no válida ("${ciclo.inscriptionEndDate ?? ''}"); se esperaba dd/MM/yyyy`,
    );
  }

  const id = encodeURIComponent(ciclo.id);
  const [programas, requisitos, modalidades] = await Promise.all([
    get<ProgramaApi[]>(`/Cepu/programas-vacantes/get?applicationTermId=${id}`),
    get<RequisitoApi[]>(`/Cepu/requisitos/get?applicationTermId=${id}`),
    get<ModalidadApi[]>('/Cepu/modalidades/get'),
  ]);
  const modalidad = modalidades.find((m) => m.id === ciclo.id);

  return {
    nombre: ciclo.name.trim(),
    matricula: { inicio: parsearFecha(ciclo.inscriptionStartDate), fin: finMatricula },
    clases: { inicio: parsearFecha(ciclo.classStartDate), fin: parsearFecha(ciclo.classEndDate) },
    ciclo: { inicio: parsearFecha(ciclo.startDate), fin: parsearFecha(ciclo.endDate) },
    cuotas: positivo(ciclo.feeCount),
    duracionSemanas: positivo(modalidad?.durationWeeks),
    meses: positivo(modalidad?.classMonths),
    precio: positivo(modalidad?.price),
    programas: programas.map((p) => ({ nombre: normalizarNombreCarrera(p.careerName), vacantes: p.vacancies })),
    requisitos: requisitos.map((r) => ({ nombre: r.name.trim(), descripcion: r.description?.trim() ?? '' })),
  };
}
