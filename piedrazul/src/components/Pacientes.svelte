<script>
  import { pacientes, nextPacienteId } from '../stores/store.js'
  import Confirmar from './Confirmar.svelte'

  export let mostrarToast

  // ── Estado local ──────────────────────────────────────────
  let busqueda = ''
  let mostrarModal = false
  let modoEdicion = false
  let confirmarId = null

  const vacioForm = () => ({
    nombre: '', cedula: '', telefono: '', correo: '', fechaNacimiento: ''
  })
  let form = vacioForm()
  let editandoId = null

  // ── Computed: pacientes filtrados ─────────────────────────
  $: filtrados = $pacientes.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.cedula.includes(busqueda)
  )

  // ── Helpers ───────────────────────────────────────────────
  function initiales(nombre) {
    return nombre.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  }

  function abrirNuevo() {
    form = vacioForm()
    editandoId = null
    modoEdicion = false
    mostrarModal = true
  }

  function abrirEditar(p) {
    form = { ...p }
    editandoId = p.id
    modoEdicion = true
    mostrarModal = true
  }

  function cerrarModal() {
    mostrarModal = false
    form = vacioForm()
  }

  function guardar() {
    if (!form.nombre.trim() || !form.cedula.trim() || !form.telefono.trim()) {
      mostrarToast('Nombre, cédula y teléfono son obligatorios.', 'error')
      return
    }

    if (modoEdicion) {
      pacientes.update(list =>
        list.map(p => p.id === editandoId ? { ...form, id: editandoId } : p)
      )
      mostrarToast('Paciente actualizado correctamente.')
    } else {
      let nuevoId
      nextPacienteId.update(n => { nuevoId = n; return n + 1 })
      pacientes.update(list => [...list, { ...form, id: nuevoId }])
      mostrarToast('Paciente registrado correctamente.')
    }
    cerrarModal()
  }

  function pedirEliminar(id) {
    confirmarId = id
  }

  function confirmarEliminar() {
    pacientes.update(list => list.filter(p => p.id !== confirmarId))
    mostrarToast('Paciente eliminado.')
    confirmarId = null
  }
</script>

<!-- Encabezado -->
<div class="top">
  <div>
    <h2 class="titulo">Pacientes</h2>
    <p class="subtitulo">Registro y gestión de pacientes del centro médico.</p>
  </div>
  <button class="btn btn-primary" on:click={abrirNuevo}>
    + Nuevo paciente
  </button>
</div>

<!-- Stats rápidas -->
<div class="stats">
  <div class="stat">
    <span class="stat-label">Total registrados</span>
    <span class="stat-val teal">{$pacientes.length}</span>
  </div>
  <div class="stat">
    <span class="stat-label">Resultado búsqueda</span>
    <span class="stat-val">{filtrados.length}</span>
  </div>
</div>

<!-- Buscador -->
<div class="buscador">
  <span class="search-icon">🔍</span>
  <input
    type="text"
    placeholder="Buscar por nombre o cédula..."
    bind:value={busqueda}
  />
</div>

