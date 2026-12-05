// Registro de fuentes verificables.
//
// Toda afirmación sobre el sistema de salud chileno que aparezca en la interfaz debe
// referenciar al menos un id de este registro. La regla equivale a `afirmacionesTrazables`
// del schema de contenido, aplicada a los datos que no viven en una content collection.
//
// Antes de agregar una fuente: abrir la URL y comprobar que respalda exactamente la
// afirmación asociada, conservando población, condiciones y alcance.

export interface Fuente {
  readonly id: string;
  readonly titulo: string;
  readonly organizacion: string;
  readonly url: string;
  /** Fecha ISO en que se abrió la URL y se comprobó la afirmación. */
  readonly consultadoEl: string;
}

export const fuentes: readonly Fuente[] = [
  {
    id: 'suseso-reserva-licencia',
    titulo: 'Reserva del diagnóstico en la licencia médica electrónica',
    organizacion: 'SUSESO',
    url: 'https://www.suseso.cl/622/alt-propertyvalue-789016.pdf#page=2',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'superdesalud-examen-preventivo',
    titulo: 'Examen de Medicina Preventiva',
    organizacion: 'Superintendencia de Salud',
    url: 'https://www.superdesalud.gob.cl/examen-de-medicina-preventiva/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'todo-mejora-hora-segura',
    titulo: 'Términos del Programa Hora Segura',
    organizacion: 'Fundación Todo Mejora',
    url: 'https://todomejora.org/terminos-y-condiciones-programa-horasegura/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'minsal-manual-some',
    titulo: 'Manual de procedimientos SOME en atención primaria, octubre de 2026',
    organizacion: 'Ministerio de Salud',
    url: 'https://www.minsal.cl/wp-content/uploads/2026/10/RES.-EXENTA-N%C2%B0-826-MANUAL-SOME.pdf#page=17',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'sernameg-horarios',
    titulo: 'Horarios de orientación y WhatsApp',
    organizacion: 'SernamEG',
    url: 'https://www.sernameg.gob.cl/2026/09/15/sernameg-los-rios-y-seremi-de-la-mujer-llaman-a-prevenir-y-denunciar-hechos-de-violencia-en-fiestas-patrias/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'injuv-horarios',
    titulo: 'Hablemos de Todo',
    organizacion: 'ChileAtiende',
    url: 'https://www.chileatiende.gob.cl/fichas/102492/1/pdf',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'senama-fono-mayor',
    titulo: 'Fono Mayor',
    organizacion: 'Ventanilla Única Social',
    url: 'https://www.ventanillaunicasocial.gob.cl/ficha/236/fono-mayor',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'linea-libre-horarios',
    titulo: 'Canales y horarios de Línea Libre',
    organizacion: 'Fundación Para la Confianza',
    url: 'https://www.linealibre.cl/tuve-relaciones-sexuales-sin-proteccion/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'suseso-compendio-licencias',
    titulo: 'Compendio sobre licencias médicas, versión de marzo de 2026',
    organizacion: 'SUSESO',
    url: 'https://www.suseso.cl/622/articles-776944_archivo_02.pdf#page=35',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'chileatiende-licencia-isapre',
    titulo: 'Reclamo contra una Isapre por licencia rechazada o reducida',
    organizacion: 'ChileAtiende',
    url: 'https://www.chileatiende.gob.cl/fichas/682/1/pdf',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'chileatiende-licencia-fonasa',
    titulo: 'Licencia médica para personas afiliadas a Fonasa',
    organizacion: 'ChileAtiende',
    url: 'https://www.chileatiende.gob.cl/fichas/53052/1/pdf',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'dt-denuncia-karin',
    titulo: 'Cómo denunciar bajo la Ley Karin',
    organizacion: 'Dirección del Trabajo',
    url: 'https://www.dt.gob.cl/portal/1628/w3-article-126454.html',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'superdesalud-reclamo-ges',
    titulo: 'Reclamo contra Fonasa o Isapres',
    organizacion: 'Superintendencia de Salud',
    url: 'https://www.superdesalud.gob.cl/tramites/reclamo-contra-fonasa-o-isapres/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'ventanilla-copago-cero',
    titulo: 'Copago Cero Fonasa',
    organizacion: 'Ventanilla Única Social · Gobierno de Chile',
    url: 'https://www.ventanillaunicasocial.gob.cl/ficha/63/copago-cero-red-publica-salud',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'superdesalud-salud-mental-ges',
    titulo: 'Salud Mental y Problemas de Salud con GES',
    organizacion: 'Superintendencia de Salud',
    url: 'https://www.superdesalud.gob.cl/biblioteca-digital/salud-mental-y-problemas-de-salud-con-ges-uso-en-el-sistema-chileno-de-salud/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'chileatiende-atencion-fonasa',
    titulo: 'Accede a atención de salud a través de Fonasa',
    organizacion: 'ChileAtiende · Gobierno de Chile',
    url: 'https://www.chileatiende.gob.cl/momentos-de-vida/acceder+a+salud+p%C3%BAblica/accede+a+atenci%C3%B3n+de+salud+a+trav%C3%A9s+de+fonasa',
    consultadoEl: '2026-09-01',
  },
  {
    id: 'chileatiende-salud-responde',
    titulo: 'Salud Responde',
    organizacion: 'ChileAtiende · Gobierno de Chile',
    url: 'https://www.chileatiende.gob.cl/fichas/2467-salud-responde',
    consultadoEl: '2026-09-01',
  },
  {
    id: 'chileatiende-auge-ges',
    titulo: 'Plan AUGE-GES',
    organizacion: 'ChileAtiende · Gobierno de Chile',
    url: 'https://www.chileatiende.gob.cl/fichas/2464',
    consultadoEl: '2026-09-01',
  },
  {
    id: 'minsal-linea-4141',
    titulo: 'Línea de Prevención del Suicidio *4141: No Estás Solo, No Estás Sola',
    organizacion: 'Ministerio de Salud · Gobierno de Chile',
    url: 'https://www.minsal.cl/linea-de-atencion-4141-no-estas-solo-no-estas-sola/',
    consultadoEl: '2026-09-03',
  },
  {
    id: 'senda-fono-1412',
    titulo: 'Fono Drogas y Alcohol en la campaña Prevenir es Cuidar',
    organizacion: 'Servicio de Salud Chiloé',
    url: 'https://sschiloe.redsalud.gob.cl/reforzando-el-llamado-a-la-prevencion-y-el-autocuidado-servicio-de-salud-chiloe-impulsa-campana-prevenir-es-cuidar/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'deis-registro-establecimientos',
    titulo: 'Establecimientos de Salud Vigentes',
    organizacion:
      'Departamento de Estadísticas e Información de Salud (DEIS) · Ministerio de Salud',
    url: 'https://datos.gob.cl/en/dataset/establecimientos-de-salud-vigentes/resource/2c44d782-3365-44e3-aefb-2c8b8363a1bc',
    consultadoEl: '2026-09-03',
  },
  {
    id: 'sis-registro-prestadores',
    titulo: 'Registro Nacional de Prestadores Individuales de Salud',
    organizacion: 'Superintendencia de Salud · Gobierno de Chile',
    url: 'https://rnpi.superdesalud.gob.cl/',
    consultadoEl: '2026-09-03',
  },
  {
    id: 'bcn-ley-20584',
    titulo: 'Ley N° 20.584: Derechos y deberes de las personas en su atención de salud',
    organizacion: 'Biblioteca del Congreso Nacional (Ley Chile)',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1039348',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'bcn-ley-21331',
    titulo:
      'Ley N° 21.331: Reconocimiento y protección de los derechos en la atención de salud mental',
    organizacion: 'Biblioteca del Congreso Nacional (Ley Chile)',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1159383',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'bcn-ley-21643-karin',
    titulo:
      'Ley N° 21.643 (Ley Karin): Prevención, investigación y sanción del acoso y violencia laboral',
    organizacion: 'Biblioteca del Congreso Nacional (Ley Chile)',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1200096',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'fonasa-portal',
    titulo: 'Portal oficial de Fonasa (Copago Cero y Modalidad Libre Elección)',
    organizacion: 'Fondo Nacional de Salud · Gobierno de Chile',
    url: 'https://www.fonasa.gob.cl/',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'superdesalud-portal',
    titulo: 'Garantías Explícitas en Salud (GES) y reclamos de oportunidad',
    organizacion: 'Superintendencia de Salud · Gobierno de Chile',
    url: 'https://www.superdesalud.gob.cl/',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'injuv-hablemos-de-todo',
    titulo: 'Programa Hablemos de Todo',
    organizacion: 'Instituto Nacional de la Juventud (INJUV)',
    url: 'https://www.injuv.gob.cl/hablemosdetodo',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'senama-portal',
    titulo: 'Fono Mayor 800 400 035',
    organizacion: 'Servicio Nacional del Adulto Mayor (SENAMA)',
    url: 'https://www.senama.gob.cl/',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'ops-tiempos-estres',
    titulo: 'En tiempos de estrés, haz lo que importa: una guía ilustrada',
    organizacion: 'Organización Mundial de la Salud (OMS)',
    url: 'https://www.who.int/es/publications/b/53604',
    consultadoEl: '2026-12-04',
  },
  {
    id: 'rsh-cuidadores',
    titulo: 'Registro Social de Hogares y Credencial de Persona Cuidadora',
    organizacion: 'Ministerio de Desarrollo Social y Familia · Gobierno de Chile',
    url: 'https://www.chileatiende.gob.cl/fichas/112779/1/pdf',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'chile-crece-contigo',
    titulo: 'Chile Crece Más (Chile Crece Contigo)',
    organizacion: 'Ministerio de Desarrollo Social y Familia · Gobierno de Chile',
    url: 'https://www.crececontigo.gob.cl/acerca-de-chcc/programas/',
    consultadoEl: '2026-12-05',
  },
  {
    id: 'integra-fono-infancia',
    titulo: 'Fono Infancia 800 200 818',
    organizacion: 'Fundación Integra',
    url: 'https://www.crececontigo.gob.cl/noticias/fonoinfancia-celebra-sus-25-anos-con-el-lanzamiento-de-su-canal-de-whatsapp-para-seguir-acompanando-a-las-familias/',
    consultadoEl: '2026-12-05',
  },
];

