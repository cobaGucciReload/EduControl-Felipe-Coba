# EduControl

Panel escolar sencillo hecho con HTML, CSS y JavaScript.

## Cómo usarlo

Abre `index.html` en un navegador moderno. No requiere instalar dependencias ni iniciar un servidor.

## Funciones

- Consulta, busca, agrega y elimina alumnos.
- Registra calificaciones de Matemáticas, Español e Historia; calcula promedios automáticamente.
- Marca asistencia diaria como presente o ausente y guarda el registro.
- El Dashboard calcula alumnos, promedios y asistencia usando los datos registrados.

Los alumnos, calificaciones y asistencias se guardan en `localStorage` del navegador. Los datos de ejemplo se cargan la primera vez; puedes editarlos o reemplazarlos desde las secciones de Alumnos, Calificaciones y Asistencia. Los datos permanecen en el mismo navegador y dispositivo.

## Archivos

- `index.html`: estructura de la aplicación.
- `styless.css`: estilos y diseño adaptable.
- `app.js`: navegación, cálculos, asistencia y almacenamiento.