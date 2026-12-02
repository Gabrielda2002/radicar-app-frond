# Plan técnico — Locución de turnos con clips y audio del destino

**Spec:** [spec.md](spec.md).

- Generar con Piper la biblioteca de clips del código del turno en `public/audio/turnos/`: `turno.wav`, `letra-a.wav` a `letra-z.wav` y `digito-0.wav` a `digito-9.wav`. Recortar el silencio inicial y final de cada clip para que la concatenación no deje huecos.
- Sustituir `turnoSpeech.ts` por un reproductor en `turnoAudio.ts`: `startAudioSequence` encadena buffers con Web Audio, mantiene la caché de buffers descargados y devuelve una función para detener la secuencia.
- Construir la lista de reproducción con `getTurnoAnnouncementUrls`: clips del código y, si existe, el audio del destino que entrega el backend.
- Adaptar `useTurnoTvAudio` para que la cola maneje el código y la URL del destino, en lugar de un texto. Mantener el tono previo, la deduplicación de 60 segundos y el diagnóstico.
- Pasar `announcementAudioUrl` desde `useTurnoTvLive` usando el payload del evento de socket; eliminar la construcción del texto «Turno X, pasar a Y».
- Migrar la TV Lite (`public/turnos-tv-lite.js`) al mismo reproductor con Web Audio, sin `speechSynthesis`.
- Ajustar `public/.htaccess` para servir los `.wav` con caché semanal y evitar que la reescritura de la SPA los convierta en `index.html`.
- Validar en el navegador de la TV de una sede: secuencia de clips, audio del destino y respaldo cuando no hay destino.
