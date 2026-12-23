/*
 * Consulta manual de la segunda vuelta regional, desde tu navegador.
 *
 * Sirve cuando la ONPE no deja entrar al navegador del scraper. Lo corres tú, con tu sesión
 * normal, y hace las mismas consultas que harías abriendo los enlaces a mano, una por una.
 *
 * Uso:
 *   1. Entra a https://resultadoelectoral.onpe.gob.pe/main/alcance-electoral y espera a que cargue.
 *   2. Abre la consola (F12 → Consola), pega todo este archivo y presiona Enter.
 *   3. Se descarga consulta-manual-2da-vuelta.json. Muévelo a data/2026-erm/ y corre, desde scraper/:
 *        uv run src/aplicar_consulta_manual.py
 *
 * Edita UBIGEOS con las regiones que quieras actualizar (las que no llegaban al 100 % de actas).
 */
(async () => {
  const UBIGEOS = ["140000", "150000", "190000", "200000"]; // Lima, Loreto, Piura, Puno
  const PAUSA_MS = 1500;
  const API = "/presentacion-backend/resumen-general";

  const consultar = async (endpoint, ubigeo) => {
    const params = new URLSearchParams({
      idEleccion: "1",
      idAmbitoGeografico: "1",
      tipoFiltro: "ubigeo_nivel_01",
      idUbigeoDepartamento: ubigeo,
    });
    const respuesta = await fetch(`${API}/${endpoint}?${params}`);
    if (!respuesta.ok) {
      throw new Error(`${respuesta.status} en ${endpoint} de ${ubigeo}`);
    }
    await new Promise((listo) => setTimeout(listo, PAUSA_MS));
    return respuesta.json();
  };

  const respuestas = {};
  for (const ubigeo of UBIGEOS) {
    respuestas[ubigeo] = {
      participantes: await consultar("participantes", ubigeo),
      totales: await consultar("totales", ubigeo),
    };
    console.log(`${ubigeo}: ${respuestas[ubigeo].totales.data?.actasContabilizadas} % de actas`);
  }

  const salida = { generado_en: new Date().toISOString(), respuestas };
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([JSON.stringify(salida, null, 2)], { type: "application/json" }));
  enlace.download = "consulta-manual-2da-vuelta.json";
  enlace.click();
  console.log("Listo: se descargó consulta-manual-2da-vuelta.json");
})();
