import { useEffect, useState } from 'preact/hooks';

interface FaseRespiracion {
  readonly etiqueta: string;
  readonly indicacion: string;
  readonly segundos: number;
  readonly escala: 'inhalar' | 'sostener' | 'exhalar';
}

const RITMOS: Record<
  'suave' | 'cuadrada',
  { nombre: string; detalle: string; fases: readonly FaseRespiracion[] }
> = {
  suave: {
    nombre: 'Respiración 4–2–6 (calma rápida)',
    detalle: 'Alargar la exhalación ayuda a desacelerar el pulso y bajar la tensión física.',
    fases: [
      {
        etiqueta: 'Inhala',
        indicacion: 'Toma aire suavemente por la nariz',
        segundos: 4,
        escala: 'inhalar',
      },
      {
        etiqueta: 'Sostén',
        indicacion: 'Mantén el aire sin apretar los hombros',
        segundos: 2,
        escala: 'sostener',
      },
      {
        etiqueta: 'Exhala',
        indicacion: 'Suelta el aire despacio por la boca',
        segundos: 6,
        escala: 'exhalar',
      },
    ],
  },
  cuadrada: {
    nombre: 'Respiración 4–4–4–4 (foco estable)',
    detalle: 'Ritmo parejo útil cuando la mente está acelerada o dispersa.',
    fases: [
      {
        etiqueta: 'Inhala',
        indicacion: 'Inhala despacio contando hasta 4',
        segundos: 4,
        escala: 'inhalar',
      },
      {
        etiqueta: 'Sostén',
        indicacion: 'Mantén el aire con calma',
        segundos: 4,
        escala: 'sostener',
      },
      {
        etiqueta: 'Exhala',
        indicacion: 'Suelta el aire contando hasta 4',
        segundos: 4,
        escala: 'exhalar',
      },
      {
        etiqueta: 'Pausa',
        indicacion: 'Descansa antes de la siguiente inhalación',
        segundos: 4,
        escala: 'exhalar',
      },
    ],
  },
};

const PASOS_ANCLAJE = [
  {
    numero: 5,
    sentido: 'Vista',
    consigna: 'Nombra en silencio 5 cosas que puedas ver a tu alrededor ahora mismo.',
    ejemplo:
      'Ej.: el marco de la ventana, una taza, una sombra en la pared, el color de tu ropa, una planta.',
  },
  {
    numero: 4,
    sentido: 'Tacto',
    consigna: 'Nota 4 sensaciones físicas que puedas sentir con el cuerpo.',
    ejemplo:
      'Ej.: tus pies apoyados en el suelo, el respaldo de la silla, la temperatura del aire, tus manos.',
  },
  {
    numero: 3,
    sentido: 'Oído',
    consigna: 'Presta atención a 3 sonidos distintos, cercanos o lejanos.',
    ejemplo: 'Ej.: tráfico afuera, un electrodoméstico, voces lejanas o tu propia respiración.',
  },
  {
    numero: 2,
    sentido: 'Olfato',
    consigna: 'Identifica 2 aromas presentes (o recuerda 2 olores que te resulten familiares).',
    ejemplo: 'Ej.: café, jabón, aire de la ventana, papel o ropa limpia.',
  },
  {
    numero: 1,
    sentido: 'Presente',
    consigna:
      'Nota 1 sabor en tu boca o da 1 respiración lenta sintiendo el peso de tus pies en el suelo.',
    ejemplo:
      'No hace falta que el malestar desaparezca por completo: basta con volver unos segundos al aquí y ahora.',
  },
] as const;

