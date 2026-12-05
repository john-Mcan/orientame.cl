import { useMemo, useState } from 'preact/hooks';

const MOTIVOS = [
  'Ansiedad o preocupación constante',
  'Tristeza, desgano o vacío sostenido',
  'Cansancio extremo o agotamiento laboral/académico',
  'Problemas para dormir o descansar',
  'Crisis de pánico o angustia física',
  'Dificultad para concentrarme u organizarme',
  'Pensamientos intrusivos o repetitivos que me asustan',
  'Duelo o pérdida reciente',
  'Conflictos familiares, de pareja o aislamiento',
  'Consumo de alcohol u otras sustancias que me preocupa',
] as const;

const DURACIONES = [
  'Hace unos días o un par de semanas',
  'Hace uno o dos meses',
  'Hace varios meses (3 a 12 meses)',
  'Hace más de un año o de forma intermitente',
] as const;

const AREAS_IMPACTO = [
  'Sueño y descanso',
  'Trabajo o estudios',
  'Relaciones cercanas o vida social',
  'Energía y tareas cotidianas',
  'Apetito o síntomas físicos',
] as const;

const PREGUNTAS_SUGERIDAS = [
  '¿Cómo suele ser el proceso de trabajo y con qué frecuencia serían las sesiones?',
  '¿Mi situación podría requerir también evaluación médica o psiquiátrica?',
  '¿Aplica cobertura GES, Fonasa o reembolso en mi caso?',
  '¿Qué puedo hacer mientras espero la siguiente sesión si vuelvo a sentirme sobrepasado?',
] as const;

