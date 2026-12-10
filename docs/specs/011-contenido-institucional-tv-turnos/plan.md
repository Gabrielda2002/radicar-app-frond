# Plan técnico — Contenido institucional y aviso de llamado en la pantalla de turnos

La implementación reutiliza el estado, los eventos en vivo, el audio de voz y la estructura visual de la pantalla de turnos existente. Agrega una publicación estática de medios fuera del frontend, un reproductor silenciado en el panel izquierdo, un aviso superpuesto de 20 segundos y una tarjeta compacta del turno llamado en la columna derecha. No incorpora dependencias ni framework de pruebas, no modifica el módulo de turnos del backend y no toca la vista Lite.

## Decisiones técnicas

| Área | Decisión |
|---|---|
| Publicación de medios | Servir los videos desde el backend en `/media/turnos`, con `express.static` y caché inmutable de un año, igual que el patrón vigente de `/audio/turnos`. No se crean endpoints ni se modifica el módulo de turnos. |
| Formato | MP4 con video H.264 High, resolución máxima 1080p, 30 fps, sin pista de audio y `faststart`. Peso objetivo total: 80–100 MB. |
| Lista de contenido | Arreglo tipado en `src/featuures/Turnos/utils/tvMedia.ts`; las URLs se construyen con `VITE_URL_BACKEND`. Cambiar la lista requiere despliegue, según la spec. |
| Reproductor | Un solo `<video>` silenciado, `playsInline`, `preload="auto"`, `object-contain`, sin controles. Avanza al terminar o fallar un clip y vuelve al primero al cerrar la lista. |
| Aviso de llamado | Reutilizar `TvHighlightedTurn` dentro de un overlay `fixed inset-0 z-50`. El aviso cubre cabecera y contenido, y no captura el foco. |
| Temporizador | 20 segundos fijos, controlados por una clave estable `turnoId + callCount + calledAt`. No reiniciar el temporizador con cada refresco del snapshot. |
| Turno en la derecha | `TvCurrentCall` arriba de `TvRecentCalls`, dentro de la columna derecha existente. Se muestra mientras el turno siga en `LLAMADO`. |
| Duplicidad | Excluir de `recentCalls` el turno que ya muestra la tarjeta, comparando código y `calledAt`. |
| Pausa del video | Pausar mientras el aviso está visible y reanudar desde el mismo punto al cerrarse. |
| Ondas | Tres anillos con borde esmeralda, animados solo con `transform` y `opacity`; se ocultan con `prefers-reduced-motion`. |
| Respaldo | `TvWaitingState` si la lista está vacía, todos los videos fallan o el navegador bloquea la reproducción automática. |
| Accesibilidad | `role="alert"` y `aria-live="assertive"` en el aviso; video decorativo con `aria-hidden`; sin interacción obligatoria. |
| Verificación | `pnpm lint`, `pnpm build` y recorrido manual de los RF a 1920 × 1080. |

## Publicación del contenido

### Archivos y destinos

| Origen | Resolución | Duración | Peso actual | Destino |
|---|---|---|---|---|
| ASISTENCIA A CONSULTA  SIN ACOMPAÑANTE.mp4 | 3840 × 2160 | 26,8 s | 19,14 MB | asistencia-consulta-sin-acompanante.mp4 |
| DÍA MUNDIAL DE LA SALUD VISUAL-TV1.mp4 | 1920 × 1080 | 29,9 s | 34,85 MB | dia-mundial-salud-visual.mp4 |
| NORDVITAL Cuida la Magia de la Navidad - Oficial video (1) (1).mp4 | 1698 × 646 | 29,9 s | 8,11 MB | navidad-nordvital.mp4 |
| RUTASDEATENCIÓNENSALUD.mp4 | 1280 × 720 | 105,2 s | 35,46 MB | rutas-de-atencion-en-salud.mp4 |
| SERVICIOS PARTICULARES.mp4 | 1920 × 1080 | 27,8 s | 24,96 MB | servicios-particulares.mp4 |
| SIAU  COOSALUD (1).mp4 | 3840 × 2160 | 29,5 s | 46,01 MB | siau-coosalud.mp4 |
| SILENCIO EN SALA.mp4 | 3840 × 2160 | 45,8 s | 34,74 MB | silencio-en-sala.mp4 |

