# Spec frontend 011 — Contenido institucional y aviso de llamado en la pantalla de turnos

**Estado:** Aprobada por el usuario.

## Objetivo

Mostrar contenido audiovisual institucional en la pantalla de turnos durante la espera y reforzar el momento del llamado con un aviso temporal. El contenido no debe competir con el anuncio de voz ni con la información operativa de los turnos, y el llamado debe seguir siendo visible después del aviso sin ocupar el área principal de forma permanente.

## Alcance

- Reproducción continua del contenido institucional publicado, sin audio, en el área principal de la pantalla.
- Aviso superpuesto de 20 segundos al recibir un llamado o rellamado, con la misma información del panel de llamado vigente y una animación de ondas.
- Traslado del turno llamado a una tarjeta compacta en la columna derecha, encima de últimos llamados, al cerrarse el aviso.
- Pausa del contenido durante el aviso y reanudación al cerrarse.
- Conservación del turno en la tarjeta mientras siga llamado.
- Estado de espera como respaldo cuando no haya contenido o falle su reproducción.
- Respeto por la preferencia de movimiento reducido.

## Criterios de aceptación (EARS)

### Contenido institucional

- **RF-1:** EL SISTEMA mostrará el contenido institucional publicado en el área principal de la pantalla de turnos.
- **RF-2:** EL SISTEMA reproducirá el contenido sin audio.
- **RF-3:** EL SISTEMA reproducirá los videos en el orden publicado y, al terminar el último, continuará con el primero.
- **RF-4:** CUANDO termine un video, EL SISTEMA reproducirá el siguiente sin requerir interacción.
- **RF-5:** EL SISTEMA ajustará cada video al área disponible sin recortar su contenido.
- **RF-6:** EL SISTEMA no mostrará controles de reproducción.
- **RF-7:** EL SISTEMA mantendrá visibles la cabecera, la columna de últimos llamados y la franja de próximos turnos mientras reproduce el contenido.
- **RF-8:** SI un video no puede reproducirse, ENTONCES EL SISTEMA pasará al siguiente sin bloquear la pantalla.
- **RF-9:** SI no hay contenido disponible o ningún video puede reproducirse, ENTONCES EL SISTEMA mostrará el estado de espera vigente.
- **RF-10:** SI el navegador impide la reproducción automática, ENTONCES EL SISTEMA mostrará el estado de espera y no bloqueará el resto de la pantalla.

### Aviso de llamado

- **RF-11:** CUANDO se registre un llamado o rellamado de un turno, EL SISTEMA mostrará un aviso superpuesto sobre toda la pantalla.
- **RF-12:** EL SISTEMA mostrará en el aviso la misma información y jerarquía visual del panel de llamado vigente.
- **RF-13:** EL SISTEMA mantendrá el aviso visible durante 20 segundos.
- **RF-14:** MIENTRAS el aviso esté visible, EL SISTEMA pausará el contenido institucional.
- **RF-15:** CUANDO transcurran los 20 segundos, EL SISTEMA cerrará el aviso.
- **RF-16:** SI el turno deja de estar llamado antes de los 20 segundos, ENTONCES EL SISTEMA cerrará el aviso.
- **RF-17:** SI se registra un nuevo llamado mientras el aviso está visible, ENTONCES EL SISTEMA reemplazará su contenido y reiniciará los 20 segundos.
- **RF-18:** CUANDO el aviso se cierre, EL SISTEMA reanudará el contenido institucional desde el punto en que se pausó.
- **RF-19:** EL SISTEMA mostrará una animación de ondas alrededor del aviso mientras esté visible.
- **RF-20:** SI la preferencia de movimiento reducido está activa, ENTONCES EL SISTEMA no mostrará la animación de ondas.
- **RF-21:** EL SISTEMA anunciará el aviso a las tecnologías de asistencia como una alerta.
- **RF-22:** EL SISTEMA no solicitará interacción para cerrar el aviso.
- **RF-23:** CUANDO la pantalla se cargue con un turno ya llamado, EL SISTEMA mostrará el aviso una vez.
- **RF-24:** EL SISTEMA mostrará el aviso aunque el audio de voz esté desactivado.
- **RF-25:** EL SISTEMA no reproducirá sonidos propios del aviso.

