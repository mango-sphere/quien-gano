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
