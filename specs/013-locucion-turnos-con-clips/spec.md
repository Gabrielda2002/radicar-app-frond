# Spec 013 - Locución de turnos con clips y audio del destino

**Estado:** implementada y verificada en desarrollo. Pendiente de revisión y despliegue autorizado.

## Objetivo

Permitir que las pantallas de turnos (TV normal y TV Lite) anuncien el turno llamado y su destino sin usar la síntesis de voz del navegador, que no existe en los navegadores de las TV de las sedes.

El código del turno se reproduce con clips de audio precargados y el destino con el audio que genera el backend a partir del nombre del módulo.

## Contexto

- El diagnóstico de audio mostró «Síntesis de voz no disponible en este navegador»: esos navegadores no implementan `speechSynthesis`. El tono sí sonaba porque usa Web Audio.
- La prueba con un clip WAV confirmó que el navegador de la TV reproduce audio con Web Audio (`AudioContext`).
- El backend (spec 009 de `Api-nordvital`) genera el audio del destino con Piper y publica su URL en el estado de la sede y en el evento de llamado.

## Alcance

- Biblioteca de clips del código del turno: «Turno», letras A-Z y dígitos 0-9.
- Reproducción encadenada de clips sin solaparse, con caché de buffers.
- Reproducción del audio del destino entregado por el backend.
- Aviso solo del código del turno cuando no hay audio del destino.
- Sustitución del locutor anterior en la TV normal y en la TV Lite.
- Diagnóstico de audio que informa de cada paso de la reproducción.

## Fuera de alcance

- Cambios en el backend, en Piper o en la generación de los audios de destino.
- Cambios visuales en las pantallas de turnos.
- El módulo, el nombre del paciente y otros datos: solo se locuta el código del turno y el destino.
- La TV Lite más allá de su locución: no cambia su diseño ni su consulta de estado.

## Criterios de aceptación

### Clips del código

- **RF-1:** EL SISTEMA anunciará el código del turno con clips de audio, por ejemplo «Turno G cero cero uno».
- **RF-2:** CUANDO el código del turno tenga letra y dígitos, EL SISTEMA usará el clip de la letra y el clip de cada dígito, sin depender del texto del código.
- **RF-3:** EL SISTEMA no usará la síntesis de voz del navegador en ningún caso.

### Destino

- **RF-4:** CUANDO el backend entregue la URL del audio del destino, EL SISTEMA lo reproduzca después del código del turno.
- **RF-5:** SI el backend no entrega audio del destino, ENTONCES EL SISTEMA anunciará solo el código del turno y no inventará un destino.
- **RF-6:** CUANDO el audio del destino no se pueda descargar, EL SISTEMA informará el error y conservará el resto del anuncio.

### Reproducción

- **RF-7:** CUANDO se active el audio, EL SISTEMA reproducción el tono previo y luego el anuncio, sin superponer audios.
- **RF-8:** CUANDO lleguen varios llamados, EL SISTEMA los reproducirá en orden, de a uno en uno.
- **RF-9:** CUANDO se desactive el audio, EL SISTEMA detenga la reproducción en curso y vacíe la cola.
- **RF-10:** CUANDO se repita el mismo llamado, EL SISTEMA no lo anuncie dos veces.

### Diagnóstico

- **RF-11:** CUANDO el personal pulse «Probar voz», EL SISTEMA reproducirá el ejemplo de turno sin esperar un llamado real.
- **RF-12:** EL SISTEMA informará la carga de los clips, el inicio de la secuencia y su finalización.
- **RF-13:** SI la carga de un clip falla, EL SISTEMA informará el error y cuál clip falló.

## Escenarios de prueba clave

| Escenario | Resultado esperado |
|---|---|
| Llamado `G-001` con audio del destino | Se oyen los clips del código y luego el audio del destino. |
| Llamado `P-042` sin audio del destino | Se oyen solo los clips del código. |
| Dos llamados seguidos | Se reproducen en orden, sin superponerse. |
| Clip que no se puede descargar | El diagnóstico informa el error y no se corta el resto. |
| Audio desactivado durante un anuncio | El anuncio se detiene y la cola queda vacía. |
| Rellamado del mismo turno | No se repite el anuncio. |
| TV Lite con audio del destino | La Lite reproduce el código y el destino igual que la TV normal. |

## Dependencias

- Spec 008 (diagnóstico de audio en la TV): esta spec reemplaza la síntesis de voz por clips; el panel de diagnóstico se conserva.
- Spec 011 (turnos por piso) y Spec 012 (administración por piso): el enlace de la TV incluye el piso; la locución no cambia.
- Spec 009 del backend (`Api-nordvital`): provee `announcementAudioUrl` en el estado de la sede y en el evento de llamado.
- Los clips se generan con Piper y se versionan en `public/audio/turnos/`.
