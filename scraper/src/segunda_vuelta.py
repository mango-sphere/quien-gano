"""Resultados de la segunda elección regional: gobernador en las regiones que no llegaron al 30 %.

La ONPE la publica como un proceso aparte (SER2026) con el mismo endpoint de ranking que la
primera vuelta, pero sin el nombre ni el DNI de los candidatos. Como los finalistas son los dos
primeros de la primera vuelta, esos datos se completan desde el reporte de la primera vuelta,
emparejando por código de organización dentro de la misma región.

Por región se piden 2 consultas en un solo lote paralelo: el ranking y el avance del conteo.
"""

from dataclasses import replace
from typing import Any

from loguru import logger

import config
from client import Consulta, OnpeApiError, OnpeClient
from models import Ranking, RegionSegundaVuelta, ReporteProceso, Ubigeo
from resultados import consulta_ranking, listar_regiones, ranking


def consulta_totales(region: Ubigeo) -> Consulta:
    """Consulta del avance del conteo (actas contabilizadas) del gobernador de una región."""
    return Consulta(
        config.ENDPOINT_TOTALES,
        {
            "idEleccion": config.ID_ELECCION_REGIONAL,
            "idAmbitoGeografico": config.AMBITO_NACIONAL,
            "tipoFiltro": config.FILTROS_POR_NIVEL[1],
            "idUbigeoDepartamento": region["ubigeo"],
        },
    )


def completar_candidatos(ranking_: Ranking, primera_vuelta: Ranking, descripcion: str, fallidos: list[str]) -> Ranking:
    """Copia candidato, DNI, foto y estado del JNE de la primera vuelta, por código de organización.

    Si una organización no aparece en la primera vuelta, se deja sin candidato y se anota en ``fallidos``.
    """
    por_codigo = {p.codigo: p for p in primera_vuelta.values()}
    completo: Ranking = {}
    for puesto, participante in ranking_.items():
        origen = por_codigo.get(participante.codigo)
        if origen is None:
            fallidos.append(f"{descripcion}: la organización {participante.codigo} no está en la primera vuelta")
            logger.warning("{}: sin datos de primera vuelta para {}", descripcion, participante.organizacion)
            completo[puesto] = participante
            continue
        completo[puesto] = replace(
            participante,
            candidato=origen.candidato,
            dni=origen.dni,
            url_foto=origen.url_foto,
            estado_jne=origen.estado_jne,
        )
    return completo


def construir_regiones(
    client: OnpeClient, primera_vuelta: ReporteProceso, fallidos: list[str]
) -> list[RegionSegundaVuelta]:
    """Ranking y avance del conteo de cada región en segunda vuelta, en un lote de consultas paralelas.

    Una región cuyo ranking o avance no se pudo consultar se anota en ``fallidos`` y se omite:
    sin el avance no se puede decir si el resultado es definitivo.
    """
    gobernador_1ra = {r.ubigeo: r.gobernador for r in primera_vuelta.regiones}
    regiones = listar_regiones(client)
    respuestas = client.get_many(
        [
            consulta
            for region in regiones
            for consulta in (consulta_ranking(config.ID_ELECCION_REGIONAL, region["ubigeo"]), consulta_totales(region))
        ]
    )

    resultado: list[RegionSegundaVuelta] = []
    for region, resp_ranking, resp_totales in zip(regiones, respuestas[0::2], respuestas[1::2], strict=True):
        armada = armar_region(region, resp_ranking, resp_totales, gobernador_1ra.get(region["ubigeo"], {}), fallidos)
        if armada is not None:
            resultado.append(armada)
    return resultado


def armar_region(
    region: Ubigeo,
    resp_ranking: Any | OnpeApiError,
    resp_totales: Any | OnpeApiError,
    gobernador_1ra: Ranking,
    fallidos: list[str],
) -> RegionSegundaVuelta | None:
    """Arma una región a partir del ``data`` de sus dos consultas (ranking y avance del conteo).

    Si alguna de las dos es un error, lo anota en ``fallidos`` y devuelve ``None``:
    sin el avance no se puede decir si el resultado es definitivo.
    """
    descripcion = f"gobernador 2da vuelta {region['nombre']} ({region['ubigeo']})"
    error = next((r for r in (resp_ranking, resp_totales) if isinstance(r, OnpeApiError)), None)
    if error is not None:
        fallidos.append(f"{descripcion}: {error}")
        logger.warning("Falló {}: {}", descripcion, error)
        return None

    totales: dict[str, Any] = resp_totales
    armada = RegionSegundaVuelta(
        ubigeo=region["ubigeo"],
        nombre=region["nombre"],
        actas_contabilizadas=totales["actasContabilizadas"],
        fecha_actualizacion=totales["fechaActualizacion"],
        gobernador=completar_candidatos(ranking(resp_ranking), gobernador_1ra, descripcion, fallidos),
    )
    _log_region(armada)
    return armada


def _log_region(region: RegionSegundaVuelta) -> None:
    """Registra quién va primero en la región y con cuántas actas contabilizadas."""
    primero = region.gobernador.get(1)
    detalle = (
        f"1º {primero.candidato or '(sin nombre)'} — {primero.organizacion} ({primero.porcentaje_validos} %)"
        if primero
        else "sin resultados"
    )
    logger.info("{}: {} · {} % actas", region.nombre, detalle, region.actas_contabilizadas)
