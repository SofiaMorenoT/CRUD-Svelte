<script>
  import { citas, pacientes, citasConPaciente, nextCitaId } from '../stores/store.js'
  import Confirmar from './Confirmar.svelte'

  export let mostrarToast

  const MEDICOS = [
    'Dr. Andrés Tobar',
    'Dra. Mónica Paz',
    'Dr. Hernán Quilindo',
  ]
  const ESPECIALIDADES = ['Fisioterapia', 'Terapia Neural', 'Quiropraxia']
  const ESTADOS = ['Pendiente', 'Confirmada', 'Cancelada', 'Atendida']

  // ── Estado local ──────────────────────────────────────────
  let busqueda = ''
  let filtroEstado = ''
  let mostrarModal = false
  let modoEdicion = false
  let confirmarId = null

  const vacioForm = () => ({
    pacienteId: '',
    medico: '',
    especialidad: '',
    fecha: '',
    hora: '',
    estado: 'Pendiente',
    notas: '',
  })
  let form = vacioForm()
  let editandoId = null

  // ── Computed ──────────────────────────────────────────────
  $: filtradas = $citasConPaciente.filter(c => {
    const nombrePaciente = c.paciente?.nombre?.toLowerCase() || ''
    const matchBusqueda =
      nombrePaciente.includes(busqueda.toLowerCase()) ||
      c.medico.toLowerCase().includes(busqueda.toLowerCase())
    const matchEstado = filtroEstado ? c.estado === filtroEstado : true
    return matchBusqueda && matchEstado
  })

  // ── Helpers ───────────────────────────────────────────────
  function badgeClass(estado) {
    return {
      'Confirmada': 'badge-teal',
      'Pendiente':  'badge-amber',
      'Cancelada':  'badge-red',
      'Atendida':   'badge-blue',
    }[estado] || 'badge-gray'
  }

  function formatFecha(f) {
    if (!f) return '—'
    const [y, m, d] = f.split('-')
    return `${d}/${m}/${y}`
  }

  function abrirNuevo() {
    form = vacioForm()
    editandoId = null
    modoEdicion = false
    mostrarModal = true
  }

  function abrirEditar(c) {
    form = {
      pacienteId:   c.pacienteId,
      medico:       c.medico,
      especialidad: c.especialidad,
      fecha:        c.fecha,
      hora:         c.hora,
      estado:       c.estado,
      notas:        c.notas,
    }
    editandoId = c.id
    modoEdicion = true
    mostrarModal = true
  }

  function cerrarModal() {
    mostrarModal = false
    form = vacioForm()
  }

  function guardar() {
    if (!form.pacienteId || !form.medico || !form.fecha || !form.hora) {
      mostrarToast('Paciente, médico, fecha y hora son obligatorios.', 'error')
      return
    }

    // Validar conflicto de horario
    const hayConflicto = $citas.some(c =>
      c.medico === form.medico &&
      c.fecha  === form.fecha  &&
      c.hora   === form.hora   &&
      c.id !== editandoId
    )
    if (hayConflicto) {
      mostrarToast('Ya existe una cita con ese médico en esa fecha y hora.', 'error')
      return
    }

    if (modoEdicion) {
      citas.update(list =>
        list.map(c => c.id === editandoId
          ? { ...form, pacienteId: Number(form.pacienteId), id: editandoId }
          : c
        )
      )
      mostrarToast('Cita actualizada correctamente.')
    } else {
      let nuevoId
      nextCitaId.update(n => { nuevoId = n; return n + 1 })
      citas.update(list => [
        ...list,
        { ...form, pacienteId: Number(form.pacienteId), id: nuevoId }
      ])
      mostrarToast('Cita agendada correctamente.')
    }
    cerrarModal()
  }

  function pedirEliminar(id) { confirmarId = id }

  function confirmarEliminar() {
    citas.update(list => list.filter(c => c.id !== confirmarId))
    mostrarToast('Cita eliminada.')
    confirmarId = null
  }

  // Stats derivadas
  $: totalCitas      = $citas.length
  $: confirmadas     = $citas.filter(c => c.estado === 'Confirmada').length
  $: pendientes      = $citas.filter(c => c.estado === 'Pendiente').length
