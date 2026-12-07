# Frontend

Página web de **¿Quién ganó?**: muestra quién ganó, o quiénes van a segunda vuelta, en
cada región, provincia y distrito del Perú en las ERM 2026. Hecha con Next.js (App Router) y
pensada para leerse rápido, también por adultos mayores.

## Requisitos

- Node.js **22.18 o superior** (el script de datos usa TypeScript sin compilar).

## Ejecutar

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. Los datos ya vienen en el repo, así que no hace falta correr el scraper
para ver la página.

La versión del proyecto está en `version` de `package.json` y se muestra en el pie de página:
súbela antes de publicar un cambio visible y anota qué cambió en el [CHANGELOG.md](../CHANGELOG.md) de la raíz.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Genera el sitio estático en `out/`: 1918 páginas (nacional, 25 regiones, 196 provincias y 1696 distritos), sus imágenes para compartir y `lugares.json`, el índice del buscador. Pesa unos 400 MB, la mitad son las imágenes. |
| `npm run lint` | ESLint. |
| `npm run sincronizar-datos` | Actualiza los datos a partir de la salida del scraper (ver abajo). |

Para ver el sitio tal como se publica: `npm run build && npx serve out`. `serve` también lo expone en
tu red, así que puedes abrirlo desde el celular (misma Wi-Fi) con la dirección "Network" que muestra.

Si se publica bajo una subruta (por ejemplo `usuario.github.io/quien-gano`), el build necesita
`NEXT_PUBLIC_BASE_PATH=/quien-gano`; con dominio propio va vacío. El workflow de deploy lo configura solo.

## De dónde salen los datos

La página no consulta ninguna API: todo se resuelve al construirla, a partir de archivos del repo.

```
../data/2026-erm/  (salida del scraper, fuera de git)
        │
        │  npm run sincronizar-datos
        ▼
src/data/resultados.json   resultados por lugar
src/data/meta.json         proceso, fecha de descarga y fuente
public/logos/{codigo}.png  logos de los partidos que aparecen
public/fotos/{hash}.jpg    fotos de los candidatos que aparecen
```

### Actualizar los datos

1. Corre el scraper (ver `../scraper/README.md`).
2. Desde `frontend/`:

   ```bash
   npm run sincronizar-datos
   ```

3. Revisa la página y haz commit de los cambios en `src/data/`, `public/logos/` y `public/fotos/`.

El script lee `../data/2026-erm/resumen-1ra-vuelta.json`, que trae los 2 primeros de gobernador y
el 1º de cada alcaldía, que es justo lo que muestra la página. Si existe
`resultados-2da-vuelta.json`, agrega la segunda vuelta a esas regiones y la fecha de los datos pasa
a ser la de ese corte.

- **Nombres:** pasa los nombres a formato título (`"MADRE DE DIOS"` → `"Madre de Dios"`).
- **Motivo sin candidato:** traduce el estado del JNE de las listas sin candidato a un texto ("Renunció a la candidatura"…).
- **Fotos:** las copia con un **hash del DNI** como nombre, para no publicar el DNI en la URL.
- **Logos:** los de `scripts/logos-limpios/` (recortados a mano) tienen prioridad sobre los de la ONPE.

### Contrato de datos

`resultados.json` es un objeto indexado por clave:

| Clave | Resultado |
|---|---|
| `REG\|<Región>` | Gobierno regional |
| `<Región>\|<Provincia>` | Alcaldía provincial |
| `<Región>\|<Provincia>\|<Distrito>` | Alcaldía distrital |

Cada resultado es `{ a, b?, vuelta2? }` (primero y segundo de la primera vuelta y, en las regiones
que fueron a segunda vuelta, `{ a, b, actas, completo }`: los finalistas con el que va primero en `a`,
el % de actas contabilizadas y si ya están todas). Cada candidato:

