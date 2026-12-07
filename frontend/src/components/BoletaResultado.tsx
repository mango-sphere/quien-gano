"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, type MouseEvent } from "react";

import { finalistasEnOrden } from "@/lib/reglas";
import type { Candidato, Resultado, SegundaVuelta } from "@/lib/tipos";
import type { Fila } from "@/lib/vista";

import styles from "./BoletaResultado.module.css";
import { Retrato, type TamanoRetrato } from "./Retrato";

type Props = Fila &
  (
    | { variante: "fila"; numero: number }
    | { variante: "destacada"; etiqueta: string }
  );

const TAMANOS = {
  fila: { retrato: { foto: 84, logo: 46 }, nombre: styles.nombreFila, pct: styles.pctFila },
  destacada: { retrato: { foto: 120, logo: 60 }, nombre: styles.nombreDestacada, pct: styles.pctDestacada },
};

const RETRATO_FINALISTA: TamanoRetrato = { foto: 68, logo: 38 };

export function BoletaResultado(props: Props) {
  const { lugar, resultado, segundaVuelta, enlace, variante } = props;
  const router = useRouter();
  const idTitulo = useId();

  const abrir = (e: MouseEvent<HTMLElement>) => {
    if (!enlace || (e.target as HTMLElement).closest("a")) return;
    router.push(enlace.href);
  };

  const Titulo = variante === "destacada" ? "h3" : "h4";
  const estado = estadoDe(resultado, segundaVuelta);

  return (
    <article
      aria-labelledby={idTitulo}
      onClick={enlace ? abrir : undefined}
      className={[
        styles.boleta,
        variante === "destacada" ? styles.destacada : styles.fila,
        enlace && styles.abrible,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {variante === "fila" && (
        <div aria-hidden="true" className={styles.numero}>
          {String(props.numero).padStart(2, "0")}
        </div>
      )}
      <div className={styles.contenido}>
        <header className={`${styles.cabecera} ${estado === "ganador" ? styles.cabeceraGanador : styles.cabeceraVuelta}`}>
          <div className={styles.lugar}>
            {variante === "destacada" && <span className={styles.etiquetaCargo}>{props.etiqueta}</span>}
            <Titulo id={idTitulo} className={variante === "destacada" ? styles.lugarDestacado : styles.lugarFila}>
              {lugar}
            </Titulo>
          </div>
          <EtiquetaEstado estado={estado} />
        </header>

        {resultado.vuelta2 ? (
          <ResultadoSegundaVuelta vuelta2={resultado.vuelta2} resultado={resultado} />
        ) : segundaVuelta && resultado.b ? (
          <SegundaVuelta a={resultado.a} b={resultado.b} />
        ) : (
          <Ganador candidato={resultado.a} {...TAMANOS[variante]} />
        )}

        {enlace && (
          <Link href={enlace.href} className={styles.abrir}>
            {enlace.texto}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </article>
  );
}

type Estado = "ganador" | "segundaVuelta";

/**
 * Con resultados de segunda vuelta, el lugar sigue "en segunda vuelta" hasta que la ONPE contabiliza
 * todas las actas: en las regiones parejas el primero todavía puede cambiar.
 */
function estadoDe(resultado: Resultado, segundaVuelta: boolean): Estado {
  if (resultado.vuelta2) return resultado.vuelta2.completo ? "ganador" : "segundaVuelta";
  return segundaVuelta ? "segundaVuelta" : "ganador";
}

function EtiquetaEstado({ estado }: { estado: Estado }) {
  return (
    <span className={`${styles.estado} ${estado === "ganador" ? styles.estadoGanador : styles.estadoVuelta}`}>
      {estado === "ganador" ? "Ganador" : "Segunda vuelta"}
    </span>
  );
}

function Ganador({ candidato, retrato, nombre, pct }: { candidato: Candidato } & (typeof TAMANOS)["fila"]) {
  return (
    <div className={styles.ganador}>
      <Retrato candidato={candidato} tamano={retrato} />
      <div className={styles.persona}>
        <span className={nombre}>{candidato.name}</span>
        {candidato.reason && <span className={styles.motivo}>{candidato.reason}</span>}
        <span className={styles.partido}>{candidato.party}</span>
      </div>
      <span className={`${styles.pct} ${pct}`}>
        {candidato.pct}
        <span className={styles.signoPct}>%</span>
      </span>
    </div>
  );
}

function SegundaVuelta({ a, b }: { a: Candidato; b: Candidato }) {
  return (
    <>
      <div className={styles.dosColumnas}>
        <Finalista candidato={a} lado="izquierda" />
        <Finalista candidato={b} lado="derecha" />
      </div>
      <p className={styles.nota}>Nadie llegó al 30 % de los votos válidos: se vuelve a votar.</p>
    </>
  );
}

const LADOS = ["izquierda", "derecha"] as const;

/** Los finalistas en el orden de la primera vuelta; el sello va con quien va primero en la segunda. */
function ResultadoSegundaVuelta({ vuelta2, resultado }: { vuelta2: SegundaVuelta; resultado: Resultado }) {
  const sello = vuelta2.completo ? "Ganador" : "Va adelante";
  return (
    <>
      <div className={styles.dosColumnas}>
        {finalistasEnOrden(resultado).map(({ candidato, pctPrimera, adelante }, i) => (
          <Finalista
            key={candidato.party}
            candidato={candidato}
            lado={LADOS[i]}
            sello={adelante ? sello : undefined}
            pctPrimera={pctPrimera}
          />
        ))}
      </div>
      <p className={styles.nota}>
        {vuelta2.completo
          ? "Resultado de la segunda vuelta, con todas las actas contabilizadas."
          : `Segunda vuelta con el ${vuelta2.actas} % de actas contabilizadas.`}
      </p>
    </>
  );
}

type PropsFinalista = {
  candidato: Candidato;
  lado: "izquierda" | "derecha";
  /** Solo para quien va primero en la segunda vuelta: "Va adelante" o, con todo contado, "Ganador". */
  sello?: string;
  /** En la segunda vuelta, su porcentaje en la primera, como punto de comparación. */
  pctPrimera?: string;
};

function Finalista({ candidato, lado, sello, pctPrimera }: PropsFinalista) {
  return (
    <div className={[styles.finalista, styles[lado], sello && styles.finalistaLider].filter(Boolean).join(" ")}>
      <div className={styles.retratoConSello}>
        <Retrato candidato={candidato} tamano={RETRATO_FINALISTA} />
        {sello && <span className={styles.sello}>{sello}</span>}
      </div>
      <span className={styles.pctFinalista}>{candidato.pct}%</span>
      <span className={styles.nombreFinalista}>{candidato.name}</span>
      {candidato.reason && <span className={styles.motivo}>{candidato.reason}</span>}
      <span className={styles.partidoFinalista}>{candidato.party}</span>
      {pctPrimera && (
        <span className={styles.primeraVuelta}>
          <span>1.ª vuelta:</span> <span>{pctPrimera} %</span>
        </span>
      )}
    </div>
  );
}
