import { writable, derived } from 'svelte/store'

// ── Pacientes ──────────────────────────────────────────────
export const pacientes = writable([
  {
    id: 1,
    nombre: 'Laura Ríos',
    cedula: '1061234567',
    telefono: '3105551234',
    correo: 'laura.rios@email.com',
    fechaNacimiento: '1990-04-15',
  },
  {
    id: 2,
    nombre: 'Carlos Mera',
    cedula: '1062345678',
    telefono: '3115552345',
    correo: 'carlos.mera@email.com',
    fechaNacimiento: '1985-11-02',
  },
  {
    id: 3,
    nombre: 'Sandra Díaz',
    cedula: '1063456789',
    telefono: '3125553456',
    correo: 'sandra.diaz@email.com',
    fechaNacimiento: '1995-07-28',
  },
])

// ── Citas ──────────────────────────────────────────────────
export const citas = writable([
  {
    id: 1,
    pacienteId: 1,
    medico: 'Dr. Andrés Tobar',
    especialidad: 'Fisioterapia',
    fecha: '2026-04-10',
    hora: '08:00',
    estado: 'Confirmada',
    notas: 'Primera sesión de rehabilitación lumbar.',
  },
  {
    id: 2,
    pacienteId: 2,
    medico: 'Dra. Mónica Paz',
    especialidad: 'Terapia Neural',
    fecha: '2026-04-10',
    hora: '09:00',
    estado: 'Pendiente',
    notas: '',
  },
  {
    id: 3,
    pacienteId: 3,
    medico: 'Dr. Andrés Tobar',
    especialidad: 'Quiropraxia',
    fecha: '2026-04-11',
    hora: '10:30',
    estado: 'Confirmada',
    notas: 'Dolor cervical crónico.',
  },
])

// ── Contadores de ID ───────────────────────────────────────
export const nextPacienteId = writable(4)
export const nextCitaId     = writable(4)

// ── Derived: citas con datos del paciente embebidos ────────
export const citasConPaciente = derived(
  [citas, pacientes],
  ([$citas, $pacientes]) =>
    $citas.map(c => ({
      ...c,
      paciente: $pacientes.find(p => p.id === c.pacienteId) || null,
    }))
)
