/** Why a Meta report is missing, in words for the admin; `keeps` is how far back Meta stores it. */
export const metaUnavailableMessage = (reason: string, keeps: string): string => {
  switch (reason) {
    case 'not_configured':
      return 'Falta configurar la conexión con Meta en la API.';
    case 'out_of_window':
      return `Meta guarda ${keeps}: este período es anterior.`;
    case 'meta_error':
      return 'Meta no respondió. Actualizá el tablero para reintentar.';
    default:
      return 'Meta devolvió datos con un formato inesperado.';
  }
};

export const META_REQUEST_FAILED = 'No se pudieron consultar los datos de Meta. Actualizá el tablero para reintentar.';
