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

| Función | Descripción |
|---------|-------------|
| `validateField(valor, reglas)` | Validación genérica con regex, required, min/max, minVal/maxVal |
| `validateFutureDate(dateStr)` | Valida que una fecha sea hoy o futura |
| `sanitize(str)` | Reemplaza caracteres HTML peligrosos (`< > " '`) por entidades |
| `escHtml(str)` | Convierte texto seguro a HTML usando `textContent` + `innerHTML` |
| `showToast(mensaje, tipo)` | Notificaciones temporales auto-descartables |
| `showModal(título, buildFn)` | Ventana modal segura: recibe una función que construye el DOM con `createElement` |
| `renderDashboard()`, `renderPetsList()`, `renderAppointments()`, `renderCalendar()`, etc. | Renderizado modular por vista |

## Uso de IA

Durante el desarrollo se utilizaron herramientas de IA (ChatGPT y Copilot) para apoyar la validación, refactorización y mejora del código. A continuación se documentan los prompts utilizados y las mejoras aplicadas:

| Aspecto | Prompt utilizado | Mejora aplicada |
|---------|-----------------|-----------------|
| **Validaciones con regex** | *"Genérame validaciones con regex para email, teléfono y nombre en español, con función validateField reutilizable"* | Se creó el objeto `VALIDATORS` con 6 regex (`email`, `phone`, `name`, `petName`, `password`, `number`, `positiveInt`) y la función `validateField()` con soporte para `required`, `regex`, `min`, `max`, `minVal`, `maxVal`. |
| **Refactorización showModal segura** | *"Cómo refactorizar showModal para eliminar innerHTML y usar createElement + textContent, manteniendo compatibilidad con contenido dinámico"* | Se implementaron dos versiones: `showModal(title, buildFn)` que recibe un callback para construir el DOM con `createElement`, y `showModalHtml(title, html)` para casos controlados donde el HTML es estático. |
| **Validación de fecha futura** | *"Necesito una función que valide que una cita no se pueda agendar en el pasado, con formato YYYY-MM-DD"* | Se creó `validateFutureDate()` que compara la fecha ingresada contra `Date.now()` y retorna mensajes de error descriptivos. |
| **Refactorización del calendario** | *"Convierte el renderizado del calendario (vistas mensual, semanal y diaria) de innerHTML a createElement para prevenir XSS"* | Las tres vistas (`renderMonthView`, `renderWeekView`, `renderDayView`) fueron reescritas usando `document.createElement`, `textContent` y `classList`, eliminando toda concatenación de HTML. |
| **Seguridad XSS** | *"Qué patrones XSS debo evitar en un gestor de citas veterinarias y cómo aplicar defense in depth"* | Se implementó `sanitize()` para limpieza de entrada, `escHtml()` para escape en salida, se eliminaron todos los `innerHTML` con datos dinámicos (refactorizados a `createElement`/`textContent`), y se agregó sanitización en `showServiceModal`. |
| **Refactorización de confirm() a modal** | *"Reemplaza el confirm() nativo de JavaScript por un modal personalizado usando createElement para mejor UX y seguridad"* | Se reemplazó el `confirm()` en el dashboard por `showModal()` con botones construidos mediante createElement, manteniendo la misma funcionalidad con mejor experiencia visual. |
| **Estructura de datos** | *"Cómo organizar datos de citas veterinarias con horarios, disponibilidad y lista de espera usando arreglos de objetos"* | Se diseñó el módulo `VetData` con modelo relacional (usuarios, mascotas, citas, servicios, vacunas, waitlist) con funciones CRUD, `getAvailableTimeSlots()`, `isTimeSlotAvailable()`, y `checkWaitlistAvailability()`. |
| **Validaciones de rango numérico** | *"Agrega validación de rango para peso (0.01-500 kg), precio positivo, y duración máxima en el formulario de servicios"* | Se extendió `validateField()` con `minVal`/`maxVal` y se aplicaron rangos realistas al peso de mascotas, precio y duración de servicios. |
| **UI/UX** | *"Dame una paleta de colores vibrante y moderna para una aplicación veterinaria, con diseño responsive mobile-first"* | Se aplicó la paleta Púrpura (#6c5ce7) + Coral (#fd79a8) + Cian (#00cec9) con gradientes, tarjetas con sombra, animaciones suaves y diseño completamente responsive. |

## Despliegue

La aplicación está desplegada en GitHub Pages:
[https://milanesapollo.github.io/vetcita/](https://milanesapollo.github.io/vetcita/)

## Cómo ejecutar localmente

1. Clona el repositorio:
   ```
   git clone https://github.com/milanesapollo/vetcita.git
   ```
2. Abre `index.html` en tu navegador (o sirve con cualquier servidor estático, ej. `npx serve .`)
3. Usa las credenciales de demo:
   - **Admin:** admin@vetcita.com / admin123
   - **Veterinario:** laura@vetcita.com / vet123
   - **Cliente:** ana@email.com / cliente123

## Tecnologías

- HTML5 semántico con atributos ARIA
- CSS3 (Flexbox, Grid, animaciones, variables CSS, custom properties, diseño responsive mobile-first)
- JavaScript vanilla (ES5, IIFE module pattern, sin frameworks ni librerías externas)
- localStorage para persistencia de datos
- GitHub Actions + GitHub Pages para CI/CD y despliegue

## Estructura del proyecto

```
/
├── index.html          # Estructura HTML con todas las vistas (SPA)
├── css/
│   └── style.css       # Estilos completos (~1400 líneas) con diseño responsive
├── js/
│   ├── data.js         # Módulo de datos: CRUD, seed data, utilidades de negocio
│   └── app.js          # Módulo de aplicación: UI, eventos, validaciones, renderizado
├── .nojekyll           # Desactiva Jekyll para GitHub Pages
└── README.md           # Documentación del proyecto
```