El archivo `NORDVITAL Cuida la Magia de la Navidad - Oficial video (1).mp4` es idéntico al anterior (mismo MD5) y se omite. Son 7 clips únicos, ~203 MB en total. Varios nombres tienen espacios dobles; se usa el nombre exacto solo como origen.

### Compresión

```powershell
ffmpeg -y -i "$src" `
  -vf "scale='min(1920,iw)':-2,fps=30,setsar=1" `
  -c:v libx264 -profile:v high -level 4.0 -preset slow `
  -crf 22 -maxrate 2500k -bufsize 5000k `
  -pix_fmt yuv420p -an -movflags +faststart "$out"
```

- `scale` evita ampliar los clips de 720p o 1698 × 646; los 4K bajan a 1920 × 1080.
- `fps=30` limita los dos clips de 60 fps.
- `-an` elimina la pista de audio porque la reproducción es silenciada; los originales quedan intactos.
- `faststart` permite empezar antes de descargar todo el archivo.
- Verificar cada salida con `ffprobe` y confirmar que el total ronde 80–100 MB.

### Servidor de medios

En `Api-nordvital`:

1. Agregar a `src/core/config/environment.config.ts`:

```ts
public readonly turnoMedia = {
  enabled: process.env.TURNO_MEDIA_ENABLED === "true",
  outputDir: process.env.TURNO_MEDIA_DIR || "",
};
```

2. Montar el directorio junto al bloque de `/audio/turnos` en `src/app.ts`:

```ts
if (config.turnoMedia.enabled && config.turnoMedia.outputDir) {
  app.use(
    "/media/turnos",
    express.static(config.turnoMedia.outputDir, {
      immutable: true,
      maxAge: "1y",
      fallthrough: false,
      index: false,
    }),
  );
}
```

3. Agregar a `.env.example`:

```
TURNO_MEDIA_ENABLED=false
TURNO_MEDIA_DIR=
```

4. En el servidor: crear `storage/turnos-media`, subir los 7 MP4, definir `TURNO_MEDIA_ENABLED=true` y `TURNO_MEDIA_DIR` con la ruta absoluta, y reiniciar el proceso.

El CORS global y `helmet({ crossOriginResourcePolicy: false })` ya permiten cargar los videos desde el origen de la pantalla; no se modifican. `express.static` soporta peticiones `Range`. El limitador global es de 250 solicitudes por minuto; con la caché del navegador el volumen de medios es bajo. Si apareciera un `429`, se excluye `/media/turnos` del limitador.

Si nginx ya sirve el dominio de la API, se puede agregar una ubicación directa para evitar pasar los archivos por Node:

```nginx
location /media/turnos/ {
  alias /ruta/a/storage/turnos-media/;
  expires 1y;
  add_header Cache-Control "public, immutable";
  try_files $uri =404;
}
```

En ese caso el montaje de Express queda como respaldo y no cambia el contrato del frontend.

## Frontend

### Archivos

| Archivo | Responsabilidad |
|---|---|
| `src/featuures/Turnos/utils/tvMedia.ts` | Tipo `ITvMediaItem` y arreglo `TV_MEDIA_PLAYLIST` con id, título y URL absoluta. |
| `src/featuures/Turnos/Components/Tv/TvMediaPlayer.tsx` | Reproducción silenciada, avance de la lista, pausa/reanudación y respaldo al estado de espera. |
| `src/featuures/Turnos/Components/Tv/TvCallOverlay.tsx` | Overlay a pantalla completa, ondas y `TvHighlightedTurn` reutilizado. |
| `src/featuures/Turnos/Components/Tv/TvCurrentCall.tsx` | Tarjeta compacta del turno llamado para la columna derecha. |
| `src/featuures/Turnos/hooks/useTvCallOverlay.ts` | Visibilidad del aviso durante 20 segundos, con clave estable por llamado. |
| `src/featuures/Turnos/Components/Tv/TvHighlightedTurn.tsx` | Agregar `className` opcional con `clsx`; sin cambios de contenido. |
| `src/featuures/Turnos/Pages/TurnoTvPage.tsx` | Integrar el reproductor, la tarjeta, el filtro de recientes y el overlay. |
| `src/index.css` | Keyframes `tv-call-wave` y clase de animación. |

