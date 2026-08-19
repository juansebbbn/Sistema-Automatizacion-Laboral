# Cambios solicitados

> Backlog de pedidos del usuario. Se lee primero en cada sesión, antes que el roadmap de `documentacion/SPEC.md` sección 12 y antes que los "próximos pasos" de `PROGRESO.md`. Ver mecanismo completo en `documentacion/SPEC.md` sección 0.8.

## Pendientes

_(sin ítems pendientes por ahora)_

## Completados

- [x] [pedido: 19/08/2026 · completado: 19/08/2026] El sistema debe ser multi usuario. Realizar las modificaciones necesarias para que puedan registrarse usuarios y la estructura de la base de datos siga funcionando. — Registro público (`POST /api/auth/registro`, auto-login) sin invitación; se agregó `usuario_id` (migración `V10`) a todas las tablas de datos personales y cada módulo del backend quedó scopeado por el usuario autenticado (`ContextoUsuarioActual`), con chequeo de dueño en cada lookup por id para que un usuario no pueda leer ni tocar datos de otro. Detalle técnico completo en `documentacion/PROGRESO.md`, entrada del 19/08/2026.
- [x] [pedido: 19/08/2026 · completado: 19/08/2026] La interfaz visual está muy rota. Necesito que sea mucho más clara y fácil de usar. — La causa concreta: el home seguía siendo el placeholder de la primera sesión ("los módulos se van a ir agregando acá") a pesar de que los 7 módulos ya estaban implementados, y la barra de navegación no tenía versión mobile (los links se cortaban y se pegaban contra "Cerrar sesión" en pantallas chicas). Se reemplazó el home por un dashboard real (progreso de onboarding + cards de cada módulo con datos en vivo) y se agregó menú hamburguesa + resaltado del link activo a la navegación. Detalle en `documentacion/PROGRESO.md`, misma entrada.

_(los pedidos registrados en `documentacion/DUDAS.md` — filtro de búsqueda solo-LinkedIn, mecanismo de este mismo archivo, análisis de contacto por IA, checkboxes de formato de contenido — ya fueron incorporados directamente como parte de `documentacion/SPEC.md` y `documentacion/RESEARCH.md` antes de empezar a codear, así que se implementan como parte del roadmap normal en vez de quedar acá como ítems sueltos.)_
