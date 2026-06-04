export const dashboardView = {
  title: 'Dashboard',
  render() {
    return `
      <div class="row g-3">
        <div class="col-12 col-md-6 col-xl-3"><div class="card kpi"><div class="card-body"><div class="d-flex align-items-center justify-content-between"><div><div class="text-muted">Pedidos hoy</div><div id="kpiPedidosHoy" class="kpi__value">0</div></div><div class="kpi__icon"><i class="bi bi-receipt"></i></div></div></div></div></div>
        <div class="col-12 col-md-6 col-xl-3"><div class="card kpi"><div class="card-body"><div class="d-flex align-items-center justify-content-between"><div><div class="text-muted">Pendientes</div><div id="kpiPendientes" class="kpi__value">0</div></div><div class="kpi__icon"><i class="bi bi-hourglass-split"></i></div></div></div></div></div>
        <div class="col-12 col-md-6 col-xl-3"><div class="card kpi"><div class="card-body"><div class="d-flex align-items-center justify-content-between"><div><div class="text-muted">Productos activos</div><div id="kpiProductos" class="kpi__value">0</div></div><div class="kpi__icon"><i class="bi bi-box-seam"></i></div></div></div></div></div>
        <div class="col-12 col-md-6 col-xl-3"><div class="card kpi"><div class="card-body"><div class="d-flex align-items-center justify-content-between"><div><div class="text-muted">Clientes</div><div id="kpiClientes" class="kpi__value">0</div></div><div class="kpi__icon"><i class="bi bi-people"></i></div></div></div></div></div>
      </div>

      <div class="row g-3 mt-1">
        <div class="col-12 col-xl-8">
          <div class="card">
            <div class="card-header d-flex align-items-center justify-content-between">
              <strong>Pedidos recientes</strong>
              <a class="btn btn-sm btn-outline-primary" href="#/pedidos">Ver todo</a>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-sm align-middle">
                  <thead><tr><th>ID</th><th>Cliente</th><th>Fecha</th><th>Status</th><th class="text-end">Total</th><th class="text-end">Señado</th><th class="text-end">Faltante</th></tr></thead>
                  <tbody id="dashPedidosRecientes"></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-xl-4">
          <div class="card">
            <div class="card-header"><strong>Acciones rápidas</strong></div>
            <div class="card-body d-grid gap-2">
              <button class="btn btn-success" id="btnQuickAddProducto" type="button"><i class="bi bi-plus-circle me-1"></i>Agregar producto</button>
              <button class="btn btn-outline-secondary" id="btnQuickAddCliente" type="button"><i class="bi bi-person-plus me-1"></i>Agregar cliente</button>
              <button class="btn btn-outline-warning" id="btnQuickPedidoPendiente" type="button"><i class="bi bi-lightning-charge me-1"></i>Crear pedido demo (pendiente)</button>
            </div>
          </div>
        </div>
      </div>`;
  },
  init(ctx) {
    const { $, state, todayISO, moneyGs, pedidoTotal, pedidoSena, pedidoFaltante, statusBadge, escapeHtml, persistAll, uid, goTo, updateBadges } = ctx;

    const hoy = todayISO();
    const pedidosHoy = state.pedidos.filter(p => p.fecha === hoy);
    const pendientes = state.pedidos.filter(p => p.status === 'pendiente');

    $('#kpiPedidosHoy').textContent = pedidosHoy.length;
    $('#kpiPendientes').textContent = pendientes.length;
    $('#kpiProductos').textContent = state.productos.filter(p => p.visible).length;
    $('#kpiClientes').textContent = state.clientes.length;

    const recent = [...state.pedidos].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).slice(0, 6);
    $('#dashPedidosRecientes').innerHTML = recent.map(p => `
      <tr>
        <td class="fw-semibold">${p.id}</td>
        <td>${escapeHtml(p.clienteNombre || '—')}</td>
        <td class="text-muted">${p.fecha || '—'}</td>
        <td>${statusBadge(p.status)}</td>
        <td class="text-end fw-semibold">${moneyGs(pedidoTotal(p))}</td>
        <td class="text-end">${moneyGs(pedidoSena(p))}</td>
        <td class="text-end fw-semibold">${moneyGs(pedidoFaltante(p))}</td>
      </tr>`).join('') || `<tr><td colspan="7" class="text-muted">Sin datos</td></tr>`;

    function addPedidoDemo() {
      const c = state.clientes[Math.floor(Math.random() * state.clientes.length)] || { id: '', nombre: 'Cliente' };
      const p1 = state.productos[Math.floor(Math.random() * state.productos.length)] || { id: '', nombre: 'Producto', precio: 0 };
      state.pedidos.unshift({
        id: uid('PED'), clienteId: c.id, clienteNombre: c.nombre, fecha: todayISO(), status: 'pendiente', sena: 0,
        items: [{ productoId: p1.id, nombre: p1.nombre, qty: 1, precio: p1.precio }], nota: '', canal: 'web'
      });
      persistAll();
      updateBadges();
      goTo('pedidos');
    }

    $('#btnQuickPedidoPendiente')?.addEventListener('click', addPedidoDemo);
    $('#btnQuickAddProducto')?.addEventListener('click', () => { goTo('productos'); setTimeout(() => document.dispatchEvent(new CustomEvent('kuami:open-producto')), 0); });
    $('#btnQuickAddCliente')?.addEventListener('click', () => { goTo('clientes'); setTimeout(() => document.dispatchEvent(new CustomEvent('kuami:open-cliente')), 0); });

    updateBadges();
  }
};
