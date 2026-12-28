# MendoGo!

## Web

Install dependencies and build the responsive static site:

```powershell
npm install
npm run build:web
```

The deployable site is exported to `dist/`. For local development, run `npm run web`.

## Versiones

Cada APK nuevo lleva un número de versión (`version` en `app.json`, se ve en Ajustes → Apps) y un código de versión (`android.versionCode`, un entero que Android usa para saber que es una actualización). Antes de compilar uno nuevo, subí la versión con `npm run version:bump` (ver "Nueva versión" más abajo): el número del medio para una tanda de cambios (1.1.0 → 1.2.0), el último para arreglos chicos (1.1.0 → 1.1.1). El código de versión suma 1 solo; nunca puede bajar ni repetirse.

| Versión | Código | Cambios |
|---|---|---|
| 1.0.0 | 1 | Primera versión (SoundMeet). |
| 1.1.0 | 2 | Nombre MendoGo!, mapa con respaldo, links de Spotify al artista/tema, zoom de Tendencia, carrusel superpuesto con sombra, barra inferior más baja, Eventos con grupos y filtro por fecha (calendario emergente), encabezado sin píldoras. |
| 1.6.0 | 10 | Logo nuevo (M de dos picos con nieve y el punto del "!" bajo la pata derecha) en el ícono, con fondo de vidrio esmerilado, en el splash y en la app; intro con el logo en grande; tutorial de bienvenida de 4 pasos (se ve una vez y se puede saltar); temas de color por tipo de evento (fiesta, bodegas, familia) en etiquetas, botones, resplandor del carrusel y fondo; carrusel con inercia (avanza varias cards de un gesto); links de Spotify directo al artista. |
| 1.7.0 | 11 | Eventos actualizados todos los días desde GitHub (agenda de inMendoza), guardados para usar sin conexión; sólo se ven los que no terminaron; el inicio muestra los 15 más próximos; ilustración de respaldo mientras carga la foto. |
| 1.7.1 | 12 | Los eventos cuyo link es un Instagram hablan de consultas en lugar de entradas; las listas largas de participantes se muestran resumidas. |
| 1.7.2 | 13 | Al abrir una lista larga de participantes, los demás nombres van dentro de una card como las otras. |

## Compilar el APK

Requisitos: Android Studio con el SDK de Android (si no está en la ubicación por defecto, definí `ANDROID_HOME`).

En Windows, la primera vez en cada compu:

```powershell
npm run setup:windows
```

Instala CMake 3.31.6 en el SDK y habilita las rutas largas de Windows (pide permiso de administrador; después hay que reiniciar). Hacen falta porque el código C++ genera rutas de más de 260 caracteres. Más info: https://docs.expo.dev/troubleshooting/windows-long-paths/ — `npm run apk` avisa si falta algo.

Para compilar:

```powershell
npm run apk
```

Sincroniza la carpeta `android/` con `app.json`, compila y deja el APK como `MendoGo-<versión>.apk` en la carpeta de arriba (al lado de `mobile/`). Al terminar muestra cuánto tardó y cuánto pesa.

Si el proyecto está en un pendrive (u otro disco que no es el de Windows), compila en una copia en el disco interno (`%LOCALAPPDATA%\MendoGo-build`): la primera vez copia todo el proyecto y después sólo lo que cambió. Es mucho más rápido que compilar desde el USB, y como la copia está siempre en el mismo lugar no importa la letra que tome el pendrive. El APK queda igual en el pendrive. Para compilar en el pendrive mismo: `npm run apk -- --here`.

- `npm run apk -- --clean`: regenera `android/` desde cero. Sólo hace falta después de cambiar permisos, el nombre del paquete o agregar librerías con código nativo; para cambios de pantallas o estilos alcanza con `npm run apk`, que reutiliza lo ya compilado.
- `npm run apk -- --all-archs`: APK universal (también celulares de 32 bits y emuladores x86). Tarda bastante más y pesa más; por defecto se compila sólo para arm64, que usan prácticamente todos los celulares actuales.
- Si la carpeta donde se compila cambia de ubicación, el comando lo detecta y limpia los archivos intermedios de C++ que quedaron con la ruta vieja.