export default function EjerciciosCalma() {
  const [ritmo, setRitmo] = useState<'suave' | 'cuadrada'>('suave');
  const [activo, setActivo] = useState(false);
  const [indiceFase, setIndiceFase] = useState(0);
  const [restantes, setRestantes] = useState<number>(RITMOS.suave.fases[0].segundos);
  const [ciclos, setCiclos] = useState(0);

  const [pasoAnclaje, setPasoAnclaje] = useState(0);

  const configuracion = RITMOS[ritmo];
  const faseActual = configuracion.fases[indiceFase] ?? configuracion.fases[0];

  useEffect(() => {
    if (!activo) return;
    const id = window.setInterval(() => {
      setRestantes((prev) => {
        if (prev > 1) return prev - 1;
        setIndiceFase((idx) => {
          const siguiente = (idx + 1) % configuracion.fases.length;
          if (siguiente === 0) setCiclos((c) => c + 1);
          setRestantes(configuracion.fases[siguiente].segundos);
          return siguiente;
        });
        return prev;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activo, configuracion]);

  const cambiarRitmo = (nuevo: 'suave' | 'cuadrada') => {
    setActivo(false);
    setRitmo(nuevo);
    setIndiceFase(0);
    setRestantes(RITMOS[nuevo].fases[0].segundos);
    setCiclos(0);
  };

  const reiniciarRespiracion = () => {
    setActivo(false);
    setIndiceFase(0);
    setRestantes(configuracion.fases[0].segundos);
    setCiclos(0);
  };

  const anclajeActual = PASOS_ANCLAJE[pasoAnclaje];
  const anclajeTerminado = pasoAnclaje >= PASOS_ANCLAJE.length;

  return (
    <div class="herramienta-calma">
      <section class="tarjeta-herramienta" aria-labelledby="respiracion-titulo">
        <div class="cabecera-bloque">
          <p class="eyebrow">Ejercicio 1 · 1 a 3 minutos</p>
          <h2 id="respiracion-titulo">Respiración guiada</h2>
          <p class="bajada-herramienta">{configuracion.detalle}</p>
        </div>

        <div class="selector-ritmo" role="group" aria-label="Elegir ritmo de respiración">
          <button
            type="button"
            class={`boton-chip ${ritmo === 'suave' ? 'activo' : ''}`}
            aria-pressed={ritmo === 'suave'}
            onClick={() => cambiarRitmo('suave')}
          >
            {RITMOS.suave.nombre}
          </button>
          <button
            type="button"
            class={`boton-chip ${ritmo === 'cuadrada' ? 'activo' : ''}`}
            aria-pressed={ritmo === 'cuadrada'}
            onClick={() => cambiarRitmo('cuadrada')}
          >
            {RITMOS.cuadrada.nombre}
          </button>
        </div>

        <div class="panel-respiracion">
          <div
            class={`circulo-respiracion ${activo ? `fase-${faseActual.escala}` : ''}`}
            aria-hidden="true"
          >
            <span class="segundos-numero">{restantes}s</span>
            <span class="fase-etiqueta">{activo ? faseActual.etiqueta : 'Listo'}</span>
          </div>

          <div class="estado-respiracion" aria-live="polite">
            <p class="indicacion-principal">
              {activo
                ? `${faseActual.etiqueta}: ${faseActual.indicacion}.`
                : 'Pulsa iniciar cuando quieras probar 3 o 4 ciclos a tu ritmo.'}
            </p>
            <p class="contador-ciclos">
              {ciclos === 0
                ? 'Puedes detenerte en cualquier momento.'
                : ciclos === 1
                  ? '1 ciclo completado.'
                  : `${ciclos} ciclos completados.`}
            </p>
          </div>
        </div>

        <div class="controles-acciones">
          <button type="button" class="boton-primario" onClick={() => setActivo((v) => !v)}>
            {activo ? 'Pausar' : ciclos > 0 ? 'Continuar' : 'Iniciar respiración'}
          </button>
          <button type="button" class="boton-secundario" onClick={reiniciarRespiracion}>
            Reiniciar
          </button>
        </div>
      </section>

      <section class="tarjeta-herramienta" aria-labelledby="anclaje-titulo">
        <div class="cabecera-bloque">
          <p class="eyebrow">Ejercicio 2 · Poner los pies en la tierra</p>
          <h2 id="anclaje-titulo">Anclaje sensorial 5–4–3–2–1</h2>
          <p class="bajada-herramienta">
            Cuando los pensamientos aceleran o la angustia desborda, dirigir la atención a los cinco
            sentidos ayuda a volver al presente sin pelear con lo que sientes.
          </p>
        </div>

        {!anclajeTerminado ? (
          <div class="panel-anclaje" aria-live="polite">
            <p class="anclaje-progreso">
              Paso {pasoAnclaje + 1} de {PASOS_ANCLAJE.length} · {anclajeActual.sentido} (
              {anclajeActual.numero})
            </p>
            <p class="anclaje-consigna">{anclajeActual.consigna}</p>
            <p class="anclaje-ejemplo">{anclajeActual.ejemplo}</p>

            <div class="controles-acciones">
              <button
                type="button"
                class="boton-primario"
                onClick={() => setPasoAnclaje((p) => p + 1)}
              >
                {pasoAnclaje === PASOS_ANCLAJE.length - 1
                  ? 'Terminar ejercicio'
                  : 'Siguiente sentido'}
              </button>
              {pasoAnclaje > 0 && (
                <button
                  type="button"
                  class="boton-secundario"
                  onClick={() => setPasoAnclaje((p) => Math.max(0, p - 1))}
                >
                  Paso anterior
                </button>
              )}
            </div>
          </div>
        ) : (
          <div class="panel-anclaje" aria-live="polite">
            <p class="anclaje-consigna">Recorrido completado.</p>
            <p class="anclaje-ejemplo">
              Tómate un segundo para notar cómo se siente tu cuerpo ahora respecto a hace dos
              minutos. Si te sirvió, puedes repetirlo cuando lo necesites o revisar un siguiente
              paso más abajo.
            </p>
            <div class="controles-acciones">
              <button type="button" class="boton-secundario" onClick={() => setPasoAnclaje(0)}>
                Repetir anclaje 5–4–3–2–1
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
