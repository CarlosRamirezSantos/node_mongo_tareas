📋 Gestor de Tareas en Tiempo Real

Aplicación web para la gestión de tareas y usuarios, con autenticación, roles, CRUD completo, consultas avanzadas y actualización en tiempo real mediante WebSockets.

El sistema distingue entre administradores y usuarios estándar, controlando el acceso a las funcionalidades según el rol.

🚀 Tecnologías utilizadas

Backend: Node.js + Express

Autenticación: JWT

Base de datos: MongoDB / PostgreSQL (según implementación)

Tiempo real: WebSockets (Socket.IO)

Frontend: HTML + CSS + JavaScript (interfaz sencilla)

Datos fake: @faker-js/faker

🔐 Autenticación y roles
👤 Usuarios

Registro y login con credenciales

Autenticación basada en tokens

Roles disponibles:

Administrador

Usuario estándar

👑 Rol Administrador

El administrador tiene control total del sistema:

✅ Crear, editar, asignar y eliminar tareas

✅ Acceder a todas las rutas del CRUD de tareas

✅ Generar automáticamente n usuarios con datos aleatorios usando Faker

✅ Asignar tareas a cualquier usuario

🙋 Rol Usuario Estándar

Los usuarios estándar pueden:

👀 Ver tareas generales disponibles

📌 Ver sus tareas:

Por hacer

En progreso

Completadas

🔄 Cambiar el estado de una tarea:

por hacer → haciendo → hecha

📥 Coger una tarea libre

📤 Soltar una tarea asignada

❌ Restricciones:

No pueden eliminar tareas

No pueden reasignar tareas a otros usuarios

🗂️ CRUD de Tareas

Todas las rutas están agrupadas bajo:

/tasks

📝 Estructura de una tarea

Cada tarea contiene:

Descripción

Duración estimada (en horas)

Dificultad: XS | S | M | L | XL

Estado:

por hacer

haciendo

hecha

Usuario asignado (opcional)

🔒 Solo los administradores pueden crear, editar, asignar o eliminar tareas.

🔍 Consultas disponibles (cliente)

La interfaz permite realizar las siguientes consultas:

🔎 Tareas de una complejidad específica

📊 Tareas dentro de un rango de dificultad

🧮 Número de tareas de máxima dificultad

👤 Tareas asociadas a una persona concreta

🎯 Tareas de una persona filtradas por dificultad

📦 Tareas sin asignar, ordenadas por:

Duración

Dificultad

➕ Consulta personalizada adicional (a elección)

⚡ Funcionalidad en tiempo real

Gracias a WebSockets:

🔔 El dashboard muestra un contador de tareas sin asignar

Se actualiza automáticamente

♻️ Las listas de tareas:

Se recargan en tiempo real

O notifican los cambios al usuario

Esto garantiza que todos los clientes vean siempre el estado actualizado del sistema.

🎨 Requisitos de diseño

📁 Código organizado y modular

🔌 Clara separación entre:

Backend

Frontend

Lógica de roles

🛡️ Aplicación robusta y segura

🧠 Fácil de mantener y escalar
