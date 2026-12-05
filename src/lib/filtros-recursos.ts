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
