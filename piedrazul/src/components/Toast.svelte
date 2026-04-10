<script>
  export let mensaje = ''
  export let tipo = 'ok' // 'ok' | 'error'
</script>

<div class="toast" class:error={tipo === 'error'}>
  <span class="icon">{tipo === 'ok' ? '✓' : '✕'}</span>
  {mensaje}
</div>

<style>
  .toast {
    position: fixed;
    bottom: 28px;
    right: 28px;
    background: #085041;
    color: #fff;
    padding: 12px 20px;
    border-radius: 10px;
    font-size: 14px;
    z-index: 300;
    display: flex;
    align-items: center;
    gap: 8px;
    animation: slideUp 0.2s ease;
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  }
  .toast.error { background: #A32D2D; }
  .icon {
    font-style: normal;
    font-weight: 600;
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
</style>
