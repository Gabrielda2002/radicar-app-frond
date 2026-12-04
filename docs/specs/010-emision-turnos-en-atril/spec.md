# Spec frontend 010 — Emisión de turnos desde atril

**Estado:** Aprobada por el usuario.

## Objetivo

Permitir que un equipo fijo de una sede (atril) emita turnos sin validar
geolocalización, reutilizando el mismo flujo público de solicitud. Un
Administrador vincula el equipo una sola vez y la API le entrega una credencial
en una cookie HttpOnly que el frontend nunca lee ni guarda. El atril solo emite
turnos: nunca aprueba su propia vinculación.

## Alcance

- Nuevo enlace público de atril por sede en la configuración de turnos.
- Vinculación del atril: solicitud de código, espera de aprobación y uso de la
  sede aprobada.
- Reutilización del flujo público de emisión sin geolocalización.
- Conservación del turno emitido y reinicio mediante «Siguiente paciente».
- Administración del atril: solicitudes pendientes, aprobación con el código
  leído en pantalla, consulta de la vinculación y desvinculación.
- Manejo de código expirado, credencial revocada, IP cambiada, sede incorrecta
  y resultado desconocido.

## Criterios de aceptación (EARS)

### Enlace público y apertura

- **RF-1:** CUANDO el Administrador consulte una sede con turnos configurados,
  EL SISTEMA mostrará un enlace público de atril que incluye el slug de esa
  sede.
- **RF-2:** CUANDO el Administrador solicite copiar el enlace de atril, EL
  SISTEMA copiará la URL completa y confirmará la copia.
- **RF-3:** EL SISTEMA mostrará el enlace de atril aunque no se haya
  seleccionado un piso para las pantallas de sala.
- **RF-4:** CUANDO se abra el enlace de atril, EL SISTEMA consultará el estado
  de vinculación del equipo.
- **RF-5:** MIENTRAS se consulte el estado de vinculación, EL SISTEMA mostrará
  un estado de carga.
- **RF-6:** SI falla la consulta del estado de vinculación, ENTONCES EL SISTEMA
  mostrará el error y ofrecerá reintentar sin solicitar un código.

### Vinculación del atril

- **RF-7:** SI el equipo no está vinculado, ENTONCES EL SISTEMA solicitará un
  código de vinculación.
- **RF-8:** CUANDO reciba el código de vinculación, EL SISTEMA lo mostrará en
  pantalla.
- **RF-9:** MIENTRAS el equipo espere aprobación, EL SISTEMA consultará el
  estado de la solicitud cada 5 segundos.
- **RF-10:** CUANDO la consulta confirme la aprobación, EL SISTEMA detendrá el
  sondeo y presentará el formulario de emisión de la sede vinculada.
- **RF-11:** SI la aprobación no informa una sede, ENTONCES EL SISTEMA
  informará que la vinculación quedó incompleta y permitirá consultar
  nuevamente.
- **RF-12:** SI el código expira, ENTONCES EL SISTEMA descartará ese código e
  iniciará una nueva solicitud de vinculación.
- **RF-13:** SI la consulta indica que la solicitud no corresponde al equipo,
  ENTONCES EL SISTEMA informará que la solicitud no es válida y permitirá
  solicitar un código nuevo.
- **RF-14:** SI la consulta indica que el código no existe, ENTONCES EL SISTEMA
  informará que el código dejó de ser válido y permitirá solicitar uno nuevo.
- **RF-15:** SI la consulta indica que el equipo ya tiene una credencial
  emitida, ENTONCES EL SISTEMA informará que un Administrador debe desvincular
  el atril.
- **RF-16:** SI la vista se abre en espera de aprobación sin un código visible,
  ENTONCES EL SISTEMA solicitará automáticamente un código nuevo y lo mostrará.
- **RF-17:** SI el equipo está vinculado a una sede distinta del slug del
  enlace, ENTONCES EL SISTEMA informará la sede vinculada y ofrecerá abrir el
  enlace de atril de esa sede.
- **RF-18:** CUANDO el equipo esté vinculado, EL SISTEMA presentará
  directamente el formulario de emisión de la sede vinculada.
