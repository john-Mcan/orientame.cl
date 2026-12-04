import recursosData from '../data/recursos.json' with { type: 'json' };
import deisData from '../data/deis.json' with { type: 'json' };

export type TipoRecurso =
  | 'cesfam'
  | 'cecosf'
  | 'cosam'
  | 'hospital'
  | 'psr'
  | 'clinica-universitaria'
  | 'ong'
  | 'linea'
  | 'otro';

export type CostoRecurso = 'gratuito' | 'segun-tramo' | 'bajo' | 'variable' | 'desconocido';

export type ModalidadRecurso = 'presencial' | 'remoto' | 'hibrido';

export type CanalRecurso = 'presencial' | 'telefono' | 'web' | 'videollamada' | 'email';

export type EstadoRecurso = 'verificado' | 'requiere-revision' | 'no-disponible';

export interface FuenteRecurso {
  nombre: string;
  url?: string;
  tipo: 'oficial' | 'institucional' | 'contacto-directo' | 'otra';
  consultadoEl: string;
}

export interface Recurso {
  id: string;
  nombre: string;
  tipo: TipoRecurso;
  region?: string;
  regionSlug?: string;
  comuna?: string;
  comunaSlug?: string;
  direccion?: string;
  telefono?: string;
  telefonoMarcar?: string;
  lat?: number;
  lon?: number;
  web?: string;
  costo: CostoRecurso;
  rangoPrecio?: string;
  requisitos: string[];
  canales: CanalRecurso[];
  modalidad: ModalidadRecurso;
  pasosAcceso: string[];
  horarios?: string;
  audiencias: string[];
  notas?: string;
  estado: EstadoRecurso;
  nivel: 'A' | 'B';
  fuente: FuenteRecurso;
  verificadoPor?: string;
  verificadoEl?: string;
  proximaRevision?: string;
}

export interface ComunaPiloto {
  nombre: string;
  slug: string;
  region: string;
  regionSlug: string;
  descripcion: string;
}

export interface ComunaDirectorio {
  nombre: string;
  slug: string;
  region: string;
  regionSlug: string;
  total: number;
  resumen: string;
}

export interface RegionDirectorio {
  nombre: string;
  slug: string;
  comunas: ComunaDirectorio[];
}

interface EstablecimientoDeis {
  id: string;
  nombre: string;
  tipo: 'cosam' | 'cesfam' | 'cecosf' | 'hospital' | 'psr' | 'otro';
  region: string;
  regionSlug: string;
  comuna: string;
  comunaSlug: string;
  direccion?: string;
  telefono?: string;
  telefonoMarcar?: string;
  lat?: number;
  lon?: number;
}

const deis = deisData as {
  consultadoEl: string;
  fuenteUrl: string;
  establecimientos: EstablecimientoDeis[];
};

const ORDEN_REGIONES: readonly string[] = [
  'arica-y-parinacota',
  'tarapaca',
  'antofagasta',
  'atacama',
  'coquimbo',
  'valparaiso',
  'metropolitana',
  'ohiggins',
  'maule',
  'nuble',
  'biobio',
  'la-araucania',
  'los-rios',
  'los-lagos',
  'aysen',
  'magallanes',
];

const ORDEN_TIPO_COMUNA: Record<TipoRecurso, number> = {
  cosam: 1,
  'clinica-universitaria': 2,
  cesfam: 3,
  cecosf: 4,
  hospital: 5,
  otro: 6,
  psr: 7,
  ong: 8,
  linea: 9,
};

const PASOS_POR_TIPO_DEIS: Record<EstablecimientoDeis['tipo'], string[]> = {
  cosam: [
    'Habitualmente el ingreso a un COSAM se realiza por derivación desde tu CESFAM o consultorio de inscripción.',
    'Si necesitas confirmar requisitos, horarios o cobertura territorial, llama al centro o consulta en Salud Responde (600 360 7777).',
  ],
  cesfam: [
    'La puerta de entrada en la red pública es tu inscripción en el CESFAM correspondiente a tu domicilio o lugar de trabajo.',
    'Pide una hora médica o de salud mental en el mesón (SOME) o por los canales telefónicos de tu comuna.',
  ],
  cecosf: [
    'Atiende a la población inscrita en su sector territorial, coordinado con el CESFAM base de la comuna.',
    'Consulta en recepción o por teléfono por los horarios vigentes de ingreso y derivación a salud mental.',
  ],
  hospital: [
    'En comunas sin CESFAM, el hospital comunitario suele cumplir funciones de atención primaria; en ciudades mayores atiende especialidad por derivación o urgencias.',
    'Confirma por teléfono o en Salud Responde (600 360 7777) cómo se agenda la atención ambulatoria en este recinto.',
  ],
  psr: [
    'Las Postas de Salud Rural entregan atención primaria en localidades rurales con rondas periódicas de equipo de salud.',
    'Consulta en la posta o en Salud Responde (600 360 7777) los días de ronda médica y psicológica vigentes.',
  ],
  otro: [
    'Establecimiento especializado de la red pública; confirma requisitos de derivación directamente con el centro o desde tu CESFAM.',
  ],
};

