# Piedrazul — CRUD Pacientes y Citas
## Ingeniería de Software III · Universidad del Cauca · 2026

Proyecto Svelte + Vite que implementa un CRUD de **Pacientes** y **Citas médicas**
para la Red de Servicios Médicos Piedrazul.

---

## Tecnologías

| Herramienta | Versión | Rol |
|-------------|---------|-----|
| [Svelte](https://svelte.dev) | ^4 | Framework frontend reactivo |
| [Vite](https://vitejs.dev)   | ^5 | Bundler / servidor de desarrollo |

---

## Estructura del proyecto

```
piedrazul/
├── index.html                  ← Punto de entrada HTML
├── vite.config.js              ← Configuración de Vite + plugin Svelte
├── package.json
└── src/
    ├── main.js                 ← Monta la app en el DOM
    ├── App.svelte              ← Componente raíz (layout + navegación)
    ├── stores/
    │   └── store.js            ← Estado global con writable/derived stores
    └── components/
        ├── Pacientes.svelte    ← CRUD completo de pacientes
        ├── Citas.svelte        ← CRUD completo de citas médicas
        ├── Toast.svelte        ← Notificación flotante
        └── Confirmar.svelte    ← Diálogo de confirmación de eliminación
```

---

## Cómo correr el proyecto

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar servidor de desarrollo
npm run dev

# 3. Abrir en el navegador
#    http://localhost:5173
```

---

## Funcionalidades implementadas

### Pacientes
- ✅ **Crear** — Modal con formulario validado (nombre, cédula, teléfono obligatorios)
- ✅ **Listar** — Tabla con búsqueda por nombre o cédula
- ✅ **Editar** — Abre el mismo modal precargado con los datos del paciente
- ✅ **Eliminar** — Confirmación antes de borrar

### Citas médicas
- ✅ **Crear** — Selección de paciente registrado, médico, especialidad, fecha y hora
- ✅ **Listar** — Tabla con búsqueda y filtro por estado (Pendiente, Confirmada, etc.)
- ✅ **Editar** — Permite cambiar cualquier campo incluyendo estado
- ✅ **Eliminar** — Confirmación antes de borrar
- ✅ **Validación de conflicto** — Impide dos citas al mismo médico en la misma fecha/hora

### Arquitectura Svelte utilizada
- `writable` stores para el estado de pacientes y citas
- `derived` store para combinar citas + datos del paciente en tiempo real
- Props (`export let`) para comunicación padre → hijo
- Event handlers nativos de Svelte (`on:click`, `on:input`)
- Reactividad declarativa con `$:` (reactive statements)
- Directivas: `bind:value`, `class:active`, `{#if}`, `{#each}`, `{#key}`

---

## Datos de prueba incluidos

El archivo `store.js` incluye datos iniciales:

**Pacientes:** Laura Ríos, Carlos Mera, Sandra Díaz

**Citas:** 3 citas de ejemplo con diferentes estados y especialidades
(Fisioterapia, Terapia Neural, Quiropraxia)

---

## Notas para el video
- Mostrar reactividad: crear un paciente y ver cómo aparece disponible al agendar una cita
- Demostrar validación de conflicto de horario
- Mostrar los stores en DevTools de Svelte (extensión de Chrome)