// Retiradas en la auditoría de fase 3 (2026-09-03) porque su URL no resuelve y por tanto
// ninguna afirmación puede comprobarse contra ellas:
//   fonasa-copago-cero      → fonasa.cl/sites/fonasa/beneficiarios/copago-cero (404)
//   minsal-salud-mental-aps → minsal.cl/portal/url/item/722232c2560882e3e04001011f0169dc.pdf (404)
// `sis-registro-prestadores` se conservó con la URL correcta del registro (rnpi.superdesalud.gob.cl);
// la que se había publicado antes respondía 404.
// No se reemplazan por una URL adivinada: se vuelven a agregar cuando alguien abra la página
// oficial correcta y confirme que respalda la afirmación asociada.

const fuentePorId = new Map(fuentes.map((f) => [f.id, f]));

export function getFuente(id: string): Fuente | undefined {
  return fuentePorId.get(id);
}

/** Resuelve ids a fuentes, sin duplicados y en el orden en que aparecen. */
export function resolverFuentes(ids: readonly string[]): Fuente[] {
  const vistos = new Set<string>();
  const resultado: Fuente[] = [];

  for (const id of ids) {
    if (vistos.has(id)) continue;
    const fuente = fuentePorId.get(id);
    if (fuente) {
      vistos.add(id);
      resultado.push(fuente);
    }
  }

  return resultado;
}

/** Formato corto en español para mostrar junto a una fuente. */
export function formatearFecha(iso: string): string {
  const meses = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];
  const [anio, mes, dia] = iso.split('-').map(Number);
  return `${dia} ${meses[mes - 1]} ${anio}`;
}
