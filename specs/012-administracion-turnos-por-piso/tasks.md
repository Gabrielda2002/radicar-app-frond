# Tareas frontend 012

- [x] Registrar catálogo de clasificaciones y aplicar permisos.
- [x] Integrar pisos, horarios y selector de piso de módulos.
- [x] Integrar activación por sede, enlaces de TV por piso y confirmación de retiros.
- [x] Ejecutar compilación y lint.
- [x] Validar el recorrido en navegador con Admin y Gerente mediante API simulada.
- [ ] Validar con API y datos de desarrollo autorizados, incluidos conflictos al activar y retirar servicios y el comportamiento del ticket y la TV.

## Evidencia

- `pnpm build`: salida 0; advertencias de empaquetado preexistentes.
- `pnpm exec eslint src/featuures/Turnos/Admin src/models/ITurnoAdmin.ts`: salida 0. Al incluir `tableRegistry.ts`, ESLint señala el `any` preexistente en la definición de la entrada.
- `pnpm lint`: salida 1, con los mismos 365 errores y 51 advertencias preexistentes.
- Playwright, servidor Vite local y HTTP simulado: registro de clasificación, código inmutable, desactivación y `409` al borrar; alta de piso, validación de franja incompleta, oferta horaria y de jornada completa, asignación de módulo a piso, activación y enlace de TV, confirmación de retiro. El Gerente consultó el catálogo y la configuración sin controles ni peticiones de escritura.

## Límite de reversión

Retirar la tarjeta nueva del registro y los cambios administrativos de `src/featuures/Turnos/Admin/` y `src/models/ITurnoAdmin.ts`. No revertir el contrato público, panel ni TV de la Spec 011.
