# VetCita — Gestión de Citas Veterinarias

Aplicación web funcional para gestionar citas veterinarias, mascotas, servicios y más. Desarrollada con HTML5, CSS3 y JavaScript vanilla como parte de la evaluación Sumativa 2 de la asignatura.

## Características

- Registro e inicio de sesión de usuarios (clientes, veterinarios, admin)
- CRUD completo de mascotas con historial clínico y vacunas
- Agenda de citas con filtros por estado, mascota y búsqueda
- Calendario interactivo (vista mensual, semanal y diaria)
- Lista de espera para horarios no disponibles
- Reportes y exportación a CSV
- Gestión de servicios veterinarios
- Perfil de usuario editable
- Diseño responsive (mobile-first)
- Persistencia con localStorage

## Requisitos mínimos obligatorios cubiertos

| Requisito | Estado |
|-----------|--------|
| Formulario HTML con 3+ campos (texto, email/número, select) | ✅ |
| Validaciones avanzadas en JS (regex, campos obligatorios, sanitización) | ✅ |
| Manipulación del DOM para mostrar/actualizar/eliminar datos | ✅ |
| Arreglo de objetos para almacenamiento | ✅ |
| Funciones modulares y reutilizables | ✅ |
| Prevención XSS: textContent, createElement, escHtml(), sanitize() | ✅ |
| Repositorio GitHub + GitHub Pages | ✅ |
| Evidencia de apoyo con IA | ✅ (ver sección) |

## Funciones reutilizables clave

- `validateField(valor, reglas)` — Validación genérica con regex, required, min/max
- `sanitize(str)` — Elimina caracteres HTML peligrosos
- `escHtml(str)` — Convierte texto seguro a HTML usando textContent + innerHTML
- `showToast(mensaje, tipo)` — Notificaciones temporales
- `showModal(título, html)` — Ventanas modales dinámicas
- `renderPetsList()`, `renderAppointments()`, etc. — Renderizado modular

## Uso de IA

Durante el desarrollo se utilizaron herramientas de IA (ChatGPT y asistente de codificación) para:

| Aspecto | Prompt utilizado | Mejora aplicada |
|---------|-----------------|-----------------|
| Validaciones | "Genérame validaciones con regex para email, teléfono y nombre en español" | Se creó el objeto `VALIDATORS` con regex reutilizables y la función `validateField()` |
| Refactorización | "Cómo puedo reemplazar innerHTML inseguro por createElement de forma masiva" | Se identificaron puntos críticos y se aplicó `escHtml()` en todo el código |
| Seguridad | "Qué patronesXSS debo evitar en un gestor de citas veterinarias" | Se implementó `sanitize()` y se eliminaron usos peligrosos de innerHTML |
| Estructura de datos | "Cómo organizar datos de citas con horarios y disponibilidad" | Se diseñó `getAvailableTimeSlots()` y el sistema de lista de espera |
| UI/UX | "Dame una paleta de colores vibrante para una app veterinaria" | Se aplicó la paleta Púrpura + Coral + Cian con gradientes y animaciones |

## Cómo ejecutar

1. Clona el repositorio: `git clone https://github.com/tu-usuario/vetcita.git`
2. Abre `index.html` en tu navegador (o sirve con cualquier servidor estático)
3. Usa las credenciales de demo:
   - **Admin:** admin@vetcita.com / admin123
   - **Veterinario:** laura@vetcita.com / vet123
   - **Cliente:** ana@email.com / cliente123

## Tecnologías

- HTML5
- CSS3 (Flexbox, Grid, animaciones, variables CSS, responsive)
- JavaScript vanilla (ES5 compatible, sin frameworks)
- localStorage para persistencia
- GitHub Pages para despliegue

## Estructura del proyecto

```
/
├── index.html          # Estructura HTML con todas las vistas
├── css/
│   └── style.css       # Estilos completos (~1400 líneas)
├── js/
│   ├── data.js         # Módulo de datos: CRUD, seed data, utilidades
│   └── app.js          # Módulo de aplicación: UI, eventos, validaciones
└── README.md           # Este archivo
```
