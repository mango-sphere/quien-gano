# Cambios

Los cambios importantes de cada versión de la página. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones siguen
[versionado semántico](https://semver.org/lang/es/). La versión está en `frontend/package.json`.

## 1.3.0 - 2026-12-23

### Cambiado

- Resultados finales de la segunda vuelta, al corte de la ONPE del 17 de diciembre: las 15 regiones
  llegaron al 100 % de actas contabilizadas. Lima, Loreto, Piura y Puno ya muestran a su ganador;
  ninguna región cambia de líder respecto del corte del 14 de diciembre.

### Agregado

- Consulta manual de la segunda vuelta para cuando la ONPE no deja entrar al navegador del scraper
  (desde diciembre está detrás de Cloudflare): un fragmento para la consola del navegador guarda las
  respuestas y `aplicar_consulta_manual.py` las carga en los datos.

## 1.2.0 - 2026-12-14

### Cambiado

- Datos de la segunda vuelta al corte de la ONPE del 14 de diciembre. Once regiones llegaron al
  100 % de actas contabilizadas y ya muestran a su ganador: Amazonas, Áncash, Arequipa, Cajamarca,
  Junín, La Libertad, Lambayeque, Moquegua, Pasco, Tacna y Tumbes. En Lima, Loreto, Piura y Puno
  sigue adelante el mismo candidato, con más del 98 % de actas. Ninguna región cambia de líder.

## 1.1.3 - 2026-12-10

### Cambiado

- Datos de la segunda vuelta al corte de la ONPE del 10 de diciembre. Loreto pasa al 97.7 % de actas
  contabilizadas y Fernando Meléndez Celis sigue adelante con el 50.4 %; Cajamarca pasa al 99.6 %.
  En las demás regiones no cambia nada visible y ninguna llegó todavía al 100 %.

## 1.1.2 - 2026-12-08

### Cambiado

- Datos de la segunda vuelta al corte de la ONPE del 8 de diciembre. En Loreto ahora va adelante
  Fernando Meléndez Celis (Alianza para el Progreso), con el 93.6 % de actas contabilizadas; en las
  demás regiones sigue adelante el mismo candidato, casi todas por encima del 99 % de actas.

## 1.1.1 - 2026-12-07

### Corregido

- En celular, el sello «Va adelante» ya no se aprieta en dos líneas ni cruza la línea entre los
  finalistas: si no cabe junto a la foto, va debajo.
- En celular, el porcentaje de la primera vuelta se parte entre la etiqueta y el número, en una
  caja de esquinas suaves.

## 1.1.0 - 2026-12-07

Resultados de la segunda elección regional (6 de diciembre) en las 15 regiones donde nadie llegó
al 30 %.

### Agregado

- Scraper de la segunda vuelta (`uv run src/main_2da_vuelta.py`): ranking de gobernador y % de actas
  contabilizadas de cada región. Los nombres y fotos se completan con los de la primera vuelta,
  porque la ONPE no los trae.
- En esas regiones la tarjeta muestra a los dos finalistas con su porcentaje en segunda vuelta y el
  % de actas contabilizadas. Quien va primero lleva el sello «Va adelante», que pasa a «Ganador»
  cuando la ONPE contabiliza todas las actas.
- Bajo cada finalista, su porcentaje en la primera vuelta, para comparar. Los finalistas van en el
  orden de la primera vuelta, así se nota cuando el segundo pasa adelante (6 de las 15 regiones).
- La versión de la página en el pie.

### Cambiado

- La lista de regiones, el orden por porcentaje, «Quién lidera», el texto y la imagen al compartir
  usan al primero de la segunda vuelta donde ya la hubo.
- La fecha de los datos es la del último corte de la segunda vuelta.

## 1.0.0 - 2026-11-21

Primera versión estable: resultados de gobiernos regionales, alcaldías provinciales y distritales,
buscador, páginas por lugar para compartir y conteo de visitas.

### Agregado

- Conteo de visitas con Cloudflare Web Analytics, sin cookies ni seguimiento entre sitios. Solo se
  carga en el sitio publicado, y el pie de página lo avisa.

## 0.3.0 - 2026-11-21

### Agregado

- Página propia para cada uno de los 1696 distritos (`/cusco/cusco/san-sebastian/`), con su
  resultado y un enlace a los demás distritos de la provincia. El buscador lleva a ella.
- Vista previa al compartir (Open Graph): cada página tiene título, descripción e imagen propios,
  con el ganador o los dos que van a segunda vuelta, su foto y el logo del partido.
- Botones para compartir junto al título: «Compartir» (menú del celular o copiar el enlace en la
  computadora) y WhatsApp, con el mensaje «Mira quién ganó en <lugar>».

### Cambiado

- En la lista de distritos de una provincia, cada tarjeta lleva a la página del distrito.
- El pie de página queda abajo también en las páginas cortas.

## 0.2.0 - 2026-11-20

### Agregado

- Autoría en el pie de página, con enlaces a LinkedIn y GitHub.

### Cambiado

- La portada dice el nombre completo de la elección: «Elecciones Regionales y Municipales 2026».
- La barra superior solo muestra la marca: se quitaron la versión y la fecha de los datos.

### Corregido

- La barra superior queda en una línea en pantallas de 360 y 375 px.

## 0.1.0 - 2026-11-19

Primera versión publicada en [quiengano.mangosphere.tech](https://quiengano.mangosphere.tech).

### Agregado

- Scraper de los resultados de la ONPE (gobierno regional, alcaldías provinciales y distritales),
  con fotos y motivos de las candidaturas del JNE.
- Página estática con los resultados de las 25 regiones y 196 provincias.
- Portada «¿Quién ganó?», sección «Quién lidera» y buscador de regiones, provincias y distritos.
- Pie de página con las fuentes (ONPE y JNE) y el aviso de sitio no oficial.

