export const clientesView = {
  title: 'Clientes',
  render() {
    return `
      <div class="card">
        <div class="card-header d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <strong>Clientes</strong>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-sm btn-outline-secondary" id="btnExportClientes" type="button"><i class="bi bi-download me-1"></i>Exportar CSV</button>
            <button class="btn btn-sm btn-primary" id="btnAddCliente" type="button"><i class="bi bi-person-plus me-1"></i>Agregar</button>
          </div>
        </div>
        <div class="card-body">
          <div class="row g-2 mb-3">
            <div class="col-12 col-md-11"><label class="form-label">Buscar</label><input id="fCliSearch" type="search" class="form-control" placeholder="Nombre, teléfono, email..."></div>
            <div class="col-12 col-md-1 d-flex align-items-end"><button id="btnClearClientes" class="btn btn-outline-secondary w-100" type="button" title="Limpiar"><i class="bi bi-eraser"></i></button></div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light"><tr><th>ID</th><th>Nombre</th><th>Teléfono</th><th>Email</th><th class="text-end">Acciones</th></tr></thead>
              <tbody id="clientesBody"></tbody>
            </table>
          </div>
          <div class="text-muted small" id="clientesCount">0 clientes</div>
        </div>
      </div>

      <div class="modal fade" id="modalCliente" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
          <form class="modal-content" id="formCliente">
            <div class="modal-header"><h5 class="modal-title" id="mCliTitle">Cliente</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body">
              <input type="hidden" id="mCliId">
              <div class="mb-2"><label class="form-label">Nombre</label><input id="mCliName" class="form-control" required></div>
              <div class="mb-2"><label class="form-label">Teléfono</label><input id="mCliPhone" class="form-control" placeholder="+595..." required></div>
              <div><label class="form-label">Email</label><input id="mCliEmail" type="email" class="form-control" placeholder="correo@..." required></div>
            </div>
            <div class="modal-footer"><button class="btn btn-outline-secondary" type="button" data-bs-dismiss="modal">Cancelar</button><button class="btn btn-primary" type="submit">Guardar</button></div>
          </form>
        </div>
      </div>`;
  },
  init(ctx) {
    const { $, state, uid, escapeHtml, persistAll, downloadText, toCSV } = ctx;

    function filterClientes(list) {
      const q = ($('#fCliSearch')?.value || '').trim().toLowerCase();
      return list.filter(c => !q || [c.nombre, c.telefono, c.email, c.id].join(' ').toLowerCase().includes(q));
    }

    function renderTable() {
      const list = filterClientes([...state.clientes]);
      $('#clientesCount').textContent = `${list.length} clientes`;
      $('#clientesBody').innerHTML = list.map(c => `
        <tr>
          <td class="text-muted">${c.id}</td>
          <td class="fw-semibold">${escapeHtml(c.nombre)}</td>
          <td>${escapeHtml(c.telefono)}</td>
          <td>${escapeHtml(c.email)}</td>
          <td class="text-end"><button class="btn btn-sm btn-outline-primary" data-action="cli-edit" data-id="${c.id}"><i class="bi bi-pencil-square"></i></button> <button class="btn btn-sm btn-outline-danger" data-action="cli-del" data-id="${c.id}"><i class="bi bi-trash"></i></button></td>
        </tr>`).join('') || `<tr><td colspan="5" class="text-muted">No hay clientes con esos filtros.</td></tr>`;
    }

    function openClienteModal(cliId = null) {
      const c = cliId ? state.clientes.find(x => x.id === cliId) : null;
      $('#mCliTitle').textContent = c ? 'Editar cliente' : 'Agregar cliente';
      $('#mCliId').value = c?.id || '';
      $('#mCliName').value = c?.nombre || '';
      $('#mCliPhone').value = c?.telefono || '';
      $('#mCliEmail').value = c?.email || '';
      bootstrap.Modal.getOrCreateInstance($('#modalCliente')).show();
    }

    function deleteCliente(id) {
      if (!confirm('¿Eliminar este cliente?')) return;
      state.clientes = state.clientes.filter(c => c.id !== id);
      persistAll();
      renderTable();
    }

    renderTable();

    $('#fCliSearch')?.addEventListener('input', renderTable);
    $('#btnClearClientes')?.addEventListener('click', () => { $('#fCliSearch').value = ''; renderTable(); });
    $('#btnAddCliente')?.addEventListener('click', () => openClienteModal(null));
    document.addEventListener('kuami:open-cliente', () => openClienteModal(null), { once: true });

    $('#clientesBody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'cli-edit') openClienteModal(btn.dataset.id);
      if (btn.dataset.action === 'cli-del') deleteCliente(btn.dataset.id);
    });

    $('#formCliente')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#mCliId').value || uid('CLI');
      const isEdit = Boolean($('#mCliId').value);
      const cli = { id, nombre: $('#mCliName').value.trim(), telefono: $('#mCliPhone').value.trim(), email: $('#mCliEmail').value.trim() };
      if (isEdit) {
        const idx = state.clientes.findIndex(c => c.id === id);
        if (idx >= 0) state.clientes[idx] = cli;
      } else {
        state.clientes.unshift(cli);
      }
      persistAll();
      bootstrap.Modal.getInstance($('#modalCliente'))?.hide();
      renderTable();
    });

    $('#btnExportClientes')?.addEventListener('click', () => {
      const rows = [['id', 'nombre', 'telefono', 'email']];
      state.clientes.forEach(c => rows.push([c.id, c.nombre, c.telefono, c.email]));
      downloadText('clientes.csv', toCSV(rows));
    });
  }
};
