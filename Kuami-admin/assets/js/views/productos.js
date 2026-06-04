export const productosView = {
  title: 'Productos',
  render() {
    return `
      <div class="card">
        <div class="card-header d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <strong>Productos</strong>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-sm btn-outline-secondary" id="btnExportProductos" type="button"><i class="bi bi-download me-1"></i>Exportar CSV</button>
            <button class="btn btn-sm btn-primary" id="btnAddProducto" type="button"><i class="bi bi-plus-circle me-1"></i>Agregar</button>
          </div>
        </div>
        <div class="card-body">
          <div class="row g-2 mb-3">
            <div class="col-12 col-md-5"><label class="form-label">Buscar</label><input id="fProdSearch" type="search" class="form-control" placeholder="Nombre, SKU..."></div>
            <div class="col-6 col-md-3"><label class="form-label">Visibilidad</label><select id="fProdVisible" class="form-select"><option value="">Todos</option><option value="visible">Visible</option><option value="oculto">Oculto</option></select></div>
            <div class="col-6 col-md-3"><label class="form-label">Stock</label><select id="fProdStock" class="form-select"><option value="">Todos</option><option value="con_stock">Con stock</option><option value="sin_stock">Sin stock</option></select></div>
            <div class="col-12 col-md-1 d-flex align-items-end"><button id="btnClearProductos" class="btn btn-outline-secondary w-100" type="button" title="Limpiar"><i class="bi bi-eraser"></i></button></div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light"><tr><th style="width:72px;">Foto</th><th>Producto</th><th>SKU</th><th class="text-end">Precio</th><th class="text-center">Stock</th><th class="text-center">Visible</th><th class="text-end">Acciones</th></tr></thead>
              <tbody id="productosBody"></tbody>
            </table>
          </div>
          <div class="text-muted small" id="productosCount">0 productos</div>
        </div>
      </div>

      <div class="modal fade" id="modalProducto" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg">
          <form class="modal-content" id="formProducto">
            <div class="modal-header"><h5 class="modal-title" id="mProdTitle">Producto</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body">
              <input type="hidden" id="mProdId">
              <div class="row g-2">
                <div class="col-12 col-md-6"><label class="form-label">Nombre</label><input id="mProdName" class="form-control" required></div>
                <div class="col-12 col-md-3"><label class="form-label">SKU</label><input id="mProdSku" class="form-control" required></div>
                <div class="col-12 col-md-3"><label class="form-label">Precio (Gs)</label><input id="mProdPrice" type="number" min="0" step="1" class="form-control" required></div>
                <div class="col-12 col-md-6"><label class="form-label">Foto (URL o ruta)</label><input id="mProdImg" class="form-control" placeholder="assets/img/.... o https://..."></div>
                <div class="col-6 col-md-3"><label class="form-label">Tiene stock</label><select id="mProdHasStock" class="form-select" required><option value="true">Sí</option><option value="false">No</option></select></div>
                <div class="col-6 col-md-3"><label class="form-label">Cantidad</label><input id="mProdQty" type="number" min="0" step="1" class="form-control" value="0"></div>
                <div class="col-12"><div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" id="mProdVisible" checked><label class="form-check-label" for="mProdVisible">Visible en la tienda</label></div></div>
                <div class="col-12 mt-2"><div class="alert alert-info mb-0">Luego podés conectar esto a BD y reemplazar el localStorage por fetch() a tu API.</div></div>
              </div>
            </div>
            <div class="modal-footer"><button class="btn btn-outline-secondary" type="button" data-bs-dismiss="modal">Cancelar</button><button class="btn btn-primary" type="submit">Guardar</button></div>
          </form>
        </div>
      </div>`;
  },
  init(ctx) {
    const { $, state, uid, moneyGs, escapeHtml, escapeAttr, persistAll, downloadText, toCSV, refreshCurrentView } = ctx;

    function getFilters() {
      return { q: ($('#fProdSearch')?.value || '').trim().toLowerCase(), visible: $('#fProdVisible')?.value || '', stock: $('#fProdStock')?.value || '' };
    }

    function filterProductos(list) {
      const f = getFilters();
      return list.filter(p => {
        if (f.visible) {
          const want = f.visible === 'visible';
          if (Boolean(p.visible) !== want) return false;
        }
        if (f.stock) {
          const want = f.stock === 'con_stock';
          const has = Boolean(p.hasStock) && Number(p.qty || 0) > 0;
          if (want !== has) return false;
        }
        if (f.q && ![p.nombre, p.sku].join(' ').toLowerCase().includes(f.q)) return false;
        return true;
      });
    }

    function renderTable() {
      const list = filterProductos([...state.productos]);
      $('#productosCount').textContent = `${list.length} productos`;
      $('#productosBody').innerHTML = list.map(p => {
        const img = p.img ? escapeAttr(p.img) : '';
        const stockLabel = (p.hasStock && Number(p.qty || 0) > 0) ? `<span class="badge text-bg-success">Con stock (${p.qty})</span>` : `<span class="badge text-bg-secondary">Sin stock</span>`;
        const vis = p.visible ? `<span class="badge text-bg-primary">Visible</span>` : `<span class="badge text-bg-danger">Oculto</span>`;
        const fallback = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2290%22%3E%3Crect width=%22120%22 height=%2290%22 fill=%22%231a2a45%22/%3E%3Ctext x=%2250%25%22 y=%2255%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%23aab4c8%22 font-size=%2212%22%3EIMG%3C/text%3E%3C/svg%3E';
        return `<tr><td><img class="prod-img" src="${img || fallback}" alt="foto"></td><td><div class="fw-semibold">${escapeHtml(p.nombre)}</div><div class="small text-muted">ID: ${p.id}</div></td><td class="text-muted">${escapeHtml(p.sku)}</td><td class="text-end fw-semibold">${moneyGs(p.precio)}</td><td class="text-center">${stockLabel}</td><td class="text-center">${vis}</td><td class="text-end"><button class="btn btn-sm btn-outline-primary" data-action="prod-edit" data-id="${p.id}"><i class="bi bi-pencil-square"></i></button> <button class="btn btn-sm btn-outline-warning" data-action="prod-toggle" data-id="${p.id}" title="Ocultar/Mostrar"><i class="bi bi-eye-slash"></i></button> <button class="btn btn-sm btn-outline-danger" data-action="prod-del" data-id="${p.id}"><i class="bi bi-trash"></i></button></td></tr>`;
      }).join('') || `<tr><td colspan="7" class="text-muted">No hay productos con esos filtros.</td></tr>`;
    }

    function openProductoModal(prodId = null) {
      const p = prodId ? state.productos.find(x => x.id === prodId) : null;
      $('#mProdTitle').textContent = p ? 'Editar producto' : 'Agregar producto';
      $('#mProdId').value = p?.id || '';
      $('#mProdName').value = p?.nombre || '';
      $('#mProdSku').value = p?.sku || '';
      $('#mProdPrice').value = p?.precio ?? 0;
      $('#mProdImg').value = p?.img || '';
      $('#mProdHasStock').value = String(Boolean(p?.hasStock ?? true));
      $('#mProdQty').value = p?.qty ?? 0;
      $('#mProdVisible').checked = Boolean(p?.visible ?? true);
      bootstrap.Modal.getOrCreateInstance($('#modalProducto')).show();
    }

    function toggleProducto(id) {
      const p = state.productos.find(x => x.id === id);
      if (!p) return;
      p.visible = !p.visible;
      persistAll();
      renderTable();
    }

    function deleteProducto(id) {
      if (!confirm('¿Eliminar este producto?')) return;
      state.productos = state.productos.filter(p => p.id !== id);
      persistAll();
      renderTable();
    }

    renderTable();

    ['#fProdSearch', '#fProdVisible', '#fProdStock'].forEach(sel => { $(sel)?.addEventListener('input', renderTable); $(sel)?.addEventListener('change', renderTable); });
    $('#btnClearProductos')?.addEventListener('click', () => { $('#fProdSearch').value = ''; $('#fProdVisible').value = ''; $('#fProdStock').value = ''; renderTable(); });
    $('#btnAddProducto')?.addEventListener('click', () => openProductoModal(null));
    document.addEventListener('kuami:open-producto', () => openProductoModal(null), { once: true });

    $('#productosBody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'prod-edit') openProductoModal(btn.dataset.id);
      if (btn.dataset.action === 'prod-toggle') toggleProducto(btn.dataset.id);
      if (btn.dataset.action === 'prod-del') deleteProducto(btn.dataset.id);
    });

    $('#formProducto')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#mProdId').value || uid('PRD');
      const isEdit = Boolean($('#mProdId').value);
      const prod = {
        id,
        nombre: $('#mProdName').value.trim(),
        sku: $('#mProdSku').value.trim(),
        precio: Number($('#mProdPrice').value || 0),
        img: $('#mProdImg').value.trim(),
        hasStock: $('#mProdHasStock').value === 'true',
        qty: Number($('#mProdQty').value || 0),
        visible: Boolean($('#mProdVisible').checked)
      };
      if (isEdit) {
        const idx = state.productos.findIndex(p => p.id === id);
        if (idx >= 0) state.productos[idx] = prod;
      } else {
        state.productos.unshift(prod);
      }
      persistAll();
      bootstrap.Modal.getInstance($('#modalProducto'))?.hide();
      renderTable();
    });

    $('#btnExportProductos')?.addEventListener('click', () => {
      const rows = [['id', 'nombre', 'sku', 'precio', 'hasStock', 'qty', 'visible', 'img']];
      state.productos.forEach(p => rows.push([p.id, p.nombre, p.sku, p.precio, p.hasStock, p.qty, p.visible, p.img]));
      downloadText('productos.csv', toCSV(rows));
    });
  }
};
