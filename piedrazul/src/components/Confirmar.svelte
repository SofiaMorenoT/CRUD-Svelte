<script>
  export let mensaje = '¿Estás seguro?'
  export let onConfirmar
  export let onCancelar
</script>

<div class="overlay" on:click|self={onCancelar}>
  <div class="dialog">
    <div class="icon">⚠</div>
    <p class="msg">{mensaje}</p>
    <div class="acciones">
      <button class="btn" on:click={onCancelar}>Cancelar</button>
      <button class="btn btn-danger" on:click={onConfirmar}>Eliminar</button>
    </div>
  </div>
</div>

<style>
  .overlay {
    position: fixed; inset: 0;
    background: rgba(30,40,35,0.4);
    display: flex; align-items: center; justify-content: center;
    z-index: 200;
  }
  .dialog {
    background: #fff;
    border-radius: 14px;
    border: 0.5px solid rgba(0,0,0,0.1);
    padding: 32px 28px 24px;
    text-align: center;
    width: 320px;
    animation: popIn 0.16s ease;
  }
  .icon { font-size: 32px; margin-bottom: 12px; }
  .msg  { font-size: 15px; color: #444441; margin-bottom: 22px; line-height: 1.5; }
  .acciones { display: flex; gap: 10px; justify-content: center; }
  .btn {
    padding: 8px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    border: 0.5px solid rgba(0,0,0,0.18);
    background: #fff;
    color: #2C2C2A;
    font-family: inherit;
    transition: background 0.12s;
  }
  .btn:hover { background: #F1EFE8; }
  .btn-danger {
    background: #FCEBEB;
    color: #A32D2D;
    border-color: rgba(162,45,45,0.25);
  }
  .btn-danger:hover { background: #f5d0d0; }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0.94); }
    to   { opacity: 1; transform: scale(1); }
  }
</style>
