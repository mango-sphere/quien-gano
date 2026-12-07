"""Punto de entrada de la segunda vuelta regional: descarga el ranking y el avance de cada región.

Requiere haber corrido antes ``main.py`` (primera vuelta): de ahí salen el nombre, el DNI y la
foto de los finalistas, que la ONPE no trae en la segunda vuelta.

Uso (desde ``scraper/``)::

    uv run src/main_2da_vuelta.py
"""

from dataclasses import asdict
from datetime import datetime

from loguru import logger

import config
from analisis import aplanar_segunda_vuelta
from client import OnpeClient
from main import formatear_duracion
from models import ReporteSegundaVuelta
from segunda_vuelta import construir_regiones
from storage import cargar_json, guardar_csv, guardar_json, ruta_salida


def main() -> None:
    """Guarda ``data/2026-erm/resultados-2da-vuelta.{json,csv}``."""
    inicio = datetime.now().astimezone()
    primera_vuelta = cargar_json(ruta_salida("completo"))
    fallidos: list[str] = []

    with OnpeClient() as client:
        proceso = client.get(config.ENDPOINT_PROCESO_ACTIVO)["acronimo"]
        logger.info("Proceso {}", proceso)
        regiones = construir_regiones(client, primera_vuelta, fallidos)

    reporte = ReporteSegundaVuelta(
        proceso=proceso,
        fuente=config.BASE_URL,
        generado_en=inicio.isoformat(timespec="seconds"),
        regiones=regiones,
        fallidos=fallidos,
    )
    guardar_json(reporte, ruta_salida("resultados", vuelta=config.VUELTA_2))
    guardar_csv(aplanar_segunda_vuelta(asdict(reporte)), ruta_salida("resultados", "csv", vuelta=config.VUELTA_2))
    logger.success("{} regiones guardadas en {}", len(regiones), config.PROCESO_DIR)

    for fallo in fallidos:
        logger.warning("Faltante: {}", fallo)
    logger.info("Se demoró {}", formatear_duracion(datetime.now().astimezone() - inicio))


if __name__ == "__main__":
    main()
