import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ICONOS } from '@/lib/iconos';
import { normalizarTexto } from '@/lib/filtros-recursos';
import type { ComunaDirectorio } from '@/lib/resources';

interface RegionOpcion {
  readonly nombre: string;
  readonly slug: string;
}

interface Props {
  comunas: readonly ComunaDirectorio[];
  regiones: readonly RegionOpcion[];
}

export default function ComunaFinder({ comunas, regiones }: Props) {
  const [montado, setMontado] = useState(false);
  const [consulta, setConsulta] = useState('');
  const campoBusqueda = useRef<HTMLInputElement>(null);
  const [region, setRegion] = useState('todas');

  useEffect(() => setMontado(true), []);

  const resultados = useMemo(() => {
    const q = normalizarTexto(consulta);
    const filtradas = comunas.filter((c) => {
      if (region !== 'todas' && c.regionSlug !== region) return false;
      if (!q) return region !== 'todas';
      const clave = normalizarTexto(`${c.nombre} ${c.region}`);
      return clave.includes(q);
    });
    return filtradas;
  }, [comunas, consulta, region]);

  if (!montado) return null;

  const visibles = consulta.trim() && region === 'todas' ? resultados.slice(0, 18) : resultados;
  const hayFiltro = consulta.trim() !== '' || region !== 'todas';

  return (
    <div class="comuna-finder">
      <div class="comuna-finder-controles">
        <div class="campo-filtro finder-texto">
          <label for="buscar-comuna-input">Escribe tu comuna o región</label>
          <input
            id="buscar-comuna-input"
            ref={campoBusqueda}
            type="search"
            value={consulta}
            placeholder="Ej.: Valdivia, Maipú, Concepción, Ñuñoa…"
            autocomplete="off"
            onInput={(e) => setConsulta((e.target as HTMLInputElement).value)}
          />
        </div>

        <div class="campo-filtro">
          <label for="buscar-comuna-region">O elige una región</label>
          <select
            id="buscar-comuna-region"
            value={region}
            onChange={(e) => setRegion((e.target as HTMLSelectElement).value)}
          >
            <option value="todas">Todas las regiones ({regiones.length})</option>
            {regiones.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hayFiltro && (
        <div class="comuna-finder-resultados" aria-live="polite">
          {resultados.length > 0 ? (
            <>
              <p class="finder-estado">
                {visibles.length < resultados.length
                  ? 'Mostrando ' +
                    visibles.length +
                    ' de ' +
                    resultados.length +
                    ' comunas. Elige una región o precisa el nombre.'
                  : resultados.length === 1
                    ? '1 comuna encontrada.'
                    : `${resultados.length} comunas encontradas.`}{' '}
                <button
                  type="button"
                  class="finder-limpiar"
                  onClick={() => {
                    setConsulta('');
                    setRegion('todas');
                    campoBusqueda.current?.focus();
                  }}
                >
                  Limpiar búsqueda
                </button>
              </p>
              <div class="enlaces-comunas">
                {visibles.map((c) => (
                  <a
                    key={`${c.regionSlug}/${c.slug}`}
                    href={`/donde/${c.regionSlug}/${c.slug}`}
                    class="tarjeta-comuna"
                  >
                    <span class="comuna-region">{c.region}</span>
                    <span class="comuna-nombre">
                      {c.nombre}
                      <svg
                        class="comuna-flecha"
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.75"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        dangerouslySetInnerHTML={{ __html: ICONOS['flecha-derecha'] }}
                      />
                    </span>
                    <span class="comuna-detalle">{c.resumen}</span>
                  </a>
                ))}
              </div>
            </>
          ) : (
            <p class="finder-vacio">
              No encontramos una comuna con «{consulta}». Revisa la ortografía o elige tu región en
              el selector de arriba.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
