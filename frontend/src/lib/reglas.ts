import type { Candidato, Resultado } from "./tipos";

const UMBRAL_PCT = 30;

export type TipoEleccion = "regional" | "alcaldia";

/**
 * Gobierno regional: hay ganador si el primero tiene ≥ 30 % de los votos válidos; si no,
 * los dos primeros van a segunda vuelta.
 * Alcaldías provinciales y distritales: siempre hay ganador (mayoría simple).
 */
export function vaASegundaVuelta(resultado: Resultado, tipo: TipoEleccion): boolean {
  if (tipo === "alcaldia") return false;
  return parseFloat(resultado.a.pct) < UMBRAL_PCT;
}

/** Quien va primero en el lugar: el de la segunda vuelta si ya hay resultados, si no el de la primera. */
export function lider(resultado: Resultado): Candidato {
  return resultado.vuelta2?.a ?? resultado.a;
}

export type Finalista = {
  candidato: Candidato;
  /** Su porcentaje en la primera vuelta, si se encuentra, para comparar. */
  pctPrimera?: string;
  /** Va primero en la segunda vuelta. */
  adelante: boolean;
};

/**
 * Los dos finalistas de la segunda vuelta en el orden de la primera vuelta, para que se note cuando
 * el segundo de la primera es quien va adelante en la segunda. Se emparejan por partido: en cada
 * región, los finalistas son los dos primeros de la primera vuelta.
 */
export function finalistasEnOrden(resultado: Resultado): Finalista[] {
  const { vuelta2 } = resultado;
  if (!vuelta2) return [];
  const primeraVuelta = [resultado.a, resultado.b].filter((c): c is Candidato => c !== undefined);
  const posicionPrimera = (c: Candidato) => {
    const i = primeraVuelta.findIndex((p) => p.party === c.party);
    return i === -1 ? primeraVuelta.length : i;
  };
  return [vuelta2.a, vuelta2.b]
    .map((candidato) => ({
      candidato,
      pctPrimera: primeraVuelta.find((p) => p.party === candidato.party)?.pct,
      adelante: candidato === vuelta2.a,
    }))
    .sort((x, y) => posicionPrimera(x.candidato) - posicionPrimera(y.candidato));
}