<!-- Tabla -->
<div class="card">
  {#if filtrados.length === 0}
    <div class="vacio">
      <div class="vacio-icon">👤</div>
      <p>No se encontraron pacientes.</p>
    </div>
  {:else}
    <table>
      <thead>
        <tr>
          <th>Paciente</th>
          <th>Cédula</th>
          <th>Teléfono</th>
          <th>Correo</th>
          <th>Nacimiento</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {#each filtrados as p (p.id)}
          <tr>
            <td>
              <div class="paciente-cell">
                <div class="avatar">{initiales(p.nombre)}</div>
                <span>{p.nombre}</span>
              </div>
            </td>
            <td class="mono">{p.cedula}</td>
            <td>{p.telefono}</td>
            <td class="muted">{p.correo || '—'}</td>
            <td class="muted">{p.fechaNacimiento || '—'}</td>
            <td>
              <div class="acciones">
                <button class="btn btn-sm" on:click={() => abrirEditar(p)}>Editar</button>
                <button class="btn btn-sm btn-danger" on:click={() => pedirEliminar(p.id)}>Eliminar</button>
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
        <h3 class="modal-titulo">{modoEdicion ? 'Editar paciente' : 'Nuevo paciente'}</h3>
        <button class="close-btn" on:click={cerrarModal}>✕</button>
      </div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="form-group full">
            <label for="nombre">Nombre completo *</label>
            <input id="nombre" type="text" bind:value={form.nombre} placeholder="Ej: Laura Ríos" />
          </div>
          <div class="form-group">
            <label for="cedula">Cédula *</label>
            <input id="cedula" type="text" bind:value={form.cedula} placeholder="1061234567" />
          </div>
          <div class="form-group">
            <label for="telefono">Teléfono *</label>
            <input id="telefono" type="text" bind:value={form.telefono} placeholder="3105551234" />
          </div>
          <div class="form-group">
            <label for="correo">Correo electrónico</label>
            <input id="correo" type="email" bind:value={form.correo} placeholder="correo@ejemplo.com" />
          </div>
          <div class="form-group">
            <label for="fecha">Fecha de nacimiento</label>
            <input id="fecha" type="date" bind:value={form.fechaNacimiento} />
          </div>
        </div>
        <div class="form-actions">
          <button class="btn" on:click={cerrarModal}>Cancelar</button>
          <button class="btn btn-primary" on:click={guardar}>
            {modoEdicion ? 'Guardar cambios' : 'Registrar paciente'}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- Confirmar eliminación -->
{#if confirmarId !== null}
  <Confirmar
    mensaje="¿Eliminar este paciente? Esta acción no se puede deshacer."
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

  .stats {
    display: flex; gap: 14px; margin-bottom: 18px;
  }
  .stat {
    background: #fff;
    border: 0.5px solid rgba(0,0,0,0.1);
    border-radius: 10px;
    padding: 14px 20px;
    display: flex; flex-direction: column; gap: 3px;
  }
  .stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; color: #888780; }
  .stat-val { font-size: 26px; font-weight: 500; color: #2C2C2A; }
  .stat-val.teal { color: #0F6E56; }

  .buscador {
    position: relative; margin-bottom: 16px; max-width: 320px;
  }
  .search-icon {
    position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
    font-size: 13px; pointer-events: none;
  }
  .buscador input {
    width: 100%; padding-left: 32px;
    padding: 9px 12px 9px 34px;
    border: 0.5px solid rgba(0,0,0,0.18);
    border-radius: 8px;
    font-size: 14px;
    background: #f8f7f4;
    color: #2C2C2A;
    outline: none;
    font-family: inherit;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .buscador input:focus {
    border-color: #1D9E75;
    box-shadow: 0 0 0 3px rgba(29,158,117,0.12);
    background: #fff;
  }

  .card {
    background: #fff;
    border: 0.5px solid rgba(0,0,0,0.1);
    border-radius: 14px;
    overflow: hidden;
  }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  thead th {
    text-align: left; font-size: 11px; text-transform: uppercase;
    letter-spacing: 0.5px; color: #888780; font-weight: 500;
    padding: 12px 16px 10px;
    border-bottom: 0.5px solid rgba(0,0,0,0.1);
  }
  tbody tr { transition: background 0.1s; }
  tbody tr:hover { background: #F1EFE8; }
  tbody td {
    padding: 11px 16px;
    border-bottom: 0.5px solid rgba(0,0,0,0.07);
    vertical-align: middle;
  }
  tbody tr:last-child td { border-bottom: none; }
  .muted { color: #888780; }
  .mono { font-size: 13px; font-family: monospace; color: #5F5E5A; }

  .paciente-cell { display: flex; align-items: center; gap: 10px; }
  .avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: #E1F5EE; color: #085041;
    font-size: 11px; font-weight: 500;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .acciones { display: flex; gap: 6px; }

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
  .btn-primary {
    background: #0F6E56; color: #fff; border-color: #085041;
  }
  .btn-primary:hover { background: #085041; }
  .btn-sm { padding: 5px 10px; font-size: 12px; }
  .btn-danger {
    background: #FCEBEB; color: #A32D2D; border-color: rgba(162,45,45,0.25);
  }
  .btn-danger:hover { background: #f5d0d0; }

  .vacio { text-align: center; padding: 48px 20px; color: #888780; font-size: 14px; }
  .vacio-icon { font-size: 30px; margin-bottom: 10px; }

  /* Modal */
  .overlay {
    position: fixed; inset: 0;
    background: rgba(30,40,35,0.38);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; padding: 20px;
  }
  .modal {
    background: #fff; border-radius: 14px;
    border: 0.5px solid rgba(0,0,0,0.1);
    width: 100%; max-width: 520px;
    max-height: 90vh; overflow-y: auto;
    animation: modalIn 0.18s ease;
  }
  @keyframes modalIn {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  .modal-header {
    padding: 20px 24px 14px;
    border-bottom: 0.5px solid rgba(0,0,0,0.1);
    display: flex; align-items: center; justify-content: space-between;
  }
  .modal-titulo { font-size: 17px; font-weight: 500; color: #2C2C2A; }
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
  .form-group input, .form-group select {
    padding: 9px 12px;
    border: 0.5px solid rgba(0,0,0,0.18);
    border-radius: 8px;
    font-size: 14px; font-family: inherit;
    background: #f8f7f4; color: #2C2C2A;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .form-group input:focus {
    border-color: #1D9E75;
    box-shadow: 0 0 0 3px rgba(29,158,117,0.12);
    background: #fff;
  }
  .form-actions {
    display: flex; gap: 8px; margin-top: 20px; justify-content: flex-end;
  }
</style>
