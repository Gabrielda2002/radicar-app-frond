# Plan frontend 012

Fuente: Engram `api-nordvital`, `turnos/frontend/spec-008-admin-handoff` (#665, revisión 2).

| Unidad | Trabajo |
|---|---|
| Catálogo | Registrar «Clasificaciones de turnos» en el grupo Turnos; usar `GET/POST/PUT/DELETE /turnos/admin/clasificaciones`. |
| Configuración por sede | Leer pisos y reemplazar ofertas completas de cada piso; editar módulos con `floorId` y enviar `isFloorRoutingEnabled` con el formulario completo de sede. Generar enlaces de TV con `floorId` a partir del piso seleccionado, sin persistir una configuración de dispositivos. |
| Permisos y consistencia | Administrador edita; Gerente consulta. Mantener los errores del backend y volver a consultar ofertas tras retirar un servicio. |

Validar con una sede de prueba: asignar servicios, crear pisos, guardar horarios, asignar módulos y activar sin turnos abiertos. Probar un guardado rechazado y verificar que un servicio conservado no pierde su horario.
