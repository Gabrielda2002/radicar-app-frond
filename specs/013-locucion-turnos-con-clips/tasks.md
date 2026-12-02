# Tareas — Locución de turnos con clips y audio del destino

**Estado:** implementada y verificada en desarrollo. Pendiente de revisión y despliegue autorizado.

1. **Clips**
   - [x] Generar con Piper los 37 clips del código del turno y recortarlos.
   - [x] Versionarlos en `public/audio/turnos/`.

2. **Reproductor**
   - [x] Implementar `startAudioSequence` con Web Audio y caché de buffers.
   - [x] Implementar `getTurnoAnnouncementUrls` con el código y el destino.
   - [x] Eliminar `turnoSpeech.ts` y todo uso de `speechSynthesis`.

3. **Integración**
   - [x] Adaptar la cola de `useTurnoTvAudio` al código y la URL del destino.
   - [x] Pasar `announcementAudioUrl` desde el evento de socket.
   - [x] Migrar la TV Lite al reproductor por clips.

4. **Diagnóstico**
   - [x] Reportar carga de clips, inicio y fin de la secuencia.
   - [x] Informar el error cuando un clip no se puede descargar.

5. **Publicación**
   - [x] Ajustar `public/.htaccess` para los `.wav`.

6. **Verificación y salida**
   - [x] `pnpm lint` sobre los archivos modificados.
   - [x] `pnpm build` sin errores de TypeScript.
   - [x] Probar en el navegador: «Probar voz» reproduce la secuencia y el destino se descarga desde el backend.
   - [ ] Probar en la TV de una sede con un llamado real.
   - [ ] Pedir autorización antes del despliegue en producción.