</script>

<!-- Encabezado -->
<div class="top">
  <div>
    <h2 class="titulo">Citas médicas</h2>
    <p class="subtitulo">Agendamiento y seguimiento de citas del centro.</p>
  </div>
  <button class="btn btn-primary" on:click={abrirNuevo}>
    + Nueva cita
  </button>
</div>

<!-- Stats -->
<div class="stats">
  <div class="stat">
    <span class="stat-label">Total citas</span>
    <span class="stat-val">{totalCitas}</span>
  </div>
  <div class="stat">
    <span class="stat-label">Confirmadas</span>
    <span class="stat-val teal">{confirmadas}</span>
  </div>
  <div class="stat">
    <span class="stat-label">Pendientes</span>
    <span class="stat-val amber">{pendientes}</span>
  </div>
</div>

<!-- Filtros -->
<div class="filtros">
  <div class="buscador">
    <span class="search-icon">🔍</span>
    <input
      type="text"
      placeholder="Buscar por paciente o médico..."
      bind:value={busqueda}
    />
  </div>
  <select bind:value={filtroEstado}>
    <option value="">Todos los estados</option>
    {#each ESTADOS as e}
      <option value={e}>{e}</option>
    {/each}
  </select>
</div>

<!-- Tabla -->
<div class="card">
  {#if filtradas.length === 0}
    <div class="vacio">
      <div class="vacio-icon">📅</div>
      <p>No se encontraron citas.</p>
    </div>
  {:else}
    <table>
      <thead>
        <tr>
          <th>Paciente</th>
          <th>Médico</th>
          <th>Especialidad</th>
          <th>Fecha</th>
          <th>Hora</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {#each filtradas as c (c.id)}
          <tr>
            <td>
              {#if c.paciente}
                <div class="paciente-cell">
                  <div class="avatar">
                    {c.paciente.nombre.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase()}
                  </div>
                  <span>{c.paciente.nombre}</span>
                </div>
              {:else}
                <span class="muted">—</span>
              {/if}
            </td>
            <td class="medico">{c.medico}</td>
            <td class="muted">{c.especialidad}</td>
            <td class="mono">{formatFecha(c.fecha)}</td>
            <td class="mono">{c.hora}</td>
            <td>
              <span class="badge {badgeClass(c.estado)}">{c.estado}</span>
            </td>
            <td>
              <div class="acciones">
                <button class="btn btn-sm" on:click={() => abrirEditar(c)}>Editar</button>
                <button class="btn btn-sm btn-danger" on:click={() => pedirEliminar(c.id)}>Eliminar</button>
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
</div>

<!-- Modal crear/editar -->
{#if mostrarModal}
  <div class="overlay" on:click|self={cerrarModal}>
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-titulo">{modoEdicion ? 'Editar cita' : 'Nueva cita'}</h3>
        <button class="close-btn" on:click={cerrarModal}>✕</button>
      </div>
      <div class="modal-body">
        <div class="form-grid">

          <div class="form-group full">
            <label for="paciente">Paciente *</label>
            <select id="paciente" bind:value={form.pacienteId}>
              <option value="">Seleccionar paciente...</option>
              {#each $pacientes as p}
                <option value={p.id}>{p.nombre} — {p.cedula}</option>
              {/each}
            </select>
          </div>

          <div class="form-group">
            <label for="medico">Médico / Terapista *</label>
            <select id="medico" bind:value={form.medico}>
              <option value="">Seleccionar...</option>
              {#each MEDICOS as m}
                <option value={m}>{m}</option>
              {/each}
            </select>
          </div>

          <div class="form-group">
            <label for="especialidad">Especialidad</label>
            <select id="especialidad" bind:value={form.especialidad}>
              <option value="">Seleccionar...</option>
              {#each ESPECIALIDADES as e}
                <option value={e}>{e}</option>
              {/each}
            </select>
          </div>

          <div class="form-group">
            <label for="fecha">Fecha *</label>
            <input id="fecha" type="date" bind:value={form.fecha} />
          </div>

          <div class="form-group">
            <label for="hora">Hora *</label>
            <input id="hora" type="time" bind:value={form.hora} />
          </div>

          <div class="form-group full">
            <label for="estado">Estado</label>
            <select id="estado" bind:value={form.estado}>
              {#each ESTADOS as e}
                <option value={e}>{e}</option>
              {/each}
            </select>
          </div>

          <div class="form-group full">
            <label for="notas">Notas (opcional)</label>
            <textarea id="notas" bind:value={form.notas} placeholder="Observaciones sobre la cita..."></textarea>
          </div>

        </div>
        <div class="form-actions">
          <button class="btn" on:click={cerrarModal}>Cancelar</button>
          <button class="btn btn-primary" on:click={guardar}>
            {modoEdicion ? 'Guardar cambios' : 'Agendar cita'}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- Confirmar eliminación -->
{#if confirmarId !== null}
  <Confirmar
    mensaje="¿Eliminar esta cita? Esta acción no se puede deshacer."
    onConfirmar={confirmarEliminar}
    onCancelar={() => confirmarId = null}
  />
{/if}

<style>
  .top {
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 12px; margin-bottom: 24px;
  }
  .titulo {
    font-family: 'DM Serif Display', serif;
    font-size: 26px; font-weight: 400;
    color: #2C2C2A; letter-spacing: -0.3px;
  }
  .subtitulo { font-size: 13px; color: #888780; margin-top: 3px; }

  .stats { display: flex; gap: 14px; margin-bottom: 18px; }
  .stat {
    background: #fff; border: 0.5px solid rgba(0,0,0,0.1);
    border-radius: 10px; padding: 14px 20px;
    display: flex; flex-direction: column; gap: 3px;
  }
  .stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; color: #888780; }
  .stat-val { font-size: 26px; font-weight: 500; color: #2C2C2A; }
  .stat-val.teal  { color: #0F6E56; }
  .stat-val.amber { color: #854F0B; }

  .filtros {
    display: flex; gap: 10px; margin-bottom: 16px; align-items: center; flex-wrap: wrap;
  }
  .buscador { position: relative; }
  .search-icon {
    position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
    font-size: 13px; pointer-events: none;
  }
  .buscador input {
    width: 280px; padding: 9px 12px 9px 34px;
    border: 0.5px solid rgba(0,0,0,0.18); border-radius: 8px;
    font-size: 14px; background: #f8f7f4; color: #2C2C2A;
    outline: none; font-family: inherit;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .buscador input:focus {
    border-color: #1D9E75; box-shadow: 0 0 0 3px rgba(29,158,117,0.12);
    background: #fff;
  }
  .filtros select {
    padding: 9px 12px; border: 0.5px solid rgba(0,0,0,0.18); border-radius: 8px;
    font-size: 14px; font-family: inherit; background: #f8f7f4; color: #2C2C2A;
    outline: none; cursor: pointer;
    transition: border-color 0.15s;
  }
  .filtros select:focus { border-color: #1D9E75; background: #fff; }

  .card {
    background: #fff; border: 0.5px solid rgba(0,0,0,0.1);
    border-radius: 14px; overflow: hidden;
  }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  thead th {
    text-align: left; font-size: 11px; text-transform: uppercase;
    letter-spacing: 0.5px; color: #888780; font-weight: 500;
    padding: 12px 16px 10px; border-bottom: 0.5px solid rgba(0,0,0,0.1);
  }
  tbody tr { transition: background 0.1s; }
  tbody tr:hover { background: #F1EFE8; }
  tbody td {
    padding: 11px 16px; border-bottom: 0.5px solid rgba(0,0,0,0.07);
    vertical-align: middle;
  }
  tbody tr:last-child td { border-bottom: none; }
  .muted  { color: #888780; }
  .medico { font-weight: 500; }
  .mono   { font-size: 13px; font-family: monospace; color: #5F5E5A; }

  .paciente-cell { display: flex; align-items: center; gap: 10px; }
  .avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: #E1F5EE; color: #085041;
    font-size: 11px; font-weight: 500;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .acciones { display: flex; gap: 6px; }

  .badge {
    display: inline-block; padding: 3px 9px;
    border-radius: 20px; font-size: 11px; font-weight: 500;
  }
  .badge-teal  { background: #E1F5EE; color: #085041; }
  .badge-amber { background: #FAEEDA; color: #854F0B; }
  .badge-red   { background: #FCEBEB; color: #A32D2D; }
  .badge-blue  { background: #E6F1FB; color: #185FA5; }
  .badge-gray  { background: #F1EFE8; color: #444441; }

  .btn {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 8px 16px; border-radius: 8px;
    font-size: 13px; font-weight: 500; cursor: pointer;
    border: 0.5px solid rgba(0,0,0,0.18);
    background: #fff; color: #2C2C2A;
    transition: background 0.12s, transform 0.1s;
    font-family: inherit;
  }
  .btn:hover { background: #F1EFE8; }
  .btn:active { transform: scale(0.97); }
  .btn-primary { background: #0F6E56; color: #fff; border-color: #085041; }
  .btn-primary:hover { background: #085041; }
  .btn-sm { padding: 5px 10px; font-size: 12px; }
  .btn-danger { background: #FCEBEB; color: #A32D2D; border-color: rgba(162,45,45,0.25); }
  .btn-danger:hover { background: #f5d0d0; }

  .vacio { text-align: center; padding: 48px 20px; color: #888780; font-size: 14px; }
  .vacio-icon { font-size: 30px; margin-bottom: 10px; }

  .overlay {
    position: fixed; inset: 0;
    background: rgba(30,40,35,0.38);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; padding: 20px;
  }
  .modal {
    background: #fff; border-radius: 14px;
    border: 0.5px solid rgba(0,0,0,0.1);
    width: 100%; max-width: 540px;
    max-height: 90vh; overflow-y: auto;
    animation: modalIn 0.18s ease;
  }
  @keyframes modalIn {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  .modal-header {
    padding: 20px 24px 14px; border-bottom: 0.5px solid rgba(0,0,0,0.1);
    display: flex; align-items: center; justify-content: space-between;
  }
  .modal-titulo { font-size: 17px; font-weight: 500; }
  .modal-body { padding: 22px 24px; }
  .close-btn {
    background: none; border: none; cursor: pointer;
    color: #888780; font-size: 16px; padding: 4px 6px;
    border-radius: 6px; line-height: 1;
  }
  .close-btn:hover { background: #F1EFE8; color: #2C2C2A; }

  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .form-group { display: flex; flex-direction: column; gap: 5px; }
  .form-group.full { grid-column: 1 / -1; }
  label {
    font-size: 11px; font-weight: 500; color: #888780;
    text-transform: uppercase; letter-spacing: 0.4px;
  }
  .form-group input,
  .form-group select,
  .form-group textarea {
    padding: 9px 12px;
    border: 0.5px solid rgba(0,0,0,0.18);
    border-radius: 8px; font-size: 14px; font-family: inherit;
    background: #f8f7f4; color: #2C2C2A; outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .form-group textarea { resize: vertical; min-height: 72px; }
  .form-group input:focus,
  .form-group select:focus,
  .form-group textarea:focus {
    border-color: #1D9E75;
    box-shadow: 0 0 0 3px rgba(29,158,117,0.12);
    background: #fff;
  }
  .form-actions {
    display: flex; gap: 8px; margin-top: 20px; justify-content: flex-end;
  }
</style>