- **RF-19:** MIENTRAS el equipo esté vinculado, EL SISTEMA no solicitará
  permisos de ubicación al navegador.
- **RF-20:** EL SISTEMA no ofrecerá desde la vista de atril aprobar la
  vinculación, desvincular el atril ni reemitir la credencial.

### Emisión desde el atril

- **RF-21:** CUANDO el atril inicie una solicitud, EL SISTEMA presentará el
  mismo flujo de pasos que la solicitud pública de la sede.
- **RF-22:** CUANDO el atril inicie una solicitud, EL SISTEMA presentará los
  mismos campos que la solicitud pública de la sede.
- **RF-23:** EL SISTEMA obtendrá servicios, tipos de documento y clasificaciones
  de la configuración pública vigente de la sede.
- **RF-24:** SI la configuración de la sede no está disponible, ENTONCES EL
  SISTEMA mostrará el error y ofrecerá actualizar las opciones.
- **RF-25:** CUANDO el operador confirme la solicitud, EL SISTEMA enviará el
  mismo cuerpo de la pasarela pública.
- **RF-26:** EL SISTEMA no enviará coordenadas de ubicación en la emisión del
  atril.
- **RF-27:** EL SISTEMA no enviará la marca de omisión de geolocalización en la
  emisión del atril.
- **RF-28:** CUANDO la emisión sea exitosa, EL SISTEMA mostrará el código del
  turno generado.
- **RF-29:** MIENTRAS haya un turno emitido visible, EL SISTEMA mostrará la
  acción «Siguiente paciente».
- **RF-30:** CUANDO el operador active «Siguiente paciente», EL SISTEMA limpiará
  los datos del paciente y volverá al inicio del formulario.
- **RF-31:** SI la emisión informa que el paciente ya tiene un turno activo,
  ENTONCES EL SISTEMA mostrará ese turno y no lo presentará como error.
- **RF-32:** SI la emisión rechaza el slug por no corresponder a la sede
  vinculada, ENTONCES EL SISTEMA informará el conflicto y conservará los datos
  del paciente.
- **RF-33:** SI la emisión rechaza la credencial o la IP del atril, ENTONCES EL
  SISTEMA volverá a la pantalla de espera y solicitará un código nuevo.
- **RF-34:** SI la sede tiene deshabilitada la emisión de turnos, ENTONCES EL
  SISTEMA informará que no es posible emitir en ese momento.
- **RF-35:** SI la emisión termina sin respuesta, ENTONCES EL SISTEMA informará
  que el resultado no pudo confirmarse y no afirmará que el turno no se emitió.
- **RF-36:** SI la emisión termina sin respuesta, ENTONCES EL SISTEMA no
  reintentará la emisión automáticamente.
- **RF-37:** SI la emisión termina sin respuesta, ENTONCES EL SISTEMA conservará
  los datos del formulario para un reintento manual.
- **RF-38:** CUANDO el operador reintente manualmente una emisión cuyo resultado
  no se confirmó, EL SISTEMA verificará primero si el paciente ya tiene un turno
  activo.
- **RF-39:** SI el paciente ya tiene un turno activo al reintentar, ENTONCES EL
  SISTEMA mostrará ese turno en lugar de emitir otro.
- **RF-40:** MIENTRAS se procese una emisión, EL SISTEMA impedirá repetir el
  envío.
- **RF-41:** EL SISTEMA no leerá, copiará ni almacenará la credencial del atril.
- **RF-42:** EL SISTEMA enviará las peticiones con credenciales incluidas
  cuando el frontend y la API estén en orígenes distintos.

### Administración del atril

- **RF-43:** SI el usuario no tiene el rol Administrador, ENTONCES EL SISTEMA no
  mostrará la administración del atril.
- **RF-44:** CUANDO el Administrador consulte una sede, EL SISTEMA mostrará las
  solicitudes de vinculación pendientes con su IP, fecha de solicitud y fecha de
  expiración.
- **RF-45:** EL SISTEMA no mostrará el código de solicitud en el listado
  administrativo.
- **RF-46:** CUANDO el Administrador inicie la aprobación, EL SISTEMA solicitará
  el código leído en la pantalla del atril y la sede a vincular.
