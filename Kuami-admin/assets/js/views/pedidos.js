export const pedidosView = {
  title: 'Pedidos',
  render() {
    return `
      <div class="card">
        <div class="card-header d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <strong>Pedidos</strong>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-sm btn-outline-secondary" id="btnExportPedidos" type="button"><i class="bi bi-download me-1"></i>Exportar CSV</button>
            <button class="btn btn-sm btn-primary" id="btnAddPedidoDemo" type="button"><i class="bi bi-plus-circle me-1"></i>Nuevo (demo)</button>
          </div>
        </div>
        <div class="card-body">
          <div class="row g-2 mb-3">
            <div class="col-12 col-md-4"><label class="form-label">Buscar</label><input id="fPedidoSearch" type="search" class="form-control" placeholder="ID, cliente, items..."></div>
            <div class="col-6 col-md-3"><label class="form-label">Status</label><select id="fPedidoStatus" class="form-select"><option value="">Todos</option><option value="pendiente">Pendiente</option><option value="en_proceso">En proceso</option><option value="listo">Listo</option><option value="entregado">Entregado</option><option value="cancelado">Cancelado</option></select></div>
            <div class="col-6 col-md-2"><label class="form-label">Desde</label><input id="fPedidoFrom" type="date" class="form-control"></div>
            <div class="col-6 col-md-2"><label class="form-label">Hasta</label><input id="fPedidoTo" type="date" class="form-control"></div>
            <div class="col-6 col-md-1 d-flex align-items-end"><button id="btnClearPedidos" class="btn btn-outline-secondary w-100" type="button" title="Limpiar"><i class="bi bi-eraser"></i></button></div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light"><tr><th style="width:56px;"></th><th>ID</th><th>Cliente</th><th>Fecha</th><th>Status</th><th class="text-end">Total</th><th class="text-end">Señado</th><th class="text-end">Faltante</th><th class="text-end">Acciones</th></tr></thead>
              <tbody id="pedidosBody"></tbody>
            </table>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-2"><div class="text-muted small" id="pedidosCount">0 pedidos</div><div class="small text-muted">Tip: click en la flecha para expandir la fila</div></div>
        </div>
      </div>

      <div class="modal fade" id="modalPedidoStatus" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
          <form class="modal-content" id="formPedidoStatus">
            <div class="modal-header"><h5 class="modal-title">Cambiar status</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body">
              <input type="hidden" id="mPedidoId">
              <div class="mb-2"><label class="form-label">Pedido</label><input type="text" class="form-control" id="mPedidoLabel" disabled></div>
              <div><label class="form-label">Nuevo status</label><select id="mPedidoStatus" class="form-select" required><option value="pendiente">Pendiente</option><option value="en_proceso">En proceso</option><option value="listo">Listo</option><option value="entregado">Entregado</option><option value="cancelado">Cancelado</option></select></div>
            </div>
            <div class="modal-footer"><button class="btn btn-outline-secondary" type="button" data-bs-dismiss="modal">Cancelar</button><button class="btn btn-primary" type="submit">Guardar</button></div>
          </form>
        </div>
      </div>`;
  },
  init(ctx) {
    const { $, state, uid, todayISO, moneyGs, pedidoTotal, pedidoSena, pedidoFaltante, statusBadge, escapeHtml, clampMin0, persistAll, updateBadges, downloadText, toCSV } = ctx;
    const senaTimers = new Map();

    function getFilters() {
      return {
        q: ($('#fPedidoSearch')?.value || '').trim().toLowerCase(),
        status: $('#fPedidoStatus')?.value || '',
        from: $('#fPedidoFrom')?.value || '',
        to: $('#fPedidoTo')?.value || ''
      };
    }

    function filterPedidos(list) {
      const f = getFilters();
      return list.filter(p => {
        if (f.status && p.status !== f.status) return false;
        if (f.from && (p.fecha || '') < f.from) return false;
        if (f.to && (p.fecha || '') > f.to) return false;
        if (f.q) {
          const blob = [p.id, p.clienteNombre, p.fecha, p.status, ...(p.items || []).map(i => `${i.nombre} ${i.qty}`)].join(' ').toLowerCase();
          if (!blob.includes(f.q)) return false;
        }
        return true;
      });
    }

    function renderTable() {
      const list = filterPedidos([...state.pedidos].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')));
      $('#pedidosCount').textContent = `${list.length} pedidos`;
      $('#pedidosBody').innerHTML = list.map(p => {
        const detailId = `detail_${p.id.replace(/[^a-z0-9]/gi, '_')}`;
        return `
          <tr>
            <td><button class="btn btn-sm btn-outline-secondary" data-expand="${detailId}" title="Expandir"><i class="bi bi-chevron-down"></i></button></td>
            <td class="fw-semibold">${p.id}</td>
            <td>${escapeHtml(p.clienteNombre || '—')}</td>
            <td class="text-muted">${p.fecha || '—'}</td>
            <td>${statusBadge(p.status)}</td>
            <td class="text-end fw-semibold">${moneyGs(pedidoTotal(p))}</td>
            <td class="text-end"><div class="input-group input-group-sm sena-group" style="max-width:180px; margin-left:auto;"><span class="input-group-text">G</span><input class="form-control text-end js-sena" type="text" inputmode="numeric" pattern="[0-9]*" value="${pedidoSena(p)}" data-id="${p.id}" aria-label="Seña" /></div></td>
            <td class="text-end fw-semibold"><span class="js-faltante" data-id="${p.id}">${moneyGs(pedidoFaltante(p))}</span></td>
            <td class="text-end"><button class="btn btn-sm btn-outline-primary" data-action="pedido-status" data-id="${p.id}"><i class="bi bi-pencil-square me-1"></i>Status</button> <button class="btn btn-sm btn-outline-danger" data-action="pedido-del" data-id="${p.id}"><i class="bi bi-trash"></i></button></td>
          </tr>
          <tr class="d-none" id="${detailId}"><td colspan="9"><div class="expand-area"><div class="row g-2"><div class="col-12 col-md-6"><div class="fw-semibold mb-1">Items</div><ul class="mb-0">${(p.items || []).map(it => `<li>${escapeHtml(it.nombre)} — <strong>${it.qty}</strong> × ${moneyGs(it.precio)}</li>`).join('') || '<li class="text-muted">Sin items</li>'}</ul></div><div class="col-12 col-md-6"><div class="fw-semibold mb-1">Detalles</div><div class="text-muted">Canal: <span class="text-light">${escapeHtml(p.canal || '—')}</span></div><div class="text-muted">Nota: <span class="text-light">${escapeHtml(p.nota || '—')}</span></div><div class="row g-2 mt-2"><div class="col-12 col-sm-4"><div class="small text-muted">Total</div><div class="fw-semibold text-light">${moneyGs(pedidoTotal(p))}</div></div><div class="col-12 col-sm-4"><div class="small text-muted">Señado</div><div class="input-group input-group-sm sena-group"><span class="input-group-text">G</span><input class="form-control text-end js-sena" type="text" inputmode="numeric" pattern="[0-9]*" value="${pedidoSena(p)}" data-id="${p.id}" aria-label="Seña detalle" /></div></div><div class="col-12 col-sm-4"><div class="small text-muted">Faltante</div><div class="fw-semibold text-light"><span class="js-faltante" data-id="${p.id}">${moneyGs(pedidoFaltante(p))}</span></div></div></div><div class="small text-muted mt-1">Faltante = Total - Seña (no baja de 0).</div></div></div></div></td></tr>`;
      }).join('') || `<tr><td colspan="9" class="text-muted">No hay pedidos con esos filtros.</td></tr>`;
    }

    function openPedidoStatus(pedidoId) {
      const p = state.pedidos.find(x => x.id === pedidoId);
      if (!p) return;
      $('#mPedidoId').value = p.id;
      $('#mPedidoLabel').value = `${p.id} — ${p.clienteNombre || ''}`.trim();
      $('#mPedidoStatus').value = p.status || 'pendiente';
      bootstrap.Modal.getOrCreateInstance($('#modalPedidoStatus')).show();
    }

    function deletePedido(pedidoId) {
      if (!confirm('¿Eliminar este pedido?')) return;
      state.pedidos = state.pedidos.filter(p => p.id !== pedidoId);
      persistAll();
      renderTable();
      updateBadges();
    }

    function addPedidoDemo() {
      const c = state.clientes[Math.floor(Math.random() * state.clientes.length)] || { id: '', nombre: 'Cliente' };
      const p1 = state.productos[Math.floor(Math.random() * state.productos.length)] || { id: '', nombre: 'Producto', precio: 0 };
      state.pedidos.unshift({ id: uid('PED'), clienteId: c.id, clienteNombre: c.nombre, fecha: todayISO(), status: 'pendiente', sena: 0, items: [{ productoId: p1.id, nombre: p1.nombre, qty: 1, precio: p1.precio }], nota: '', canal: 'web' });
      persistAll();
      renderTable();
      updateBadges();
    }

    function updateSenaUI(pedidoId) {
      const p = state.pedidos.find(x => x.id === pedidoId);
      if (!p) return;
      document.querySelectorAll('.js-faltante').forEach(el => { if (el.dataset.id === pedidoId) el.textContent = moneyGs(pedidoFaltante(p)); });
    }
    function syncOtherSenaInputs(pedidoId, newVal, exceptEl) {
      document.querySelectorAll('.js-sena').forEach(inp => { if (inp.dataset.id === pedidoId && inp !== exceptEl) inp.value = newVal; });
    }
    function applySenaFromInput(inp, commit = false) {
      const id = inp.dataset.id;
      const p = state.pedidos.find(x => x.id === id);
      if (!p) return;
      const raw = (inp.value || '').replace(/[^\d]/g, '');
      inp.value = raw;
      const val = raw === '' ? 0 : clampMin0(raw);
      p.sena = val;
      updateSenaUI(id);
      syncOtherSenaInputs(id, String(val), inp);
      if (commit) { persistAll(); return; }
      clearTimeout(senaTimers.get(id));
      senaTimers.set(id, setTimeout(persistAll, 350));
    }

    renderTable();

    ['#fPedidoSearch', '#fPedidoStatus', '#fPedidoFrom', '#fPedidoTo'].forEach(sel => {
      $(sel)?.addEventListener('input', renderTable);
      $(sel)?.addEventListener('change', renderTable);
    });
    $('#btnClearPedidos')?.addEventListener('click', () => { $('#fPedidoSearch').value = ''; $('#fPedidoStatus').value = ''; $('#fPedidoFrom').value = ''; $('#fPedidoTo').value = ''; renderTable(); });
    $('#btnAddPedidoDemo')?.addEventListener('click', addPedidoDemo);

    $('#pedidosBody')?.addEventListener('click', (e) => {
      const expand = e.target.closest('[data-expand]');
      if (expand) {
        const tr = document.getElementById(expand.getAttribute('data-expand'));
        if (!tr) return;
        const open = !tr.classList.contains('d-none');
        tr.classList.toggle('d-none', open);
        expand.innerHTML = open ? `<i class="bi bi-chevron-down"></i>` : `<i class="bi bi-chevron-up"></i>`;
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'pedido-status') openPedidoStatus(btn.dataset.id);
      if (btn.dataset.action === 'pedido-del') deletePedido(btn.dataset.id);
    });

    $('#pedidosBody')?.addEventListener('input', (e) => { const inp = e.target.closest('.js-sena'); if (inp) applySenaFromInput(inp, false); });
    $('#pedidosBody')?.addEventListener('change', (e) => { const inp = e.target.closest('.js-sena'); if (inp) applySenaFromInput(inp, true); });

    $('#formPedidoStatus')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const p = state.pedidos.find(x => x.id === $('#mPedidoId').value);
      if (p) { p.status = $('#mPedidoStatus').value; persistAll(); }
      bootstrap.Modal.getInstance($('#modalPedidoStatus'))?.hide();
      renderTable();
      updateBadges();
    });

    $('#btnExportPedidos')?.addEventListener('click', () => {
      const rows = [['id', 'cliente', 'fecha', 'status', 'total', 'sena', 'faltante', 'canal', 'nota']];
      state.pedidos.forEach(p => rows.push([p.id, p.clienteNombre, p.fecha, p.status, pedidoTotal(p), pedidoSena(p), pedidoFaltante(p), p.canal, p.nota]));
      downloadText('pedidos.csv', toCSV(rows));
    });
  }
};