Los ajustes de compilación rápida (sólo arm64, caché de Gradle, más memoria) están en `plugins/withFastAndroidBuild.js` y se aplican cada vez que se genera `android/`. No edites `android/` a mano: se regenera.

El APK se firma con la clave de prueba (sirve para instalar y probar). Para publicarlo en la Play Store hace falta una clave de firma propia.

### Nueva versión

```powershell
npm run version:bump            # tanda de cambios: 1.1.0 -> 1.2.0
npm run version:bump -- patch   # arreglo chico:    1.1.0 -> 1.1.1
npm run apk
```

`version:bump` sube la versión en `app.json` y `package.json` y suma 1 al código de versión de Android. Después anotá los cambios en la tabla de "Versiones".

## Idiomas

La app está en español (base), inglés, portugués y francés. Arranca en el idioma del teléfono (si no es uno de esos cuatro, en español) y se puede cambiar con el botón de idioma del encabezado (globo + código, p. ej. "EN"); la elección queda guardada. No usa librerías nativas nuevas, así que no hace falta `--clean`.

- **Textos de la interfaz**: `src/i18n/messages/es.ts` es la base. Cada texto tiene una clave y se usa con `t('clave')` (en componentes, `const { t } = useT()`). Si agregás una clave en `es.ts` y falta en `en.ts`, `pt.ts` o `fr.ts`, TypeScript no compila: así no queda nada sin traducir.
- **Eventos y notas**: el español está en `src/data/events.ts` y `src/data/stories.ts`; las traducciones, por id de evento, en `src/data/translations/en.ts`, `pt.ts` y `fr.ts` (título si corresponde, bajada, categoría, descripción, nota del precio y la nota de Tendencia). Un evento sin traducción se muestra en español.
- **Fechas y precios**: se formatean según el idioma ("2 al 18 dic", "Dec 2–18", "2–18 déc."). Los precios siempre en pesos; fuera del español se muestran con el código (ARS) para que los turistas no los confundan con dólares.
- Al sumar un evento nuevo, cargá también su traducción en los tres archivos de `translations/`.

## Eventos

