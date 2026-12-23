"""Actualiza la segunda vuelta con respuestas de la ONPE guardadas desde el navegador.

Sirve cuando la ONPE no deja entrar al navegador del scraper: las consultas las hace una persona
con ``consola/consulta-2da-vuelta.js`` y aquí solo se leen. Se reemplazan las regiones que vienen
en el archivo y las demás se quedan como estaban en ``resultados-2da-vuelta.json``.

Uso (desde ``scraper/``)::

    uv run src/aplicar_consulta_manual.py [ruta/al/archivo.json]

Sin ruta, lee ``data/2026-erm/consulta-manual-2da-vuelta.json``.
"""

import json
import sys
from dataclasses import asdict, replace
from datetime import datetime
from pathlib import Path
from typing import Any

from loguru import logger

import config
from analisis import aplanar_segunda_vuelta
from client import OnpeApiError
from models import RegionSegundaVuelta, Ubigeo
from segunda_vuelta import armar_region
from storage import cargar_json, cargar_segunda_vuelta, guardar_csv, guardar_json, ruta_salida


def extraer_data(payload: dict[str, Any], descripcion: str) -> Any | OnpeApiError:
    """El campo ``data`` de una respuesta de la API, o el error si la ONPE indicó ``success: false``."""
    if not payload.get("success"):
        return OnpeApiError(f"La API respondió success=false en {descripcion}: {payload.get('message')}")
    return payload["data"]


def main() -> None:
    """Reescribe ``data/2026-erm/resultados-2da-vuelta.{json,csv}`` con las regiones consultadas a mano."""
    origen = Path(sys.argv[1]) if len(sys.argv) > 1 else config.CONSULTA_MANUAL_2DA_VUELTA
    consulta = json.loads(origen.read_text(encoding="utf-8"))
    destino = ruta_salida("resultados", vuelta=config.VUELTA_2)
    anterior = cargar_segunda_vuelta(destino)
    gobernador_1ra = {r.ubigeo: r.gobernador for r in cargar_json(ruta_salida("completo")).regiones}

    respuestas: dict[str, dict[str, Any]] = consulta["respuestas"]
    desconocidos = respuestas.keys() - {r.ubigeo for r in anterior.regiones}
    if desconocidos:
        raise ValueError(f"Ubigeos que no están en la segunda vuelta: {sorted(desconocidos)}")

    fallidos = list(anterior.fallidos)
    regiones: list[RegionSegundaVuelta] = []
    for region in anterior.regiones:
        respuesta = respuestas.get(region.ubigeo)
        if respuesta is None:
            regiones.append(region)
            continue
        ubigeo = Ubigeo(nombre=region.nombre, ubigeo=region.ubigeo)
        actualizada = armar_region(
            ubigeo,
            extraer_data(respuesta["participantes"], f"participantes de {region.ubigeo}"),
            extraer_data(respuesta["totales"], f"totales de {region.ubigeo}"),
            gobernador_1ra.get(region.ubigeo, {}),
            fallidos,
        )
        regiones.append(actualizada or region)

    generado_en = datetime.fromisoformat(consulta["generado_en"]).astimezone().isoformat(timespec="seconds")
    reporte = replace(anterior, generado_en=generado_en, regiones=regiones, fallidos=fallidos)
    guardar_json(reporte, destino)
    guardar_csv(aplanar_segunda_vuelta(asdict(reporte)), ruta_salida("resultados", "csv", vuelta=config.VUELTA_2))
    logger.success("{} regiones procesadas desde {}", len(respuestas), origen)


if __name__ == "__main__":
    main()
