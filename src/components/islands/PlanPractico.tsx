import { useMemo, useRef, useState } from 'preact/hooks';

type Foco = 'cansancio' | 'ansiedad' | 'sueno' | 'desgano' | 'trabajo';
type Energia = 'baja' | 'media' | 'alta';
type Apoyo = 'en-casa' | 'entender' | 'consultar';

interface AccionPlan {
  readonly titulo: string;
  readonly detalle: string;
  readonly href?: string;
  readonly enlaceTexto?: string;
}

const FOCOS: readonly { id: Foco; etiqueta: string }[] = [
  { id: 'cansancio', etiqueta: 'Agotamiento y sensación de no dar más' },
  { id: 'ansiedad', etiqueta: 'Preocupación constante, nervios o angustia' },
  { id: 'sueno', etiqueta: 'Problemas para dormir o descansar' },
  { id: 'desgano', etiqueta: 'Tristeza, vacío o falta de ganas' },
  { id: 'trabajo', etiqueta: 'Sobrecarga, estrés o mal ambiente en el trabajo' },
];

const ENERGIAS: readonly { id: Energia; etiqueta: string }[] = [
  { id: 'baja', etiqueta: 'Muy poca: necesito pasos mínimos y sin presión' },
  { id: 'media', etiqueta: 'Algo de energía: puedo intentar una o dos cosas concretas' },
  { id: 'alta', etiqueta: 'Con disposición para dar un paso más activo esta semana' },
];

const APOYOS: readonly { id: Apoyo; etiqueta: string }[] = [
  { id: 'en-casa', etiqueta: 'Empezar con ajustes simples en mi rutina' },
  { id: 'entender', etiqueta: 'Entender mejor qué puede estar pasándome' },
  { id: 'consultar', etiqueta: 'Ver opciones reales para consultar en Chile' },
];

function construirPlan(
  foco: Foco,
  energia: Energia,
  habloConAlguien: boolean,
  apoyo: Apoyo,
): AccionPlan[] {
  const acciones: AccionPlan[] = [];

  if (foco === 'ansiedad') {
    acciones.push({
      titulo: 'Bajar la activación física durante 2 minutos',
      detalle:
        'Prueba 3 ciclos de respiración 4–2–6 o el ejercicio de anclaje sensorial 5–4–3–2–1 cuando notes que la cabeza acelera.',
      href: '/herramientas/respiracion-y-anclaje',
      enlaceTexto: 'Abrir ejercicios breves',
    });
  } else if (foco === 'sueno') {
    acciones.push({
      titulo: 'Proteger los últimos 30 minutos antes de acostarte',
      detalle:
        'Bajar pantallas, dejar las pendientes anotadas en papel y mantener un horario parecido al despertar ayuda a recuperar ritmo sin forzar el sueño.',
      href: '/temas/insomnio',
      enlaceTexto: 'Leer guía práctica sobre insomnio',
    });
  } else if (foco === 'trabajo') {
    acciones.push({
      titulo: 'Conocer tus resguardos laborales y de salud',
      detalle:
        'Anota hechos y síntomas fuera del equipo de trabajo, y revisa cómo funcionan las licencias psiquiátricas, las mutualidades y la Ley Karin en Chile.',
      href: '/primera-vez/trabajo-licencias-derechos',
      enlaceTexto: 'Ver guía de trabajo, licencias y derechos',
    });
  } else if (foco === 'desgano') {
    acciones.push({
      titulo: 'Elegir una sola tarea mínima hoy (sin exigirte motivación)',
      detalle:
        'Cuando el ánimo baja, esperar a «tener ganas» paraliza. Una acción breve —ducharte, abrir la ventana o caminar 10 minutos— ya cuenta como avance.',
      href: '/siento/no-tengo-ganas-de-hacer-nada',
      enlaceTexto: 'Leer sobre falta de ganas',
    });
  } else {
    acciones.push({
      titulo: 'Recortar una exigencia no urgente esta semana',
      detalle:
        'El agotamiento sostenido no se arregla empujando más fuerte. Identifica una obligación que puedas postergar, delegar o hacer en versión mínima.',
      href: '/siento/estoy-agotado-y-no-doy-mas',
      enlaceTexto: 'Leer sobre agotamiento',
    });
  }

  if (energia === 'baja') {
    acciones.push({
      titulo: 'Pausa sin culpa: no resolver todo hoy',
      detalle:
        'Con poca energía, el objetivo es cuidarte lo básico (comer, hidratarte y descansar un rato) y dejar cualquier trámite grande para otro día.',
    });
  } else {
    acciones.push({
      titulo: 'Dejar anotado en 5 líneas cómo han estado tus últimas semanas',
      detalle:
        'Ordenar en un apunte breve qué te pasa y desde cuándo quita mucho peso mental, y sirve si decides consultar más adelante.',
      href: '/herramientas/preparar-consulta',
      enlaceTexto: 'Abrir preparador de primera consulta',
    });
  }

  if (!habloConAlguien) {
    acciones.push({
      titulo: 'Romper el silencio con un solo mensaje o llamada breve',
      detalle:
        'No tienes que contar toda tu historia: alcanza con escribir a una persona cercana o usar un canal gratuito y confidencial como Salud Responde (600 360 7777).',
      href: '/primera-vez/que-decir',
      enlaceTexto: 'Ver mensajes listos para copiar',
    });
  } else {
    acciones.push({
      titulo: 'Mantener un contacto breve esta semana con alguien de confianza',
      detalle:
        'Sostener aunque sea una conversación corta o una caminata acompañada protege el ánimo y evita que la sobrecarga se acumule en silencio.',
    });
  }

  if (apoyo === 'consultar' || energia === 'alta') {
    acciones.push({
      titulo: 'Identificar tu ruta real de atención en Chile',
      detalle:
        'Revisa tu CESFAM con Fonasa Copago Cero, las clínicas universitarias a bajo costo o las fundaciones online según tu comuna y presupuesto.',
      href: '/donde',
      enlaceTexto: 'Buscar centros en tu comuna',
    });
  } else if (apoyo === 'entender') {
    acciones.push({
      titulo: 'Observar tus últimas semanas con una autoevaluación breve',
      detalle:
        'El índice OMS-5 (5 preguntas) permite mirar tu nivel de bienestar reciente en menos de un minuto, sin guardar respuestas.',
      href: '/autoevaluacion/oms-5',
      enlaceTexto: 'Hacer autoevaluación OMS-5',
    });
  } else {
    acciones.push({
      titulo: 'Revisar cuánto cuesta atenderse, solo para tener el mapa claro',
      detalle:
        'Saber de antemano que existe cobertura gratuita en APS y bonos Fonasa MLE quita una barrera grande si decides consultar después.',
      href: '/primera-vez/cuanto-cuesta',
      enlaceTexto: 'Ver guía de costos en Chile',
    });
  }

  return acciones;
}