Los eventos se van a administrar desde la web (la opción "Administrar eventos" se sacó de la app). Mientras tanto, el catálogo está en `src/data/events.ts` y tiene eventos reales tomados de la agenda de [inMendoza](https://inmendoza.com/agenda/) (descripciones reescritas, sin copiar texto).

- **Grupo**: `group` (Música, Excursiones, Espectáculos o Gastronomía) define la píldora. Si falta, se deduce de la categoría.
- **Fechas**: `date` y opcional `endDate` para eventos de varios días. `time` vacío = horario a confirmar (se agenda como "todo el día").
- **Entradas**: sin precios inventados. `free: true` muestra "Entrada libre"; `price` sólo si el organizador lo publicó; `ticketUrl` + `ticketLabel` llevan a la venta oficial. `tiers` vacío = no hay compra dentro de la app.
- **Fuente**: `sourceUrl` apunta a la publicación original.
- **Links de venta verificados el 03/12/2026**: Ticketek (Abel Pintos), Entradaweb (Brindemos) y Venti (El Ático) abren la página real de compra del evento. Los precios "Desde" se tomaron de esas páginas ese día y pueden cambiar: revisarlos al actualizar el catálogo.
- **Notas (Tendencia)**: `src/data/stories.ts` tiene, por id de evento, el título de la nota, la bajada que se ve en la card y los párrafos que cuentan el evento. Tendencia abre la nota (`/story/[id]`); Eventos abre la ficha con los datos para ir (`/event/[id]`). Un evento sin nota usa su descripción.
- **Imágenes**: cada evento tiene una foto de Unsplash (`imageUrl`, licencia Unsplash: uso comercial libre) que representa el tipo de evento, no al artista. Para mostrar el flyer oficial o la foto de prensa del artista (con permiso del organizador), poné el archivo en `assets/flyers/` con el id del evento como nombre (ej. `abel-pintos-arena-maipu.jpg`): tiene prioridad sobre la foto y se toma solo al hacer `npm start`, `npm run web` o `npm run apk` (a mano: `npm run flyers`). La lista de ids está en `assets/flyers/LEEME.txt`. El arte de `assets/arte/` se ve mientras carga la foto o sin conexión (en el APK; en modo desarrollo Android lo ignora).
- **Spotify**: sólo en eventos de música. Sin link, abre la búsqueda filtrada por artistas; con `Nombre | https://open.spotify.com/artist/...` va directo al perfil.
- La app muestra sólo eventos que todavía no terminaron, ordenados por fecha. Los toma del catálogo remoto (ver abajo) y, si no hay, de `src/data/`.

### Actualización automática (`catalog.json`)

`public/catalog.json` tiene lo mismo que `src/data/` pero en JSON (`artKey` en lugar de `require()`). GitHub Actions lo actualiza todos los días a las 08:00 de Mendoza y la app lo descarga de GitHub.

- **En la compu**: copiá `.env.example` como `.env`, cargá las claves de Groq y Unsplash y corré `npm run sync:events`. Con `-- --dry-run` muestra qué haría sin gastar ni escribir; con `-- --limit=3` redacta sólo 3 eventos.
- **En GitHub** (`.github/workflows/sync-events.yml`): cargá `GROQ_API_KEY` y `UNSPLASH_ACCESS_KEY` en Settings → Secrets and variables → Actions. A mano se corre desde Actions → Actualizar eventos → Run workflow. La raíz del repositorio tiene que ser esta carpeta (`mobile/`).
- **En la app** (`src/hooks/useCatalog.ts`): `REMOTE_CATALOG_URL` tiene la dirección Raw del archivo; si cambia, hay que compilar otro APK. El repositorio tiene que ser público. Al abrir usa el último catálogo guardado y descarga el nuevo; sin internet sigue con el guardado y, si nunca hubo uno, con `src/data/`.
- **Qué hace**: saca los eventos que terminaron o ya no están en inMendoza, actualiza las fechas del resto y redacta los nuevos. No vuelve a redactar uno que ya está: para rehacerlo, borralo de `events` en el JSON.
- **Tres modelos de Groq**: uno redacta en español, otro compara cada texto con la publicación y marca lo que no tiene respaldo, y el tercero traduce lo aprobado. Se cambian al principio de `scripts/sync-inmendoza.mjs`.
- **Controles**: fechas y links salen de la página, no de la IA. Si el texto tiene un monto, horario o número que no figura en la publicación, dice que es gratis sin que lo diga, habla de una inauguración que ya pasó, o copia 12 palabras seguidas, se rehace hasta dos veces. Desde la segunda versión, las oraciones que siguen sin respaldo, o que mandan a comprar entradas que la publicación no nombra, se borran. Si el problema persiste, el evento no se publica y se reintenta en la próxima corrida. Puede haber otros errores: conviene mirar los textos nuevos.
- **Límite de Groq**: con el plan gratuito puede no alcanzar para todos los eventos en un día. Guarda lo hecho y sigue en la próxima corrida.
- `scripts/export-initial-catalog.mjs` pasó los datos de `src/data/` al primer catálogo. Es de un solo uso.

## Visual system

Paleta "Aurora", minimalista con superficies liquid glass (tokens en `src/theme.ts`):

- Fondo: `#EEF1F8`, con luces difusas violeta, aqua y rosa
- Tinta: `#0E1525`
- Primario (violeta índigo): `#5B4CF0`
- Acento (aqua): `#0E9BB0`
- Rosa (luz de fondo): `#FF7AA8`
- Vidrio: `rgba(255,255,255,0.58)` con borde claro y desenfoque del fondo en la web

Los íconos son Material Symbols (el set de Android 16/17), vía `expo-symbols`: delineados por defecto y rellenos en los estados activos.