function deisARecurso(e: EstablecimientoDeis): Recurso {
  const canales: CanalRecurso[] = e.telefono ? ['presencial', 'telefono'] : ['presencial'];
  return {
    id: e.id,
    nombre: e.nombre,
    tipo: e.tipo,
    region: e.region,
    regionSlug: e.regionSlug,
    comuna: e.comuna,
    comunaSlug: e.comunaSlug,
    direccion: e.direccion,
    telefono: e.telefono,
    telefonoMarcar: e.telefonoMarcar,
    lat: e.lat,
    lon: e.lon,
    costo: 'gratuito',
    rangoPrecio:
      'Gratuito para beneficiarios de Fonasa en todos los tramos (Copago Cero en red pública)',
    requisitos: [
      'Inscripción en la red de atención primaria o derivación según el nivel del centro',
    ],
    canales,
    modalidad: 'presencial',
    pasosAcceso: PASOS_POR_TIPO_DEIS[e.tipo],
    audiencias: ['general', 'adultos', 'jovenes', 'familias'],
    notas:
      'Establecimiento vigente según el registro oficial DEIS/MINSAL. Los horarios y la forma exacta de pedir hora pueden variar por comuna; conviene confirmarlos por teléfono o en Salud Responde (600 360 7777).',
    estado: 'requiere-revision',
    nivel: 'A',
    fuente: {
      nombre: 'Datos.gob.cl · Establecimientos de Salud Vigentes (DEIS/MINSAL)',
      url: deis.fuenteUrl,
      tipo: 'oficial',
      consultadoEl: deis.consultadoEl,
    },
  };
}

/** Comunas destacadas usadas como accesos rápidos en el menú superior. */
export const COMUNAS_PILOTO: readonly ComunaPiloto[] = [
  {
    nombre: 'Santiago',
    slug: 'santiago',
    region: 'Metropolitana',
    regionSlug: 'metropolitana',
    descripcion:
      'Establecimientos vigentes del registro oficial DEIS/MINSAL y clínicas universitarias.',
  },
  {
    nombre: 'Providencia',
    slug: 'providencia',
    region: 'Metropolitana',
    regionSlug: 'metropolitana',
    descripcion:
      'Establecimientos vigentes del registro oficial DEIS/MINSAL y clínicas universitarias.',
  },
  {
    nombre: 'Puente Alto',
    slug: 'puente-alto',
    region: 'Metropolitana',
    regionSlug: 'metropolitana',
    descripcion: 'Establecimientos vigentes del registro oficial DEIS/MINSAL.',
  },
];

/** Recursos curados (líneas nacionales, chats, fundaciones y clínicas universitarias). */
export const recursosCurados: readonly Recurso[] = recursosData as Recurso[];

/** Establecimientos públicos vigentes de todo Chile provenientes del registro DEIS/MINSAL. */
export const recursosDeis: readonly Recurso[] = deis.establecimientos.map(deisARecurso);

/** Conjunto completo de recursos del sitio (curados + red pública nacional DEIS). */
export const recursos: readonly Recurso[] = [...recursosCurados, ...recursosDeis];

export const FECHA_DEIS = deis.consultadoEl;

function resumirComuna(lista: readonly Recurso[]): string {
  const cuentas: Partial<Record<TipoRecurso, number>> = {};
  for (const r of lista) {
    cuentas[r.tipo] = (cuentas[r.tipo] ?? 0) + 1;
  }
  const partes: string[] = [];
  if (cuentas.cosam) partes.push(`${cuentas.cosam} COSAM`);
  if (cuentas.cesfam) partes.push(`${cuentas.cesfam} CESFAM`);
  if (cuentas.cecosf) partes.push(`${cuentas.cecosf} CECOSF`);
  if (cuentas['clinica-universitaria']) {
    partes.push(
      cuentas['clinica-universitaria'] === 1
        ? '1 clínica univ.'
        : `${cuentas['clinica-universitaria']} clínicas univ.`,
    );
  }
  if (cuentas.hospital) {
    partes.push(cuentas.hospital === 1 ? '1 hospital' : `${cuentas.hospital} hospitales`);
  }
  if (cuentas.psr) {
    partes.push(cuentas.psr === 1 ? '1 posta rural' : `${cuentas.psr} postas rurales`);
  }
  return partes.slice(0, 3).join(' · ') || `${lista.length} centros`;
}

// Índice por comuna (`regionSlug/comunaSlug`) precalculado una vez al importar el módulo.
const recursosPorClaveComuna = new Map<string, Recurso[]>();
for (const r of recursos) {
  if (!r.regionSlug || !r.comunaSlug) continue;
  const clave = `${r.regionSlug}/${r.comunaSlug}`;
  const lista = recursosPorClaveComuna.get(clave) ?? [];
  lista.push(r);
  recursosPorClaveComuna.set(clave, lista);
}

