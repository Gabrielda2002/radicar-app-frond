# Tareas y verificación frontend 011

## Implementación

- [x] Emisión y ticket (RF-1–8): catálogo dinámico, enlace al turno activo, piso y actualización por eventos.
- [x] Panel (RF-9–18): cola y conteos del servidor, filtros locales, llamado manual, historial y contacto durante la atención.
- [x] TV normal y Lite (RF-19–23): estado por piso, compatibilidad sin pisos y nombre abreviado.

## Evidencia del 30 de noviembre de 2026

| Verificación | Resultado |
|---|---|
| `pnpm build` | Salida 0. Vite compiló con advertencias preexistentes de empaquetado. |
| `pnpm exec eslint src/featuures/Turnos src/models/ITurnos.ts src/models/ITurnoAtencion.ts public/turnos-tv-lite.js` | Salida 0, sin diagnósticos. |
| `pnpm lint` | Salida 1 por problemas preexistentes: 365 errores y 51 advertencias. |
| Playwright local, HTTP y sockets simulados | Emisión `201`, `409` con enlace al ticket activo, código de clasificación sin `floorId`, espera no disponible. |
| Playwright local, panel simulado | Clasificación con cero, filtro local, llamado manual `409` sin sustitución, automático sin `turnoId`, contacto solo tras «Atender», historial y sede con slug `null`. |
| Playwright local, TVs y ticket simulados | Sala histórica sin piso, rechazo de TV multipiso sin `floorId` y transferencia entre dos pisos: ticket actualizado, turno próximo en destino (TV normal y Lite), historial preservado en origen. |

## Pendiente de validación operativa

- [ ] Ensayar y aplicar las migraciones en MySQL con autorización.
- [ ] Confirmar y cargar pisos, módulos, servicios y franjas reales de la sede de prueba.
- [ ] Validar con API real una sede sin pisos y una multipiso, incluida la franja cerrada y la cancelación.
- [ ] Verificar los enlaces, el aislamiento y los avisos en los dispositivos de TV destinados a la operación.
- [ ] Autorizar el despliegue y la activación en producción.

## Límite de reversión

La adaptación es de frontend. Para retirarla, revertir únicamente los cambios del flujo público, panel y TV descritos en el plan. No retirar el diagnóstico o la prueba de audio preexistentes, ni revertir migraciones del backend a partir de este documento.
