# Spec 012 — Administración de turnos por piso

## Objetivo

Configurar la operación multipiso y gestionar el catálogo de clasificaciones desde Configuración → Turnos, sin recurrir a edición manual de la base de datos.

## Criterios de aceptación

- **RF-1:** MIENTRAS el usuario sea Gerente, EL SISTEMA permitirá consultar la configuración multipiso y las clasificaciones sin ofrecer acciones de escritura.
- **RF-2:** CUANDO un Administrador consulte una sede, EL SISTEMA ofrecerá crear, editar y eliminar pisos de esa sede.
- **RF-3:** CUANDO un Administrador edite la oferta de un piso, EL SISTEMA permitirá seleccionar servicios activos asignados a esa sede.
- **RF-4:** SI falta una hora o el cierre no es posterior a la apertura, ENTONCES EL SISTEMA impedirá guardar la franja.
- **RF-5:** DONDE ambas horas estén vacías, EL SISTEMA mostrará el servicio como disponible durante toda la jornada.
- **RF-6:** CUANDO se configure un módulo, EL SISTEMA ofrecerá únicamente pisos de su sede o la opción de dejarlo sin piso.
- **RF-7:** CUANDO se edite una sede, EL SISTEMA permitirá solicitar la activación o desactivación del enrutamiento por pisos.
- **RF-8:** SI el servidor rechaza un cambio, ENTONCES EL SISTEMA mostrará el error sin presentar la configuración como guardada.
- **RF-9:** CUANDO un Administrador solicite retirar un servicio de la sede, EL SISTEMA advertirá que se eliminarán sus ofertas por piso antes de guardar.
- **RF-10:** CUANDO se confirme un retiro mediante un guardado exitoso, EL SISTEMA actualizará las ofertas visibles.
- **RF-11:** CUANDO se abra «Clasificaciones de turnos», EL SISTEMA mostrará código, nombre y estado de las clasificaciones activas e inactivas.
- **RF-12:** CUANDO un Administrador edite una clasificación, EL SISTEMA mantendrá su código inmutable.
- **RF-13:** SI el servidor rechaza una eliminación por existir turnos históricos, ENTONCES EL SISTEMA conservará la clasificación y permitirá desactivarla.
- **RF-14:** DONDE una sede opere por pisos, EL SISTEMA mostrará enlaces de TV normal y Lite únicamente después de seleccionar un piso de esa sede.

## Fuera de alcance

- Ejecutar migraciones, cargar configuraciones reales, desplegar o activar sedes reales.
- Cambiar las reglas de emisión, atención o TV de la Spec 011.