export default function PlanPractico() {
  const [foco, setFoco] = useState<Foco>('cansancio');
  const [energia, setEnergia] = useState<Energia>('media');
  const [habloConAlguien, setHabloConAlguien] = useState(false);
  const [apoyo, setApoyo] = useState<Apoyo>('en-casa');
  const [mostrarPlan, setMostrarPlan] = useState(false);
  const tituloResultado = useRef<HTMLHeadingElement>(null);
  const [copiado, setCopiado] = useState(false);

  const acciones = useMemo(
    () => construirPlan(foco, energia, habloConAlguien, apoyo),
    [foco, energia, habloConAlguien, apoyo],
  );

  const copiarPlan = async () => {
    const texto = [
      'Mi plan práctico para esta semana (orientame.cl)',
      '',
      ...acciones.map((a, i) => `${i + 1}. ${a.titulo}\n   ${a.detalle}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div class="plan-practico">
      <div class="bloque-formulario no-print">
        <fieldset class="grupo-campos">
          <legend>1. ¿Qué es lo que más pesa en estos días?</legend>
          <div class="lista-radios">
            {FOCOS.map((item) => (
              <label key={item.id} class="opcion-linea">
                <input
                  type="radio"
                  name="foco"
                  value={item.id}
                  checked={foco === item.id}
                  onChange={() => setFoco(item.id)}
                />
                <span>{item.etiqueta}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>2. ¿Cuánta energía sientes que tienes hoy?</legend>
          <div class="lista-radios">
            {ENERGIAS.map((item) => (
              <label key={item.id} class="opcion-linea">
                <input
                  type="radio"
                  name="energia"
                  value={item.id}
                  checked={energia === item.id}
                  onChange={() => setEnergia(item.id)}
                />
                <span>{item.etiqueta}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>3. ¿Has podido contarle a alguien cómo te sientes?</legend>
          <div class="lista-radios">
            <label class="opcion-linea">
              <input
                type="radio"
                name="contacto"
                checked={!habloConAlguien}
                onChange={() => setHabloConAlguien(false)}
              />
              <span>Todavía no, o me está costando hablarlo</span>
            </label>
            <label class="opcion-linea">
              <input
                type="radio"
                name="contacto"
                checked={habloConAlguien}
                onChange={() => setHabloConAlguien(true)}
              />
              <span>Sí, al menos una persona cercana sabe cómo ando</span>
            </label>
          </div>
        </fieldset>

        <fieldset class="grupo-campos">
          <legend>4. ¿Qué tipo de siguiente paso te acomoda más ahora?</legend>
          <div class="lista-radios">
            {APOYOS.map((item) => (
              <label key={item.id} class="opcion-linea">
                <input
                  type="radio"
                  name="apoyo"
                  value={item.id}
                  checked={apoyo === item.id}
                  onChange={() => setApoyo(item.id)}
                />
                <span>{item.etiqueta}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div class="controles-acciones">
          <button
            type="button"
            class="boton-primario"
            onClick={() => {
              setMostrarPlan(true);
              requestAnimationFrame(() => tituloResultado.current?.focus());
            }}
          >
            Ver mi plan práctico
          </button>
        </div>
      </div>

      {mostrarPlan && (
        <section class="tarjeta-resumen" aria-labelledby="plan-resultado-titulo" aria-live="polite">
          <h2 id="plan-resultado-titulo" ref={tituloResultado} tabIndex={-1}>
            Cuatro pasos acotados para esta semana
          </h2>
          <p class="nota-privacidad-resumen">
            No hace falta hacer los cuatro ni hacerlos perfectos. Quédate con los uno o dos que
            sientas posibles hoy.
          </p>

          <ol class="lista-plan">
            {acciones.map((accion) => (
              <li key={accion.titulo} class="item-plan">
                <h3>{accion.titulo}</h3>
                <p>{accion.detalle}</p>
                {accion.href && accion.enlaceTexto && (
                  <p class="item-plan-enlace no-print">
                    <a href={accion.href}>{accion.enlaceTexto}</a>
                  </p>
                )}
              </li>
            ))}
          </ol>

          <div class="controles-acciones no-print">
            <button type="button" class="boton-primario" onClick={copiarPlan}>
              {copiado ? 'Plan copiado' : 'Copiar mi plan'}
            </button>
            <button type="button" class="boton-secundario" onClick={() => window.print()}>
              Imprimir / Guardar PDF
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
