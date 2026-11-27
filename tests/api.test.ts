import { describe, expect, it } from 'vitest';
import { cargarDatosCiclo, ErrorApi, type ConfigApi } from '../src/lib/api';
import cicloActivo from './fixtures/ciclo-activo.json';
import programas from './fixtures/programas-vacantes.json';
import requisitos from './fixtures/requisitos.json';
import modalidades from './fixtures/modalidades.json';

const URL_BASE = 'https://api.test/api';
const CLAVE = 'clave-super-secreta';
const TOKEN = 'token-de-prueba';

type Respuestas = Partial<Record<string, { status?: number; body: unknown }>>;

/** Servidor falso: responde según la ruta y registra las cabeceras recibidas. */
function apiFalsa(sobrescribir: Respuestas = {}) {
  const llamadas: { ruta: string; auth: string | null }[] = [];
  const respuestas: Respuestas = {
    '/Auth/login': { body: { token: TOKEN, expiration: '2026-12-01T00:00:00Z' } },
    '/Cepu/ciclo-activo/get': { body: cicloActivo },
    '/Cepu/programas-vacantes/get': { body: programas },
    '/Cepu/requisitos/get': { body: requisitos },
    '/Cepu/modalidades/get': { body: modalidades },
    ...sobrescribir,
  };
  const fetchFalso = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const ruta = url.pathname.replace('/api', '');
    llamadas.push({ ruta, auth: new Headers(init?.headers).get('Authorization') });
    const r = respuestas[ruta];
    if (!r) return new Response('no encontrado', { status: 404 });
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200 });
  }) as typeof fetch;
  const cfg: ConfigApi = { url: URL_BASE, usuario: 'usuario', clave: CLAVE, fetch: fetchFalso };
  return { cfg, llamadas };
}

describe('cargarDatosCiclo', () => {
  it('reúne los datos del ciclo activo', async () => {
    const { cfg, llamadas } = apiFalsa();
    const datos = await cargarDatosCiclo(cfg);

    expect(datos?.nombre).toBe('CICLO ORDINARIO II - 2026');
    expect(datos?.programas).toHaveLength(10);
    expect(datos?.programas[1]).toEqual({ nombre: 'Contabilidad', vacantes: 3 });
    expect(datos?.precio).toBe(600);
    expect(datos?.duracionSemanas).toBe(3);
    expect(datos?.meses).toBeNull();
    expect(datos?.cuotas).toBe(2);
    expect(datos?.requisitos).toHaveLength(2);
    expect(datos?.matricula.fin).toEqual(new Date(Date.UTC(2026, 10, 29, 12)));
    expect(llamadas.filter((l) => l.ruta !== '/Auth/login').every((l) => l.auth === `Bearer ${TOKEN}`)).toBe(true);
  });

  it('devuelve null si no hay ciclo activo', async () => {
    const { cfg } = apiFalsa({ '/Cepu/ciclo-activo/get': { body: [] } });
    expect(await cargarDatosCiclo(cfg)).toBeNull();
  });

  it('falla con ErrorApi si el login es rechazado, sin revelar la clave', async () => {
    const { cfg } = apiFalsa({ '/Auth/login': { status: 401, body: { message: 'no autorizado' } } });
    const error = await cargarDatosCiclo(cfg).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error.message).not.toContain(CLAVE);
  });

  it('falla si el login no devuelve token', async () => {
    const { cfg } = apiFalsa({ '/Auth/login': { body: {} } });
    await expect(cargarDatosCiclo(cfg)).rejects.toThrow('login sin token');
  });

  it('falla si un endpoint de datos responde con error', async () => {
    const { cfg } = apiFalsa({ '/Cepu/requisitos/get': { status: 500, body: {} } });
    await expect(cargarDatosCiclo(cfg)).rejects.toBeInstanceOf(ErrorApi);
  });

  it('falla si la fecha de fin de matrícula no se puede leer', async () => {
    const { cfg } = apiFalsa({
      '/Cepu/ciclo-activo/get': { body: [{ ...cicloActivo[0], inscriptionEndDate: '2026-11-29' }] },
    });
    await expect(cargarDatosCiclo(cfg)).rejects.toThrow('fecha de fin de matrícula');
  });

  it('omite precio y duración si modalidades no incluye el ciclo activo', async () => {
    const { cfg } = apiFalsa({ '/Cepu/modalidades/get': { body: modalidades.slice(1) } });
    const datos = await cargarDatosCiclo(cfg);
    expect(datos?.precio).toBeNull();
    expect(datos?.duracionSemanas).toBeNull();
  });
});