No se modifican `useTurnoTvAudio`, `useTurnoTvLive`, `useStoreTurnoTv`, los modelos de turnos ni la vista Lite.

### Playlist

```ts
export interface ITvMediaItem {
  id: string;
  title: string;
  src: string;
}

const MEDIA_BASE =
  import.meta.env.VITE_TV_MEDIA_BASE_URL ||
  `${import.meta.env.VITE_URL_BACKEND}/media/turnos`;

export const TV_MEDIA_PLAYLIST: ITvMediaItem[] = [
  // un elemento por cada MP4 publicado
];
```

`VITE_TV_MEDIA_BASE_URL` es opcional y permite apuntar a otro origen en desarrollo. El orden inicial puede seguir el de la tabla de publicación; se ajusta sin cambiar el componente.

### Reproductor

- Estado: `index`, `failedIds`, `blocked`.
- `advance()` busca el siguiente id no fallido; si no queda ninguno, muestra `TvWaitingState`.
- Un `<video key={current.id} ref={videoRef} src={current.src} muted playsInline preload="auto" className="h-full w-full object-contain" onEnded={advance} onError={() => markFailed(current.id)} aria-hidden="true" tabIndex={-1} />`.
- Efecto sobre `[current, paused]`: si `paused`, `video.pause()`; si no, `video.play().catch(() => setBlocked(true))`.
- Si la lista está vacía, `blocked` es verdadero o todos los clips fallaron, renderizar `TvWaitingState`.
- No usar `loop` por clip: el avance de la lista maneja el ciclo.
- Evitar controles, sonido y gestos obligatorios.

### Temporizador del aviso

```ts
const key = turn
  ? `${turn.turnoId}_${turn.callCount ?? 0}_${turn.calledAt ?? ""}`
  : null;

const [dismissedKey, setDismissedKey] = useState<string | null>(null);

useEffect(() => {
  if (!key) return;
  const timer = window.setTimeout(() => setDismissedKey(key), 20_000);
  return () => window.clearTimeout(timer);
}, [key]);

return key !== null && key !== dismissedKey;
```

La dependencia es la clave, no el objeto `turn`. El store reemplaza el snapshot en cada refresco; si el efecto dependiera del objeto, el aviso se mantendría abierto indefinidamente. Un nuevo `callCount` o `calledAt` cambia la clave, reinicia el aviso y actualiza el contenido; si el turno deja de estar `LLAMADO`, la clave pasa a `null` y el aviso se cierra. El estado se actualiza solo cuando vence el temporizador, no en el cuerpo del efecto: el aviso aparece desde el primer render y se evita la regla `react-hooks/set-state-in-effect`.

### Integración en `TurnoTvPage`

- `highlightedTurn` sigue siendo el primer turno con estado `LLAMADO`.
- `const overlayVisible = useTvCallOverlay(highlightedTurn);`
- `recentCalls` se filtra cuando `highlightedTurn` existe:

```ts
const recentCallsWithoutActive = highlightedTurn
  ? recentCalls.filter(
      (call) =>
        call.ticketCode !== highlightedTurn.ticketCode ||
        (highlightedTurn.calledAt && call.calledAt !== highlightedTurn.calledAt),
    )
  : recentCalls;
```

- Panel izquierdo: `<TvMediaPlayer paused={overlayVisible} />` en lugar de `TvHighlightedTurn` / `TvWaitingState`.
- Columna derecha: `TvCurrentCall` (si hay `highlightedTurn`) y debajo `TvRecentCalls` con la lista filtrada.
- Al final del árbol: `{overlayVisible && highlightedTurn ? <TvCallOverlay turn={highlightedTurn} /> : null}`.
- El aviso se renderiza después del contenido para que quede al final del DOM; el `z-50` lo pone por encima de la cabecera.

