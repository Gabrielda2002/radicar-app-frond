# Plan frontend 011 — Integración de turnos por piso

**Fuente de contrato:** observaciones de Engram en `api-nordvital`: `turnos/frontend/spec-007-contrato-general` (#647), `turnos/frontend/spec-007-panel` (#648, revisión 2) y `turnos/frontend/spec-007-tv` (#649). Este documento resume el consumo; no redefine el contrato del backend.

## Integración por flujo

| Flujo | Integración |
|---|---|
| Emisión pública | Leer `classifications` y `services` de `GET /turnos/sedes/:slug/config`. Enviar el `code` de clasificación a `POST /turnos/ticket` sin `floorId`. Separar la emisión exitosa del `409` con `activeTicket`. |
| Ticket | Consultar `GET /turnos/ticket/:token` y mostrar `floor` si existe. Usar `queueEnteredAt`, no `createdAt`, para la hora de ingreso a la cola. Conservar la cancelación existente. Los eventos `ticket:llamado`, `ticket:rellamado` y `ticket:actualizado` disparan una nueva consulta, sin asumir el orden de llegada. |
| Panel | Obtener `headquarterSlug` del módulo en `GET /turnos/atencion/opciones`. Combinar el catálogo público con `pendingQueueByClassification` de `GET /turnos/atencion/estado-actual`. Si el slug es `null`, usar solo los grupos devueltos por el estado. Aplicar el filtro sobre `pendingQueue` sin reordenarla. |
| Acciones de atención | Usar `POST /turnos/atencion/accion`. `LLAMAR` lleva `turnoId` solo para una fila; un `409` vuelve a consultar el estado. Transferir con `newServiceId`, sin seleccionar piso en el cliente. Leer historial y contacto del estado confirmado por el servidor. |
| TV normal y Lite | Consultar `GET /turnos/tv/:slug/estado`, con `floorId` solo en sedes multipiso. La TV normal se une al `tvRoom` devuelto y consulta nuevamente ante los eventos de cola y turno. Lite conserva el sondeo mediante `XMLHttpRequest`. Ambas muestran `patientDisplayName`, no reconstruyen el nombre. |

Los modelos se mantienen en `src/models/ITurnos.ts` y `src/models/ITurnoAtencion.ts`. Los servicios, stores, hooks y pantallas React están en `src/featuures/Turnos/`; el cliente Lite está en `public/turnos-tv-lite.js`. No se agregan dependencias.

## Preparación operativa antes de habilitar una sede

1. Ensayar y aplicar las migraciones de MySQL en un entorno autorizado.
2. Cargar, mediante base de datos o migración autorizada, los pisos reales, el piso de cada módulo y los servicios de cada piso con su franja diaria, si aplica. Un servicio habilitado sin franja admite ingresos durante toda la jornada.
3. Preparar los enlaces de TV: `/turnos/tv/:slug?floorId=<ID>` o `/turnos/tv-lite/:slug?floorId=<ID>`, usando el ID real del piso. Omitir el parámetro en sedes sin pisos.
4. Validar en un entorno de prueba una sede sin pisos y una multipiso. Comprobar emisión dentro y fuera de franja, llamado de pendientes después del cierre, transferencia y aislamiento de las TVs.
5. Habilitar el enrutamiento en producción solo después de verificar la configuración y contar con autorización.

El frontend no lista pisos ni administra horarios. Si se requiere editar esa configuración desde la aplicación, hace falta una entrega separada de backend y frontend.
