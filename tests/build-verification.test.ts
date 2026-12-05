import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  hrefDeDestino,
  nodosConRutaPropia,
  opcionesDe,
  rutaDe,
  todasLasGuias,
  todosLosNodos,
  todosLosPasos,
} from '../src/lib/orientador.ts';

const distDir = path.resolve(process.cwd(), 'dist');

const leer = (ruta: string): string => fs.readFileSync(path.join(distDir, ruta), 'utf8');

/** `/empezar/x/y` -> `empezar/x/y/index.html` */
const archivoDe = (ruta: string): string => `${ruta.replace(/^\//, '')}/index.html`;

/** Todos los `.html` generados, para las reglas que deben cumplirse en el sitio completo. */
function paginasGeneradas(dir: string = distDir): string[] {
  const encontradas: string[] = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const completo = path.join(dir, entrada.name);
    if (entrada.isDirectory()) encontradas.push(...paginasGeneradas(completo));
    else if (entrada.name.endsWith('.html')) encontradas.push(completo);
  }
  return encontradas;
}

describe('Build output verification', () => {
  it('dist directory exists', () => {
    assert.strictEqual(fs.existsSync(distDir), true);
  });

  const requiredRoutes = [
    'index.html',
    'sobre/index.html',
    'metodologia/index.html',
    'metodologia/protocolo-crisis/index.html',
    'urgencia/index.html',
    'empezar/index.html',
    'legal/index.html',
    'legal/privacidad/index.html',
    'legal/alcance/index.html',
    'legal/terminos/index.html',
    'siento/index.html',
    'temas/index.html',
    'primera-vez/index.html',
    'primera-vez/que-pasa-en-sesion/index.html',
    'primera-vez/que-decir/index.html',
    'primera-vez/cuanto-cuesta/index.html',
    'primera-vez/como-elegir/index.html',
    'primera-vez/trabajo-licencias-derechos/index.html',
    'donde/index.html',
    'donde/clinicas-universitarias/index.html',
    'donde/metropolitana/santiago/index.html',
    'donde/metropolitana/providencia/index.html',
    'donde/metropolitana/puente-alto/index.html',
    'donde/los-rios/valdivia/index.html',
    'donde/biobio/concepcion/index.html',
    'donde/valparaiso/vina-del-mar/index.html',
    'buscar/index.html',
    'autoevaluacion/index.html',
    'autoevaluacion/oms-5/index.html',
    'autoevaluacion/gad-7/index.html',
    'autoevaluacion/phq-8/index.html',
    'herramientas/index.html',
    'herramientas/respiracion-y-anclaje/index.html',
    'herramientas/preparar-consulta/index.html',
    'herramientas/plan-practico/index.html',
    'para/index.html',
    'para/jovenes/index.html',
    'para/personas-mayores/index.html',
    'para/familias-y-cuidadores/index.html',
    'para/personas-migrantes/index.html',
    'acompanar/index.html',
    'acompanar/preguntar-y-escuchar/index.html',
    'acompanar/ofrecer-ayuda-sin-presionar/index.html',
    'acompanar/acompanar-primer-contacto/index.html',
    '404.html',
    'robots.txt',
    'sitemap-index.xml',
  ];

  for (const route of requiredRoutes) {
    it(`generates required static route: ${route}`, () => {
      const filePath = path.join(distDir, route);
      assert.strictEqual(fs.existsSync(filePath), true, `Missing route: ${route}`);
    });
  }

  it('urgencia page contains official crisis emergency phone links', () => {
    const urgenciaHtml = leer('urgencia/index.html');
    assert.ok(urgenciaHtml.includes('tel:131'), 'Missing SAMU 131 link');
    assert.ok(urgenciaHtml.includes('tel:*4141'), 'Missing Línea *4141 link');
    assert.ok(urgenciaHtml.includes('tel:+566003607777'), 'Missing Salud Responde link');
  });

  it('no raw drafts from unreleased collections are rendered into production dist', () => {
    // Draft collections should not have static routes in dist.
    // Notice: /siento/ and /temas/ are now public verified routes in Phase 3.
    // Raw collection folders and unreleased collections must not leak to dist.
    const forbiddenDraftPaths = ['sintomas', 'instrumentos', 'guias', 'acompanamiento'];

    for (const draftPath of forbiddenDraftPaths) {
      const fullPath = path.join(distDir, draftPath);
      assert.strictEqual(
        fs.existsSync(fullPath),
        false,
        `Draft path ${draftPath} was unexpectedly rendered to dist`,
      );
    }
  });

  it('robots.txt disallows crawling by default in preview environment', () => {
    const robotsTxt = leer('robots.txt');
    assert.ok(robotsTxt.includes('Disallow: /'), 'Preview robots.txt must disallow crawling');
  });
});

