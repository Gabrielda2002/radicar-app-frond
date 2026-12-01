# Spec 011 — Operación de turnos por piso

**Alcance de esta entrega:** adaptación del frontend al contrato aprobado de la Spec 007 de `api-nordvital`. No autoriza migraciones ni activación de sedes.

## Objetivo

Indicar al paciente dónde debe esperar, permitir que el asesor gestione la cola de su módulo y mantener los llamados e historiales de cada piso separados en las pantallas de TV.

## Criterios de aceptación

### Emisión y ticket

- **RF-1:** CUANDO se cargue una sede, EL SISTEMA presentará las clasificaciones vigentes devueltas por el servidor.
- **RF-2:** CUANDO se solicite un turno, EL SISTEMA enviará el código de clasificación seleccionado sin indicar un piso.
- **RF-3:** CUANDO el servidor indique que el paciente ya tiene un turno activo, EL SISTEMA ofrecerá un enlace a ese turno sin emitir otro.
- **RF-4:** DONDE el servidor asigne un piso, EL SISTEMA mostrará el piso de espera en el ticket.
- **RF-5:** MIENTRAS el turno esté pendiente, EL SISTEMA mostrará la hora de ingreso a su cola vigente.
- **RF-6:** SI el servidor no devuelve una estimación de espera, ENTONCES EL SISTEMA la mostrará como no disponible.
- **RF-7:** CUANDO se transfiera un turno, EL SISTEMA reflejará la nueva cola en el ticket sin cambiar su código.
- **RF-8:** SI el servidor rechaza la emisión porque no hay una franja abierta, ENTONCES EL SISTEMA mostrará el rechazo sin reintentar automáticamente.

### Panel de atención

- **RF-9:** CUANDO se consulte la cola del módulo, EL SISTEMA mostrará las filas en el orden devuelto por el servidor.
- **RF-10:** CUANDO se aplique un filtro de clasificación, EL SISTEMA ocultará las filas que no coincidan sin recalcular los conteos.
- **RF-11:** DONDE la sede tenga configuración pública habilitada, EL SISTEMA mostrará `0` junto a las clasificaciones vigentes sin pendientes.
- **RF-12:** SI la sede no tiene configuración pública habilitada, ENTONCES EL SISTEMA solo ofrecerá como filtros de clasificación los grupos presentes en la cola.
- **RF-13:** CUANDO el asesor pulse «Llamar siguiente», EL SISTEMA solicitará el siguiente turno sin aplicar el filtro visible.
- **RF-14:** CUANDO el asesor pulse «Llamar» en una fila, EL SISTEMA solicitará ese turno específico.
- **RF-15:** SI el turno elegido ya no está disponible, ENTONCES EL SISTEMA actualizará el panel sin llamar a otro turno.
- **RF-16:** MIENTRAS un turno esté en atención, EL SISTEMA mostrará el documento y el celular únicamente al asesor a cargo.
- **RF-17:** CUANDO se abra el historial diario del módulo, EL SISTEMA mostrará por turno el total de llamados y la hora del último.
- **RF-18:** SI el servidor rechaza una transferencia porque el destino está cerrado, ENTONCES EL SISTEMA conservará la información del turno de origen.

### TV normal y Lite

- **RF-19:** DONDE la sede opere por pisos, EL SISTEMA mostrará en cada TV solo los activos, próximos e historial que correspondan al piso configurado.
- **RF-20:** DONDE la sede no opere por pisos, EL SISTEMA conservará la pantalla histórica por sede.
- **RF-21:** CUANDO un turno se transfiera a otro piso, EL SISTEMA conservará sus llamados anteriores en el historial de la pantalla de origen.
- **RF-22:** CUANDO se muestre el nombre de una persona en el llamado o historial de TV, EL SISTEMA usará exclusivamente el nombre abreviado devuelto por el servidor.
- **RF-23:** EL SISTEMA omitirá documentos, celulares y enlaces privados de la TV.

## Dependencias y pendientes

- La operación multipiso requiere definir pisos reales, módulos, servicios y franjas por sede, además de identificar la pantalla de cada piso.
- La validación con el backend y las TVs de una sede real sigue pendiente. Las pruebas simuladas no acreditan el ensayo de migraciones ni la activación.

## Fuera de alcance

- Crear endpoints o pantallas para administrar pisos, asignaciones a pisos, franjas o clasificaciones.
- Ejecutar migraciones, cargar datos operativos, habilitar el enrutamiento por pisos o desplegar.
- Modificar el diagnóstico o la reproducción de audio de la TV fuera de la suscripción por piso.