```ts
{
  name: string;     // "Sin candidato a alcalde" si la lista no tenía candidato
  party: string;
  pct: string;      // votos válidos con 1 decimal, "34.2"
  logo?: string;
  photo?: string;   // sin foto se muestra el marcador "FOTO"
  reason?: string;  // por qué no hay candidato, según el JNE
}
```

Los tipos están en `src/lib/tipos.ts`.

## Reglas que aplica la página

- **Gobierno regional:** gana quien obtiene **30 % o más de los votos válidos**; si nadie llega,
  los dos primeros van a segunda vuelta (`src/lib/reglas.ts`).
- **Segunda vuelta:** con resultados, la tarjeta muestra a los dos finalistas, en el orden de la
  primera vuelta, y el % de actas contabilizadas. Quien va primero lleva el sello «Va adelante»; con todas las actas contabilizadas,
  el sello y la etiqueta pasan a «Ganador». Bajo cada finalista va su % de la primera vuelta, para
  comparar.
- **Alcaldías provinciales y distritales:** siempre hay ganador (mayoría simple).
- Los distritos capitales no aparecen en la lista de distritos: no eligen alcalde distrital, los
  gobierna el alcalde provincial.

## Estructura

| Ruta | Qué es |
|---|---|
| `src/app/` | Rutas: `/`, `/[region]`, `/[region]/[provincia]` y `/[region]/[provincia]/[distrito]`, generadas en el build. |
| `src/lib/resultados.ts` | Acceso a los datos y árbol región → provincia → distrito. |
| `src/lib/vista.ts` | Qué muestra cada nivel (título, migas, tarjeta destacada y, salvo en el distrito, la lista del nivel de abajo). |
| `src/app/lugares.json/` | Índice estático de regiones, provincias y distritos para el buscador general. |
| `src/lib/busqueda.ts` | Búsqueda de lugares (sin mayúsculas ni tildes, los más parecidos primero). |
| `src/lib/reglas.ts` | Regla de segunda vuelta. |
| `src/components/` | `BarraNavegacion`, `Encabezado` (portada con `IlustracionPeru`), `BuscadorLugares`, `MigasDePan`, `BoletaResultado`, `Retrato`, `RankingPartidos`, `Controles`, `BotonesCompartir`, `PiePagina`… |
| `scripts/sincronizar-datos.mts` | Conversión de la salida del scraper al contrato de datos. |

## Vista previa al compartir (Open Graph)

Cada página tiene su imagen en `compartir.png` (`/compartir.png`, `/cusco/compartir.png`,
`/arequipa/caylloma/compartir.png`…), generada en el build con `next/og`: la portada muestra el
resumen nacional; cada región, provincia y distrito, su ganador o los dos que van a segunda vuelta,
con foto y logo. El título y la descripción salen de `src/lib/compartir.ts`.

| Ruta | Qué es |
|---|---|
| `src/app/**/compartir.png/` | Rutas estáticas que generan las 1918 imágenes (1200 × 630). |
| `src/og/ImagenCompartir.tsx` | Diseño de la imagen. |
| `src/og/fuentes/` | Poppins y Space Mono en TTF (`next/og` no lee woff2), con su licencia OFL. |

Se usa una ruta propia (`compartir.png`) en lugar de la convención `opengraph-image` porque esa
genera archivos sin extensión, y GitHub Pages los serviría sin el tipo `image/png`.

La URL de la imagen lleva la fecha de los datos (`compartir.png?v=202611162324`). WhatsApp, Facebook
y LinkedIn guardan la vista previa por días; al actualizar los datos (por ejemplo, con la segunda
vuelta) la URL cambia y la toman como una imagen nueva.

El dominio de las URLs completas se toma de `NEXT_PUBLIC_URL_SITIO` (por defecto
`https://quiengano.mangosphere.tech`). Para revisar cómo se ve un enlace ya publicado:
[Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/) o
[Sharing Debugger de Facebook](https://developers.facebook.com/tools/debug/).
