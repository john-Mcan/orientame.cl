// Genera `src/data/deis.json` desde el registro oficial de Establecimientos de Salud Vigentes
// publicado por DEIS/MINSAL en datos.gob.cl.
//
// Uso:
//   node scripts/actualizar-deis.mjs                 # descarga el CSV más reciente de datos.gob.cl
//   node scripts/actualizar-deis.mjs ruta/local.csv  # procesa un CSV ya descargado

import fs from 'node:fs';
import path from 'node:path';

const API_PACKAGE =
  'https://datos.gob.cl/api/3/action/package_show?id=establecimientos-de-salud-vigentes';
const RESOURCE_ID = '2c44d782-3365-44e3-aefb-2c8b8363a1bc';
const SALIDA = path.resolve(process.cwd(), 'src', 'data', 'deis.json');

const REGIONES = {
  'Arica Parinacota': { nombre: 'Arica y Parinacota', slug: 'arica-y-parinacota', orden: 1 },
  Tarapacá: { nombre: 'Tarapacá', slug: 'tarapaca', orden: 2 },
  Antofagasta: { nombre: 'Antofagasta', slug: 'antofagasta', orden: 3 },
  Atacama: { nombre: 'Atacama', slug: 'atacama', orden: 4 },
  Coquimbo: { nombre: 'Coquimbo', slug: 'coquimbo', orden: 5 },
  Valparaíso: { nombre: 'Valparaíso', slug: 'valparaiso', orden: 6 },
  'Metropolitana de Santiago': { nombre: 'Metropolitana', slug: 'metropolitana', orden: 7 },
  "Libertador Gral. B. O'Higgins": { nombre: "O'Higgins", slug: 'ohiggins', orden: 8 },
  Maule: { nombre: 'Maule', slug: 'maule', orden: 9 },
  Ñuble: { nombre: 'Ñuble', slug: 'nuble', orden: 10 },
  Biobío: { nombre: 'Biobío', slug: 'biobio', orden: 11 },
  'La Araucanía': { nombre: 'La Araucanía', slug: 'la-araucania', orden: 12 },
  'Los Ríos': { nombre: 'Los Ríos', slug: 'los-rios', orden: 13 },
  'Los Lagos': { nombre: 'Los Lagos', slug: 'los-lagos', orden: 14 },
  'Aysén del General Carlos Ibañez del Campo': { nombre: 'Aysén', slug: 'aysen', orden: 15 },
  'Magallanes y de la Antártica Chilena': { nombre: 'Magallanes', slug: 'magallanes', orden: 16 },
};

// Tipos públicos de atención abierta, comunitaria, primaria o salud mental relevantes para orientame.cl.
const MAPA_TIPOS = {
  'Centro Comunitario de Salud Mental  (COSAM)': 'cosam',
  'Centro Comunitario de Salud Mental (COSAM)': 'cosam',
  'Hospital de Día': 'cosam',
  'Centro de Salud Comunitario para Personas con Demencia': 'otro',
  'Centro de Salud Familiar (CESFAM)': 'cesfam',
  'Consultorio General Urbano (CGU)': 'cesfam',
  'Consultorio General Rural (CGR)': 'cesfam',
  'Centro Comunitario de Salud Familiar (CECOSF)': 'cecosf',
  Hospital: 'hospital',
  'Posta de Salud Rural (PSR)': 'psr',
};

const ORDEN_TIPO = {
  cosam: 1,
  cesfam: 2,
  cecosf: 3,
  hospital: 4,
  otro: 5,
  psr: 6,
};