- **RF-47:** CUANDO se apruebe el atril, EL SISTEMA mostrará la IP registrada
  por el sistema, la sede vinculada y la fecha de vinculación.
- **RF-48:** SI el código es inválido o está expirado, ENTONCES EL SISTEMA
  informará el rechazo sin presentar el atril como vinculado.
- **RF-49:** SI el código no existe o la sede no tiene la emisión de turnos
  habilitada, ENTONCES EL SISTEMA informará el motivo sin presentar el atril
  como vinculado.
- **RF-50:** SI la sede ya tiene un atril vinculado, ENTONCES EL SISTEMA
  informará que debe desvincularse el atril vigente antes de aprobar uno nuevo.
- **RF-51:** CUANDO el Administrador consulte la vinculación de la sede, EL
  SISTEMA mostrará el estado del atril, su IP, la fecha de vinculación y la
  fecha de revocación cuando exista.
- **RF-52:** CUANDO el Administrador desvincula el atril, EL SISTEMA mostrará la
  confirmación de la revocación y actualizará el estado de la sede.
- **RF-53:** SI se desvincula el atril, ENTONCES EL SISTEMA advertirá que la
  credencial quedó revocada y que se requiere aprobar un código nuevo para
  reconectar el equipo.
- **RF-54:** CUANDO se apruebe o se desvincule un atril, EL SISTEMA actualizará
  las solicitudes pendientes y la vinculación mostradas.
- **RF-55:** MIENTRAS se procese una aprobación o desvinculación, EL SISTEMA
  impedirá repetir la operación.
- **RF-56:** SI falla una aprobación o desvinculación, ENTONCES EL SISTEMA
  mostrará el error sin presentar el cambio como confirmado.

## Restricciones

- Interfaz y mensajes en español.
- Solo el Administrador accede a la administración del atril; el rol de Gestión
  no ve esa administración.
- Se reutilizan el flujo público de emisión y la configuración de sede
  existentes. No se crea un dominio, subdominio ni flujo alternativo.
- No se crean endpoints, payloads ni respuestas nuevas: la emisión del atril
  usa la misma operación pública y los cuatro servicios del contrato de atril.
- La emisión del atril conserva la misma cola, la misma respuesta y la regla de
  turno activo único que la pasarela pública.
- La credencial es una cookie HttpOnly: el frontend no la lee, no la copia, no
  la guarda y no la envía manualmente.
- El código de solicitud solo se muestra en la pantalla del atril; nunca en la
  administración.
- Un atril por sede. Para reemplazarlo se desvincula el vigente y se aprueba un
  código nuevo. La credencial no se reemite.
- La vista de atril no solicita ni envía geolocalización.
- La vista de atril no aprueba su propia vinculación.
- No se agregan dependencias.

## Fuera de alcance

- Cambiar el backend, la cookie, sus atributos o la validación de IP.
- Reemitir credenciales sin desvincular el atril.
- Aprobar o desvincular desde la pantalla del atril.
- Varios atriles por sede.
- Cambiar el flujo público móvil, su geolocalización o su ticket.
- Notificaciones, reportes, estadísticas o auditoría nuevos.
- Modo offline, impresión de turnos o autenticación propia del atril distinta
  de la cookie.

## Dependencias y decisiones de alcance

- Depende del contrato de la spec backend 010 para la vinculación y la emisión
  desde atril.
- Reutiliza la solicitud pública y la configuración de sede de la spec frontend
  006; no modifica su flujo ni sus reglas de geolocalización.
- El atril es la misma aplicación frontend, bajo el mismo origen; el slug de la
  sede forma parte del enlace público.
- Se decidió que, al reabrir la vista en espera de aprobación sin un código
  visible, se solicite automáticamente un código nuevo. El código no se
  persiste: solo vive en la pantalla.
- La emisión con resultado desconocido no se reintenta automáticamente. El
  reintento es manual y verifica antes si el paciente ya tiene un turno activo.

## Ajustes posteriores aprobados

- En la vista de atril, el teclado en pantalla del paso de identificación se
  muestra abierto por defecto, sin que el operador tenga que activarlo.
- El paso Tus datos conserva los teclados cerrados para que el operador elija
  qué dato completar primero.