### Ondas y estilos

En `src/index.css`:

```css
@keyframes tv-call-wave {
  0% { opacity: 0.55; transform: scale(1); }
  70% { opacity: 0.16; }
  100% { opacity: 0; transform: scale(1.08); }
}

@layer components {
  .tv-call-wave {
    opacity: 0;
    animation: tv-call-wave 2.4s ease-out infinite;
    will-change: transform, opacity;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tv-call-wave {
    animation: none !important;
    opacity: 0 !important;
  }
}
```

El overlay usa tres `<span aria-hidden="true" className="tv-call-wave absolute inset-0 rounded-[2rem] border-4 border-emerald-400/50" style={{ animationDelay: "0.8s" }} />` con retardos 0, 0.8 y 1.6 s. El contenedor es `relative w-[min(92vw,72rem)]`; la tarjeta reutilizada lleva `min-h-[60vh] w-full`.

## Verificación

- **RF-1 a RF-7:** el video se reproduce silenciado, en orden y en ciclo; sin controles; el resto de la pantalla sigue visible.
- **RF-8 a RF-10:** renombrar un archivo, dejar la lista vacía y bloquear la reproducción automática; el reproductor avanza o cae en `TvWaitingState` sin romper el aviso ni las listas.
- **RF-11 a RF-25:** llamado y rellamado; aviso 20 s; cierre anticipado; reemplazo y reinicio con otro llamado; pausa y reanudación; ondas; movimiento reducido; carga inicial con turno activo; audio desactivado.
- **RF-26 a RF-31:** tarjeta derecha, campos, llamado más reciente, retiro al cambiar de estado, ausencia de duplicado en recientes y reaparición en el historial.
- **RF-32 y RF-33:** desconexión en vivo y fallo del contenido sin bloquear el aviso ni la tarjeta.
- **Backend:** `curl -I` con `200`, `Accept-Ranges: bytes` y `Cache-Control: public, max-age=31536000, immutable`; `Range: bytes=0-1023` con `206`.
- **Calidad:** `pnpm build` y `pnpm exec eslint` sobre los archivos tocados. El lint global del repositorio ya reporta errores ajenos a este cambio; no se corrigen en este alcance. Revisión visual a 1920 × 1080 sin scroll.

## Riesgos y notas

- El temporizador debe depender de la identidad del llamado, no del snapshot, para no quedar abierto con cada evento de cola.
- El video debe estar silenciado para que el navegador permita la reproducción automática.
- Los archivos no se commitean ni se copian a `public/` o `src/assets`.
- La primera carga de cada PC descarga el contenido; después lo sirve la caché del navegador con URLs inmutables.
- El clip de 105 segundos domina la rotación; acortarlo o reordenarlo es una decisión de contenido posterior.
- Si se sirve por nginx, mantener la misma ruta y los mismos encabezados para no cambiar el frontend.

## Fuera del plan

- Administración de contenido desde la aplicación, contenido por sede/piso/horario y programación de campañas.
- Cambios al flujo de llamados, la cola, el audio de voz, los eventos en vivo, el contrato del backend de turnos o la vista Lite.
- Subtítulos, audio del contenido, transmisiones en vivo, estadísticas de reproducción y modo offline.
- Nuevas dependencias y framework de pruebas.

## Secuencia de implementación

1. **Medios:** comprimir los 7 clips, publicarlos en el servidor y verificar URLs, caché y `Range`.
2. **Reproductor:** crear la playlist y `TvMediaPlayer`, e integrarlo en el panel izquierdo.
3. **Aviso:** crear `useTvCallOverlay`, `TvCallOverlay`, los keyframes y la pausa del video.
4. **Columna derecha:** crear `TvCurrentCall`, filtrar recientes e integrar el layout.
5. **Verificación:** recorrer los RF, ejecutar `pnpm lint` y `pnpm build`, y ajustar solo lo que falle.