function slugify(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function limpiarEspacios(valor) {
  return (valor ?? '').replace(/\s+/g, ' ').trim();
}

function construirDireccion(tipoVia, nombreVia, numero, comuna) {
  const via = limpiarEspacios(nombreVia);
  if (!via || /^(sin informaci[oó]n|no aplica|s\/i|sin direcci[oó]n)$/i.test(via)) {
    return undefined;
  }

  const tipo = limpiarEspacios(tipoVia);
  const incluirTipo =
    tipo &&
    !/^(no aplica|sin informaci[oó]n|otro|otra)$/i.test(tipo) &&
    !via.toLowerCase().startsWith(tipo.toLowerCase());

  const num = limpiarEspacios(numero);
  const incluirNum = num && !/^(0|s\/n|sin n[uú]mero|no aplica|s\/i|-)$/i.test(num);

  const calle = [incluirTipo ? tipo : '', via, incluirNum ? num : ''].filter(Boolean).join(' ');
  return `${calle}, ${comuna}`;
}

/** Normaliza teléfonos chilenos de 9 dígitos válidos (descarta números truncados o sin código). */
function normalizarTelefono(crudo) {
  const texto = limpiarEspacios(crudo);
  if (!texto) return undefined;

  // Toma el primer número si hay varios separados por " - " o "/"
  const primero = texto.split(/\s+[-/]\s+|\//)[0];
  let digitos = primero.replace(/\D/g, '');
  if (digitos.startsWith('56') && digitos.length === 11) {
    digitos = digitos.slice(2);
  }

  if (digitos.length === 9 && /^[2-9]/.test(digitos)) {
    if (digitos.startsWith('2') || digitos.startsWith('9')) {
      return {
        mostrar: `+56 ${digitos[0]} ${digitos.slice(1, 5)} ${digitos.slice(5)}`,
        marcar: `+56${digitos}`,
      };
    }
    return {
      mostrar: `+56 ${digitos.slice(0, 2)} ${digitos.slice(2, 5)} ${digitos.slice(5)}`,
      marcar: `+56${digitos}`,
    };
  }

  if (digitos.length === 9 && (digitos.startsWith('800') || digitos.startsWith('600'))) {
    return {
      mostrar: `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}`,
      marcar: `+56${digitos}`,
    };
  }

  return undefined;
}

function normalizarCoord(latStr, lonStr) {
  const lat = Number.parseFloat(limpiarEspacios(latStr).replace(',', '.'));
  const lon = Number.parseFloat(limpiarEspacios(lonStr).replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined;
  // Caja geográfica que cubre Chile continental, insular (Rapa Nui / Juan Fernández) y austral
  if (lat < -56.5 || lat > -17.0 || lon < -110.0 || lon > -66.0) return undefined;
  return {
    lat: Number(lat.toFixed(5)),
    lon: Number(lon.toFixed(5)),
  };
}

async function obtenerCsv() {
  const rutaLocal = process.argv[2];
  if (rutaLocal) {
    return {
      csv: fs.readFileSync(path.resolve(rutaLocal), 'utf8'),
      consultadoEl: new Date().toISOString().slice(0, 10),
    };
  }

  const resPkg = await fetch(API_PACKAGE, { headers: { 'User-Agent': 'orientame.cl/1.0' } });
  const pkg = await resPkg.json();
  if (!pkg.success) throw new Error('No se pudo consultar la API de datos.gob.cl');

  const recurso = pkg.result.resources.find((r) => r.id === RESOURCE_ID);
  if (!recurso?.url) throw new Error('No se encontró el recurso CSV de DEIS');

  const resCsv = await fetch(recurso.url, { headers: { 'User-Agent': 'orientame.cl/1.0' } });
  if (!resCsv.ok) throw new Error(`Error descargando CSV DEIS: ${resCsv.status}`);

  return {
    csv: await resCsv.text(),
    consultadoEl: new Date().toISOString().slice(0, 10),
  };
}

async function main() {
  const { csv, consultadoEl } = await obtenerCsv();
  const lineas = csv.trim().split(/\r?\n/);
  const cabecera = lineas[0].split(';').map((h) => h.trim());
  const idx = Object.fromEntries(cabecera.map((h, i) => [h, i]));

  const vistos = new Set();
  const establecimientos = [];

  for (const linea of lineas.slice(1)) {
    if (!linea.trim()) continue;
    const cols = linea.split(';');
    const estado = limpiarEspacios(cols[idx.EstadoFuncionamiento]);
    const sistema = limpiarEspacios(cols[idx.TipoSistemaSaludGlosa]);
    if (!estado.toLowerCase().includes('vigente') || sistema !== 'Público') continue;

    const tipoOriginal = limpiarEspacios(cols[idx.TipoEstablecimientoGlosa]);
    const tipo = MAPA_TIPOS[tipoOriginal];
    if (!tipo) continue;

    const regionRaw = limpiarEspacios(cols[idx.RegionGlosa]);
    const regionInfo = REGIONES[regionRaw];
    if (!regionInfo) continue;

    const codigo = limpiarEspacios(cols[idx.EstablecimientoCodigo]);
    const nombre = limpiarEspacios(cols[idx.EstablecimientoGlosa]);
    const comuna = limpiarEspacios(cols[idx.ComunaGlosa]);
    if (!codigo || !nombre || !comuna) continue;

    const id = `deis-${codigo}`;
    if (vistos.has(id)) continue;
    vistos.add(id);

    const comunaSlug = slugify(comuna);
    const direccion = construirDireccion(
      cols[idx.TipoViaGlosa],
      cols[idx.NombreVia],
      cols[idx.Numero],
      comuna,
    );
    const telefono = normalizarTelefono(cols[idx.TelefonoMovil_TelefonoFijo]);
    const coords = normalizarCoord(cols[idx.Latitud], cols[idx.Longitud]);

    const item = {
      id,
      nombre,
      tipo,
      region: regionInfo.nombre,
      regionSlug: regionInfo.slug,
      regionOrden: regionInfo.orden,
      comuna,
      comunaSlug,
    };

    if (direccion) item.direccion = direccion;
    if (telefono) {
      item.telefono = telefono.mostrar;
      item.telefonoMarcar = telefono.marcar;
    }
    if (coords) {
      item.lat = coords.lat;
      item.lon = coords.lon;
    }

    establecimientos.push(item);
  }

  establecimientos.sort((a, b) => {
    if (a.regionOrden !== b.regionOrden) return a.regionOrden - b.regionOrden;
    const cmpComuna = a.comuna.localeCompare(b.comuna, 'es');
    if (cmpComuna !== 0) return cmpComuna;
    const ordA = ORDEN_TIPO[a.tipo] ?? 99;
    const ordB = ORDEN_TIPO[b.tipo] ?? 99;
    if (ordA !== ordB) return ordA - ordB;
    return a.nombre.localeCompare(b.nombre, 'es');
  });

  // Elimina regionOrden de cada ítem para mantener el archivo liviano
  const limpios = establecimientos.map((e) => {
    const copia = { ...e };
    delete copia.regionOrden;
    return copia;
  });

  const salida = {
    consultadoEl,
    fuenteUrl:
      'https://datos.gob.cl/en/dataset/establecimientos-de-salud-vigentes/resource/2c44d782-3365-44e3-aefb-2c8b8363a1bc',
    establecimientos: limpios,
  };

  fs.writeFileSync(SALIDA, `${JSON.stringify(salida, null, 2)}\n`, 'utf8');

  const comunasUnicas = new Set(limpios.map((e) => `${e.regionSlug}/${e.comunaSlug}`));
  const regionesUnicas = new Set(limpios.map((e) => e.regionSlug));
  console.log(
    `Generado ${SALIDA}: ${limpios.length} establecimientos en ${comunasUnicas.size} comunas y ${regionesUnicas.size} regiones.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