describe('El orientador se genera completo como HTML estático', () => {
  it('cada nodo del árbol tiene su propia página en dist', () => {
    for (const nodo of nodosConRutaPropia()) {
      const archivo = archivoDe(rutaDe(nodo.id));
      assert.strictEqual(
        fs.existsSync(path.join(distDir, archivo)),
        true,
        `Falta la página del nodo "${nodo.id}": ${archivo}`,
      );
    }
  });

  it('cada opción y cada salida queda como enlace navegable en el HTML', () => {
    for (const nodo of todosLosNodos()) {
      const html = leer(archivoDe(rutaDe(nodo.id)));

      for (const opcion of opcionesDe(nodo)) {
        const href = hrefDeDestino(opcion.destino);
        assert.ok(
          html.includes(`href="${href}"`),
          `El nodo "${nodo.id}" no enlaza a "${href}" en el HTML generado`,
        );
      }
    }
  });

  it('cada guía deja el atajo a las acciones como ancla real, con destino existente', () => {
    // Quien llega sin ganas de leer tiene que poder saltar sin depender de JavaScript, y
    // el ancla tiene que apuntar a un id que exista en la misma página.
    for (const guia of todasLasGuias()) {
      const html = leer(archivoDe(rutaDe(guia.id)));

      assert.ok(
        html.includes('href="#que-puedes-hacer"'),
        `La guía "${guia.id}" no ofrece el atajo a las acciones`,
      );
      assert.ok(
        html.includes('id="que-puedes-hacer"'),
        `El atajo de "${guia.id}" apunta a un id que no existe en la página`,
      );
    }
  });

  it('ninguna página del orientador depende de un island de framework', () => {
    // El recorrido debe funcionar con JavaScript deshabilitado: sin hidratación
    // ni estado en cliente, cada decisión es una navegación normal.
    for (const nodo of nodosConRutaPropia()) {
      const html = leer(archivoDe(rutaDe(nodo.id)));
      assert.ok(
        !html.includes('astro-island'),
        `La página de "${nodo.id}" contiene un island hidratado`,
      );
    }

    const empezarHtml = leer('empezar/index.html');
    assert.ok(!empezarHtml.includes('astro-island'), '/empezar contiene un island hidratado');
  });

  it('los guiones copiables dejan el texto visible aunque el botón no se active', () => {
    const html = leer(archivoDe('/empezar/me-cuesta-dar-el-paso/no-se-que-decir'));

    assert.ok(
      html.includes('Es la primera vez que busco atención.'),
      'El texto del guion debe estar en el HTML, no sólo dentro del script',
    );
    assert.ok(
      html.includes('hidden'),
      'El botón de copiar debe partir oculto y activarse sólo con JavaScript',
    );
  });
});

