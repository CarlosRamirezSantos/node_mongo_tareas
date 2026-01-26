4o Tareas.
Vamos a desarrollar una aplicación que gestione tareas y usuarios que las realizan, con autenticación, roles y
funcionalidad en tiempo real.
Funcionalidades principales:
1. Autenticación
o Login y registro de usuarios.
o Los usuarios tendrán roles: administrador y usuario estándar.
2. Administrador
o Puede generar, editar y asignar tareas.
o Puede llenar el sistema con n usuarios de manera automática usando datos aleatorios. Investiga
un equivalente de Faker para NodeJS (ej. faker.js o @faker-js/faker).
o Puede acceder a todas las rutas del CRUD de tareas.
3. Usuarios estándar (clientes)
o Pueden ver:
§ Tareas generales por realizar.
§ Tareas asignadas: por hacer, en progreso y completadas.
o Pueden coger una tarea nueva, soltarla, o cambiar su estado: de “por hacer” → “haciendo” →
“hecha”.
o No pueden eliminar ni reasignar tareas.

CRUD de Tareas
• Las rutas del CRUD se agruparán bajo /tasks.
• Cada tarea tendrá:
o Descripción
o Duración estimada (en horas)
o Dificultad: XS, S, M, L, XL
o Estado: por hacer, haciendo, hecha
• Solo administradores podrán crear, editar, asignar o eliminar tareas.
Cliente (interfaz sencilla)
Debe permitir consultar:
• Tareas de una complejidad específica.
• Tareas dentro de un rango de dificultad (menor → mayor).
• Número de tareas de máxima dificultad.
• Tareas asociadas a una persona específica.
• Tareas de una persona específica filtradas por dificultad.
• Tareas sin asignar, ordenadas por duración y dificultad.
• Consulta personalizada adicional que consideres útil.

Funcionalidad en tiempo real (WebSocket)
• El dashboard del cliente mostrará un contador de tareas sin asignar, que se actualice automáticamente.
• Las listas de tareas visibles en el cliente deberán recargarse automáticamente o indicar de alguna forma
la actualización de la situación de las tareas.
Requisitos de diseño
• La aplicación debe ser robusta, organizada y clara.
• La separación de funcionalidades entre backend, frontend y lógica de roles debe ser evidente.