for (const lista of recursosPorClaveComuna.values()) {
  lista.sort((a, b) => {
    const oa = ORDEN_TIPO_COMUNA[a.tipo] ?? 99;
    const ob = ORDEN_TIPO_COMUNA[b.tipo] ?? 99;
    if (oa !== ob) return oa - ob;
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}

const mapaRegiones = new Map<string, RegionDirectorio>();
for (const [clave, lista] of recursosPorClaveComuna.entries()) {
  const primero = lista[0];
  if (!primero.region || !primero.regionSlug || !primero.comuna || !primero.comunaSlug) continue;
  const region =
    mapaRegiones.get(primero.regionSlug) ??
    ({ nombre: primero.region, slug: primero.regionSlug, comunas: [] } as RegionDirectorio);
  region.comunas.push({
    nombre: primero.comuna,
    slug: primero.comunaSlug,
    region: primero.region,
    regionSlug: primero.regionSlug,
    total: lista.length,
    resumen: resumirComuna(lista),
  });
  mapaRegiones.set(clave.split('/')[0], region);
}

export const REGIONES: readonly RegionDirectorio[] = [...mapaRegiones.values()]
  .map((reg) => ({
    ...reg,
    comunas: [...reg.comunas].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
  }))
  .sort((a, b) => {
    const ia = ORDEN_REGIONES.indexOf(a.slug);
    const ib = ORDEN_REGIONES.indexOf(b.slug);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

export const COMUNAS: readonly ComunaDirectorio[] = REGIONES.flatMap((r) => r.comunas);

export function getRecursoPorId(id: string): Recurso | undefined {
  return recursos.find((r) => r.id === id);
}

export function getRecursos(): readonly Recurso[] {
  return recursos;
}

export function getRecursosCurados(): readonly Recurso[] {
  return recursosCurados;
}

export function getRecursosNacionales(): Recurso[] {
  return recursosCurados.filter((r) => r.tipo === 'linea' || !r.comunaSlug);
}

export function getRecursosPorComuna(regionSlug: string, comunaSlug: string): Recurso[] {
  return recursosPorClaveComuna.get(`${regionSlug}/${comunaSlug}`) ?? [];
}

export function getRecursosClinicasUniversitarias(): Recurso[] {
  return recursosCurados.filter((r) => r.tipo === 'clinica-universitaria');
}

export interface FiltrosRecursos {
  comuna?: string;
  tipo?: string;
  costo?: string;
  modalidad?: string;
  /** Búsqueda libre, pensada sobre todo para escribir el nombre de una comuna o servicio. */
  texto?: string;
}

/** Sin tildes y en minúsculas: quien escribe "nunoa" tiene que encontrar Ñuñoa. */
export function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Texto sobre el que trabaja la búsqueda libre del directorio. Se escribe en la ficha como
 * `data-busqueda` para que el island filtre sin recibir el dataset completo.
 */
export function textoBusqueda(recurso: Recurso): string {
  return normalizarTexto(
    [recurso.nombre, recurso.comuna, recurso.region, recurso.direccion].filter(Boolean).join(' '),
  );
}

/**
 * Atributos de una ficha tal como quedan escritos en el HTML (`data-*`). El island de
 * filtros trabaja sobre estos valores, no sobre objetos `Recurso`, para que exista un único
 * componente de ficha renderizado en el servidor.
 */
export interface AtributosFicha {
  comuna?: string;
  tipo?: string;
  costo?: string;
  modalidad?: string;
  busqueda?: string;
}

/** Las fichas sin comuna se agrupan bajo `nacional`, que es el valor que emite `FichaRecurso`. */
export function coincideConFiltros(ficha: AtributosFicha, filtros: FiltrosRecursos): boolean {
  const comparar = (valor: string | undefined, filtro: string | undefined, comodin: string) =>
    !filtro || filtro === comodin || valor === filtro;

  const consulta = normalizarTexto(filtros.texto ?? '');
  if (consulta && !(ficha.busqueda ?? '').includes(consulta)) return false;

  return (
    comparar(ficha.comuna, filtros.comuna, 'todas') &&
    comparar(ficha.tipo, filtros.tipo, 'todos') &&
    comparar(ficha.costo, filtros.costo, 'todos') &&
    comparar(ficha.modalidad, filtros.modalidad, 'todas')
  );
}

export function atributosDe(recurso: Recurso): AtributosFicha {
  return {
    comuna: recurso.comunaSlug ?? 'nacional',
    tipo: recurso.tipo,
    costo: recurso.costo,
    modalidad: recurso.modalidad,
    busqueda: textoBusqueda(recurso),
  };
}

export function filtrarRecursos(lista: readonly Recurso[], filtros: FiltrosRecursos): Recurso[] {
  return lista.filter((recurso) => coincideConFiltros(atributosDe(recurso), filtros));
}