describe('HTML válido en las páginas generadas', () => {
  /** Un `<p>` dentro de otro `<p>` hace que el navegador cierre el primero y rompe el layout. */
  const tieneParrafosAnidados = (html: string): boolean => {
    let abierto = false;

    for (const [, cierre] of html.matchAll(/<(\/?)p\b[^>]*>/g)) {
      if (cierre) {
        abierto = false;
      } else {
        if (abierto) return true;
        abierto = true;
      }
    }

    return false;
  };

  const paginas = [
    'index.html',
    'empezar/index.html',
    'urgencia/index.html',
    'sobre/index.html',
    'metodologia/index.html',
    'metodologia/protocolo-crisis/index.html',
    'siento/index.html',
    'temas/index.html',
    'primera-vez/index.html',
    'primera-vez/que-pasa-en-sesion/index.html',
    'primera-vez/que-decir/index.html',
    'primera-vez/cuanto-cuesta/index.html',
    'primera-vez/como-elegir/index.html',
    'primera-vez/trabajo-licencias-derechos/index.html',
    'donde/index.html',
    'donde/clinicas-universitarias/index.html',
    'donde/metropolitana/santiago/index.html',
    'donde/metropolitana/providencia/index.html',
    'donde/metropolitana/puente-alto/index.html',
    'donde/los-rios/valdivia/index.html',
    'donde/biobio/concepcion/index.html',
    'donde/valparaiso/vina-del-mar/index.html',
    'buscar/index.html',
    'autoevaluacion/index.html',
    'autoevaluacion/oms-5/index.html',
    'autoevaluacion/gad-7/index.html',
    'autoevaluacion/phq-8/index.html',
    'herramientas/index.html',
    'herramientas/respiracion-y-anclaje/index.html',
    'herramientas/preparar-consulta/index.html',
    'herramientas/plan-practico/index.html',
    'para/index.html',
    'para/jovenes/index.html',
    'para/personas-mayores/index.html',
    'para/familias-y-cuidadores/index.html',
    'para/personas-migrantes/index.html',
    'acompanar/index.html',
    'acompanar/preguntar-y-escuchar/index.html',
    'acompanar/ofrecer-ayuda-sin-presionar/index.html',
    'acompanar/acompanar-primer-contacto/index.html',
    ...nodosConRutaPropia().map((nodo) => archivoDe(rutaDe(nodo.id))),
  ];

  for (const pagina of paginas) {
    it(`no anida párrafos: ${pagina}`, () => {
      assert.ok(!tieneParrafosAnidados(leer(pagina)), `${pagina} contiene un <p> dentro de otro`);
    });
  }

  it('ninguna palabra queda pegada al texto de un enlace', () => {
    // El `compressHTML: 'jsx'` que Astro trae por defecto descarta el nodo de espacio entre
    // un texto y un `<a>` en vez de colapsarlo. Cuando el único separador es el salto de
    // línea que deja Prettier al repartir la etiqueta en varias líneas, la frase se sirve
    // pegada: "Puedes revisarlo que estás sintiendo", "ver directamentedónde consultar en
    // Chile". Eran trece frases en cinco páginas. `astro.config.mjs` fija `true`, que sí
    // conserva la separación; esto avisa si alguien vuelve al default o escribe un enlace
    // sin separarlo del texto anterior.
    const sinCodigo = (html: string): string =>
      html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');

    for (const pagina of paginasGeneradas()) {
      const pegados = sinCodigo(fs.readFileSync(pagina, 'utf8')).match(/.{0,40}[\p{L}\p{N}]<a\s/gu);

      assert.deepStrictEqual(
        pegados ?? [],
        [],
        `${path.relative(distDir, pagina)} sirve una palabra pegada al texto de un enlace`,
      );
    }
  });
});