### Turno llamado en la columna derecha

- **RF-26:** MIENTRAS un turno esté llamado y el aviso no esté visible, EL SISTEMA mostrará una tarjeta compacta del turno en la columna derecha, encima de últimos llamados.
- **RF-27:** EL SISTEMA mostrará en la tarjeta el código del turno, el nombre visible del paciente cuando exista, el destino y el tiempo transcurrido desde el llamado.
- **RF-28:** SI hay más de un turno llamado, ENTONCES EL SISTEMA mostrará en el aviso y en la tarjeta el llamado más reciente.
- **RF-29:** CUANDO el turno deje de estar llamado, EL SISTEMA retirará la tarjeta compacta.
- **RF-30:** EL SISTEMA no mostrará en últimos llamados el mismo turno que ya muestra en la tarjeta compacta.
- **RF-31:** CUANDO el turno deje de estar llamado, EL SISTEMA permitirá que ese turno aparezca en últimos llamados según el historial vigente.

### Continuidad y errores

- **RF-32:** SI se pierde la conexión en vivo, ENTONCES EL SISTEMA conservará el último estado mostrado y el aviso de desactualización vigente.
- **RF-33:** EL SISTEMA no bloqueará el aviso ni la tarjeta por un fallo del contenido institucional.

## Restricciones

- La publicación del contenido es manual en el servidor de medios; no existe administración de contenido desde la aplicación.
- Los archivos de video no forman parte del repositorio ni del artefacto de compilación del frontend.
- Los videos se publican en un formato reproducible por el navegador de la pantalla, con resolución máxima de 1080p.
- La lista de contenido se mantiene en la aplicación; agregar, retirar o reordenar videos requiere un despliegue.
- La duración del aviso es fija de 20 segundos y no se configura desde la interfaz.
- El contenido institucional se reproduce silenciado en todo momento.
- Se reutilizan el estado, los eventos en vivo, el audio de voz y el aviso de desactualización existentes. No se crean endpoints ni se modifica el backend de turnos.
- El aviso reutiliza la presentación del panel de llamado vigente; no se crea una variante visual distinta.
- El aviso no captura el foco ni requiere interacción.
- Las animaciones respetan la preferencia de movimiento reducido.
- La vista Lite no cambia.
- No se agregan dependencias.
- La interfaz y los mensajes se mantienen en español.

## Fuera de alcance

- Administración de contenido desde la aplicación: subir, ordenar o eliminar videos.
- Contenido distinto por sede, piso, horario o campaña.
- Programación de contenido por franjas horarias.
- Subtítulos, traducción o audio del contenido.
- Transmisiones en vivo o fuentes externas distintas de los archivos publicados.
- Cambios al flujo de llamados, a la cola, al audio de voz, a los eventos en vivo o al contrato de la pantalla de turnos.
- Cambios a la vista Lite.
- Estadísticas de reproducción o reportes de contenido.
- Modo offline o descarga local de los videos en la TV.
- Configuración de la duración del aviso desde la interfaz.
- Cambios al backend de turnos o nuevos endpoints.

## Dependencias y decisiones de alcance

- El contenido se publica manualmente en el servidor de medios y la aplicación consume las URLs publicadas.
- La lista de contenido se mantiene en la aplicación en esta entrega. La actualización sin despliegue queda para una entrega posterior.
- La pantalla de turnos existente sigue siendo la fuente del turno llamado, del historial de últimos llamados y de los próximos turnos.
- El aviso y la tarjeta compacta usan el mismo turno llamado; la tarjeta reemplaza al panel destacado como ubicación permanente después del aviso.
- El contenido institucional permanece en el área principal también mientras hay un turno llamado; solo se pausa durante el aviso.
- El turno actual se excluye de últimos llamados mientras se muestra en la tarjeta compacta para evitar duplicidad.
- La lista de videos se reproduce en ciclo continuo.
- Los archivos se comprimen a 1080p como máximo antes de publicarse.
