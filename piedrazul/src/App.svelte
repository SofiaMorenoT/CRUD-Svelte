<script>
  import Pacientes from './components/Pacientes.svelte'
  import Citas from './components/Citas.svelte'
  import Toast from './components/Toast.svelte'

  let vista = 'pacientes'   // 'pacientes' | 'citas'

  // ── Toast global ──────────────────────────────────────────
  let toastMensaje = ''
  let toastTipo    = 'ok'
  let toastTimer   = null

  function mostrarToast(mensaje, tipo = 'ok') {
    toastMensaje = mensaje
    toastTipo    = tipo
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastMensaje = '' }, 3000)
  }
</script>

<div class="shell">

  <!-- Sidebar -->
  <nav class="sidebar">
    <div class="brand">
      <span class="brand-name">Piedrazul</span>
      <span class="brand-sub">Red de Servicios Médicos</span>
    </div>

    <div class="nav">
      <button
        class="nav-item"
        class:active={vista === 'pacientes'}
        on:click={() => vista = 'pacientes'}
      >
        <span class="nav-icon">👤</span>
        Pacientes
      </button>
      <button
        class="nav-item"
        class:active={vista === 'citas'}
        on:click={() => vista = 'citas'}
      >
        <span class="nav-icon">📅</span>
        Citas médicas
      </button>
    </div>

    <div class="sidebar-footer">
      <span class="version">Ingeniería de Software III</span>
      <span class="version">Universidad del Cauca · 2026</span>
    </div>
  </nav>

  <!-- Contenido principal -->
  <main class="main">
    {#if vista === 'pacientes'}
      <Pacientes {mostrarToast} />
    {:else if vista === 'citas'}
      <Citas {mostrarToast} />
    {/if}
  </main>

</div>

<!-- Toast global -->
{#if toastMensaje}
  <Toast mensaje={toastMensaje} tipo={toastTipo} />
{/if}

<style>
  :global(*, *::before, *::after) { box-sizing: border-box; margin: 0; padding: 0; }
  :global(body) {
    font-family: 'DM Sans', sans-serif;
    background: #f8f7f4;
    color: #2C2C2A;
    min-height: 100vh;
    font-size: 15px;
    line-height: 1.6;
  }

  .shell {
    display: flex;
    min-height: 100vh;
  }

  /* ── Sidebar ── */
  .sidebar {
    width: 220px;
    min-height: 100vh;
    background: #085041;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    position: sticky;
    top: 0;
    height: 100vh;
  }
  .brand {
    padding: 28px 22px 20px;
    border-bottom: 0.5px solid rgba(255,255,255,0.12);
    display: flex; flex-direction: column; gap: 3px;
  }
  .brand-name {
    font-family: 'DM Serif Display', serif;
    font-size: 22px; color: #fff; letter-spacing: -0.3px;
  }
  .brand-sub {
    font-size: 10px; color: #9FE1CB;
    letter-spacing: 0.4px; text-transform: uppercase; line-height: 1.4;
  }

  .nav { padding: 16px 12px; flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: 8px;
    color: #9FE1CB; font-size: 14px; font-weight: 400;
    cursor: pointer; transition: background 0.15s, color 0.15s;
    border: none; background: none; width: 100%; text-align: left;
    font-family: 'DM Sans', sans-serif;
  }
  .nav-item:hover  { background: rgba(255,255,255,0.08); color: #fff; }
  .nav-item.active { background: rgba(255,255,255,0.14); color: #fff; font-weight: 500; }
  .nav-icon { font-size: 15px; width: 20px; text-align: center; }

  .sidebar-footer {
    padding: 16px 22px;
    border-top: 0.5px solid rgba(255,255,255,0.10);
    display: flex; flex-direction: column; gap: 2px;
  }
  .version { font-size: 10px; color: rgba(159,225,203,0.55); line-height: 1.5; }

  /* ── Main ── */
  .main {
    flex: 1;
    padding: 36px 40px;
    max-width: 1100px;
    overflow-x: auto;
  }
</style>