describe('La portada abre el recorrido sin controles engañosos', () => {
  it('enlaza directamente a cada puerta de entrada, no todas al mismo destino', () => {
    const html = leer('index.html');
    const inicio = todosLosPasos().find((paso) => paso.id === 'inicio');
    assert.ok(inicio, 'Debe existir el paso inicial');

    const destinos = new Set(inicio.opciones.map((opcion) => hrefDeDestino(opcion.destino)));
    assert.ok(
      destinos.size > 1,
      'Las opciones de la portada no pueden apuntar todas al mismo sitio',
    );

    for (const destino of destinos) {
      assert.ok(html.includes(`href="${destino}"`), `La portada no enlaza a "${destino}"`);
    }
  });

  it('mantiene visible el acceso a urgencia', () => {
    assert.ok(leer('index.html').includes('/urgencia'), 'La portada debe enlazar a /urgencia');
  });

  it('la búsqueda es una función real y conserva una alternativa sin JavaScript', () => {
    const html = leer('index.html');
    const buscar = leer('buscar/index.html');
    assert.ok(!html.includes('type="search"'), 'No debe haber un campo de búsqueda sin buscador');
    assert.ok(
      html.includes('Puedes explorar') && buscar.includes('Puedes explorar'),
      'La búsqueda necesita enlaces útiles antes de hidratarse',
    );
    assert.ok(fs.existsSync(path.join(distDir, 'pagefind', 'pagefind.js')), 'Falta Pagefind');
    assert.ok(
      fs.existsSync(path.join(distDir, 'pagefind', 'pagefind-entry.json')),
      'Falta el índice de Pagefind',
    );
  });

  it('el contenido de lectura se mantiene en el ancho de lectura', () => {
    // `estilos.md` §Contenedores: las páginas de lectura usan `reading-max` (45rem). El sitio
    // se lee de una sola columna de ese ancho, incluidas las grillas de tarjetas: mezclar
    // 45rem y 75rem entre páginas hace que el contenido salte de posición al navegar.
    // La portada es la única excepción, porque su primera pantalla es a dos columnas.
    const anchoCompletoPermitido = new Set(['index.html']);

    for (const pagina of paginasGeneradas()) {
      const relativa = path.relative(distDir, pagina).replace(/\\/g, '/');
      if (anchoCompletoPermitido.has(relativa)) continue;

      const contenido = /<main[^>]*>([\s\S]*?)<\/main>/.exec(fs.readFileSync(pagina, 'utf8'));
      if (!contenido) continue;

      assert.ok(
        !contenido[1].includes('page-shell'),
        `${relativa} usa page-shell para su contenido; las páginas de lectura van en reading-shell`,
      );
    }
  });

  it('ningún island de `client:visible` queda sin nada que observar', () => {
    // `client:visible` observa los hijos que el servidor dejó dentro de `<astro-island>`,
    // no la etiqueta (que es `display: contents`). Un componente que devuelve `null` antes
    // de montar —lo que hacemos para no mostrar controles que todavía no controlan nada—
    // no deja hijos, así que nunca se hidrata. Le pasó a los filtros de `/donde`: el island
    // estaba en el HTML y los `<select>` no aparecían jamás.
    const islaVacia = /<astro-island\b[^>]*client="visible"[^>]*>\s*<\/astro-island>/;

    for (const pagina of paginasGeneradas()) {
      assert.ok(
        !islaVacia.test(fs.readFileSync(pagina, 'utf8')),
        `${path.relative(distDir, pagina)} tiene un island client:visible sin contenido servido; usa client:idle`,
      );
    }
  });

  it('los destinos a los que el sitio manda a la gente están en el índice de búsqueda', () => {
    // El buscador funcionaba y aun así no servía: sólo 30 de 66 páginas tenían
    // `data-pagefind-body`, y fuera del índice estaban `/urgencia`, las quince rutas del
    // orientador y `/donde` con sus comunas. Como Pagefind igual devolvía resultados
    // plausibles del contenido editorial, el fallo era invisible: buscar «urgencia»
    // entregaba un artículo de `/siento`, y «puente alto» entregaba el PHQ-8, porque
    // «alto» aparece en «rango alto».
    const debenEstarIndexadas = [
      'urgencia/index.html',
      'donde/index.html',
      'donde/metropolitana/puente-alto/index.html',
      'donde/clinicas-universitarias/index.html',
      'empezar/index.html',
      'empezar/me-cuesta-dar-el-paso/me-da-verguenza/index.html',
      'empezar/no-se-donde-buscar/index.html',
      'siento/index.html',
      'temas/index.html',
      'primera-vez/index.html',
      'autoevaluacion/index.html',
      'herramientas/index.html',
      'herramientas/respiracion-y-anclaje/index.html',
      'herramientas/preparar-consulta/index.html',
      'herramientas/plan-practico/index.html',
      'para/index.html',
      'para/jovenes/index.html',
      'para/personas-mayores/index.html',
      'para/familias-y-cuidadores/index.html',
      'para/personas-migrantes/index.html',
    ];

    for (const pagina of debenEstarIndexadas) {
      assert.ok(
        leer(pagina).includes('data-pagefind-body'),
        `${pagina} no entra al índice de búsqueda: quien la busque por su nombre no la encuentra`,
      );
    }
  });

  it('la portada y el buscador no se indexan a sí mismos', () => {
    // La portada pinta el mismo paso inicial que `/empezar`: indexarla duplicaría cada
    // resultado. `/buscar` indexada sería el buscador encontrándose a sí mismo.
    for (const pagina of ['index.html', 'buscar/index.html']) {
      assert.ok(
        !leer(pagina).includes('data-pagefind-body'),
        `${pagina} no debería estar en el índice`,
      );
    }
  });

  it('ningún título repite el nombre del sitio', () => {
    // `Base.astro` ya agrega " · orientame.cl". Doce páginas lo traían además en su propio
    // `title`, así que la pestaña, el resultado de búsqueda y la tarjeta social decían
    // "… | orientame.cl · orientame.cl".
    for (const pagina of paginasGeneradas()) {
      const titulo = /<title>([\s\S]*?)<\/title>/.exec(fs.readFileSync(pagina, 'utf8'))?.[1];
      if (!titulo) continue;

      const apariciones = titulo.match(/orientame\.cl/g)?.length ?? 0;
      assert.ok(
        apariciones <= 1,
        `${path.relative(distDir, pagina)} repite el nombre del sitio en su título: "${titulo}"`,
      );
    }
  });

  it('ninguna página afirma que los datos no salen del dispositivo', () => {
    // §2.5: la promesa correcta es que orientame.cl no almacena las respuestas, no que la
    // navegación no genere solicitudes técnicas. Antes esto sólo revisaba la portada y por
    // eso se coló "sin enviar tus datos a ningún servidor" en /donde.
    const prohibido =
      /nada se (guarda|env[ií]a)|ning[uú]n dato sale|sin enviar (tus|sus) datos|no se env[ií]an? (tus|sus)? ?datos|no sale de tu dispositivo/i;

    for (const pagina of paginasGeneradas()) {
      const html = fs.readFileSync(pagina, 'utf8');
      assert.ok(
        !prohibido.test(html),
        `${path.relative(distDir, pagina)} usa una promesa de privacidad técnicamente incorrecta`,
      );
    }
  });
});