export default function PreparadorConsulta() {
  const [motivos, setMotivos] = useState<string[]>([]);
  const [otroMotivo, setOtroMotivo] = useState('');
  const [duracion, setDuracion] = useState<string>(DURACIONES[1]);
  const [areas, setAreas] = useState<string[]>([]);
  const [queAyuda, setQueAyuda] = useState('');
  const [preguntas, setPreguntas] = useState<string[]>([PREGUNTAS_SUGERIDAS[0]]);
  const [otraPregunta, setOtraPregunta] = useState('');
  const [copiado, setCopiado] = useState(false);

  const toggle = (lista: string[], valor: string, setter: (v: string[]) => void) => {
    setter(lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]);
  };

  const resumenTexto = useMemo(() => {
    const lineas: string[] = ['Apunte para mi primera consulta de salud mental', ''];

    const listaMotivos = [...motivos, ...(otroMotivo.trim() ? [otroMotivo.trim()] : [])];
    lineas.push('1. Qué me trae a consultar:');
    if (listaMotivos.length > 0) {
      for (const m of listaMotivos) lineas.push(`- ${m}`);
    } else {
      lineas.push('- (Todavía por completar)');
    }

    lineas.push('', `2. Desde cuándo lo noto: ${duracion}`);

    lineas.push('', '3. En qué áreas de mi día a día está impactando:');
    if (areas.length > 0) {
      for (const a of areas) lineas.push(`- ${a}`);
    } else {
      lineas.push('- (Sin marcar aún)');
    }

    if (queAyuda.trim()) {
      lineas.push('', `4. Qué me ha ayudado o qué ha empeorado las cosas: ${queAyuda.trim()}`);
    }

    const listaPreguntas = [...preguntas, ...(otraPregunta.trim() ? [otraPregunta.trim()] : [])];
    if (listaPreguntas.length > 0) {
      lineas.push('', '5. Preguntas que quiero hacer en la consulta:');
      for (const p of listaPreguntas) lineas.push(`- ${p}`);
    }

    return lineas.join('\n');
  }, [motivos, otroMotivo, duracion, areas, queAyuda, preguntas, otraPregunta]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resumenTexto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  const limpiar = () => {
    setMotivos([]);
    setOtroMotivo('');
    setDuracion(DURACIONES[1]);
    setAreas([]);
    setQueAyuda('');
    setPreguntas([PREGUNTAS_SUGERIDAS[0]]);
    setOtraPregunta('');
    setCopiado(false);
  };

  return (
    <div class="preparador-consulta">
      <div class="bloque-formulario no-print">
        <fieldset class="grupo-campos">
          <legend>1. ¿Qué es lo que más te ha pesado últimamente? (elige lo que calce)</legend>
          <div class="lista-chips">
            {MOTIVOS.map((item) => {
              const activo = motivos.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  class={`boton-chip ${activo ? 'activo' : ''}`}
                  aria-pressed={activo}
                  onClick={() => toggle(motivos, item, setMotivos)}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <label class="campo-texto">
            <span>Algo más que quieras anotar con tus propias palabras (opcional)</span>
            <textarea
              rows={2}
              value={otroMotivo}
              placeholder="Ej.: Me cuesta explicar lo que siento, pero llevo meses sintiendo que no puedo descansar…"
              onInput={(e) => setOtroMotivo((e.target as HTMLTextAreaElement).value)}
            />
          </label>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>2. ¿Desde cuándo lo vienes notando?</legend>
          <div class="lista-radios">
            {DURACIONES.map((d) => (
              <label key={d} class="opcion-linea">
                <input
                  type="radio"
                  name="duracion"
                  value={d}
                  checked={duracion === d}
                  onChange={() => setDuracion(d)}
                />
                <span>{d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>3. ¿En qué áreas de tu vida está influyendo?</legend>
          <div class="lista-chips">
            {AREAS_IMPACTO.map((area) => {
              const activo = areas.includes(area);
              return (
                <button
                  key={area}
                  type="button"
                  class={`boton-chip ${activo ? 'activo' : ''}`}
                  aria-pressed={activo}
                  onClick={() => toggle(areas, area, setAreas)}
                >
                  {area}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>4. Qué te ayuda un poco o qué empeora el malestar (opcional)</legend>
          <label class="campo-texto">
            <span class="sr-only">Qué ayuda o empeora</span>
            <textarea
              rows={2}
              value={queAyuda}
              placeholder="Ej.: Caminar me calma un rato; las noches y los domingos por la tarde son los momentos más difíciles."
              onInput={(e) => setQueAyuda((e.target as HTMLTextAreaElement).value)}
            />
          </label>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>5. Preguntas que te gustaría llevar anotadas</legend>
          <div class="lista-radios">
            {PREGUNTAS_SUGERIDAS.map((p) => (
              <label key={p} class="opcion-linea">
                <input
                  type="checkbox"
                  checked={preguntas.includes(p)}
                  onChange={() => toggle(preguntas, p, setPreguntas)}
                />
                <span>{p}</span>
              </label>
            ))}
          </div>
          <label class="campo-texto">
            <span>Otra pregunta propia (opcional)</span>
            <input
              type="text"
              value={otraPregunta}
              placeholder="Ej.: ¿Cuánto tiempo dura cada sesión?"
              onInput={(e) => setOtraPregunta((e.target as HTMLInputElement).value)}
            />
          </label>
        </fieldset>
      </div>

      <section class="tarjeta-resumen" aria-labelledby="resumen-titulo">
        <h2 id="resumen-titulo">Tu apunte listo para llevar</h2>
        <p class="nota-privacidad-resumen no-print">
          Este resumen existe solo en tu pantalla mientras no recargues la página. Puedes copiarlo a
          las notas de tu teléfono o imprimirlo.
        </p>

        <pre class="texto-resumen">{resumenTexto}</pre>

        <div class="controles-acciones no-print">
          <button type="button" class="boton-primario" onClick={copiar}>
            {copiado ? 'Copiado al portapapeles' : 'Copiar apunte'}
          </button>
          <button type="button" class="boton-secundario" onClick={() => window.print()}>
            Imprimir / Guardar PDF
          </button>
          <button type="button" class="boton-terciario" onClick={limpiar}>
            Limpiar todo
          </button>
        </div>
      </section>
    </div>
  );
}
