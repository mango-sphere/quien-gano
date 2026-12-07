/**
 * Contrato de datos del handoff: un objeto indexado por clave.
 *
 * - `REG|<Región>` → gobierno regional
 * - `<Región>|<Provincia>` → alcaldía provincial
 * - `<Región>|<Provincia>|<Distrito>` → alcaldía distrital
 */
export type Candidato = {
  name: string;
  party: string;
  sym?: string;
  /** Porcentaje de votos válidos con 1 decimal, p. ej. `"34.2"`. */
  pct: string;
  logo?: string;
  /** Agregado al contrato del handoff: foto del candidato. Sin ella se muestra el marcador "FOTO". */
  photo?: string;
  /** Agregado al contrato del handoff: por qué no hay candidato con nombre (según el JNE). */
  reason?: string;
};

/** Segunda elección regional: los dos finalistas, el que va primero en `a`. */
export type SegundaVuelta = {
  a: Candidato;
  b: Candidato;
  /** Porcentaje de actas contabilizadas por la ONPE, con 1 decimal: `"90.6"`. */
  actas: string;
  /** Todas las actas contabilizadas: el primero ya es el ganador. Aparte de `actas`, que al redondear puede marcar "100.0" sin estarlo. */
  completo: boolean;
};

export type Resultado = {
  a: Candidato;
  /** Ausente si solo hubo un candidato. */
  b?: Candidato;
  /** Solo en los gobiernos regionales que fueron a segunda vuelta, cuando la ONPE ya tiene resultados. */
  vuelta2?: SegundaVuelta;
};

export type Resultados = Record<string, Resultado>;

export type Meta = {
  proceso: string;
  generadoEn: string;
  fuente: string;
};
