/* =========================
   Kuami Admin - Mock + localStorage
   ========================= */

const STORE_KEYS = {
  pedidos: 'kuami_admin_pedidos',
  productos: 'kuami_admin_productos',
  clientes: 'kuami_admin_clientes',
  ui: 'kuami_admin_ui'
};

const moneyGs = (n) => 'Gs. ' + (Number(n || 0)).toLocaleString('es-PY');
const todayISO = () => new Date().toISOString().slice(0, 10);
const uid = (prefix = 'ID') =>
  `${prefix}-${Math.random().toString(16).slice(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* =========================
   Helpers: números / seña / faltante
   ========================= */
function toInt(n) {
  const x = Number(n);
  return Number.isFinite(x) ? Math.trunc(x) : 0;
}
function clampMin0(n) {
  return Math.max(toInt(n), 0);
}

/* =========================
   Datos demo (seed)
   ========================= */
function seedIfEmpty() {
  const pedidos = load(STORE_KEYS.pedidos, null);
  const productos = load(STORE_KEYS.productos, null);
  const clientes = load(STORE_KEYS.clientes, null);

  if (!clientes || !Array.isArray(clientes) || clientes.length === 0) {
    save(STORE_KEYS.clientes, [
      { id: uid('CLI'), nombre: 'Ana López', telefono: '+595 981 111 222', email: 'ana@correo.com' },
      { id: uid('CLI'), nombre: 'Juan Pérez', telefono: '+595 982 333 444', email: 'juan@correo.com' },
      { id: uid('CLI'), nombre: 'Mica Duarte', telefono: '+595 983 555 666', email: 'mica@correo.com' },
    ]);
  }

  if (!productos || !Array.isArray(productos) || productos.length === 0) {
    save(STORE_KEYS.productos, [
      { id: uid('PRD'), nombre: 'Ramo Tejido Verde', sku: 'KU-RT-001', precio: 65000, img: '', hasStock: true, qty: 8, visible: true },
      { id: uid('PRD'), nombre: 'Girasol Tejido', sku: 'KU-GI-002', precio: 45000, img: '', hasStock: true, qty: 14, visible: true },
      { id: uid('PRD'), nombre: 'Detalle Personalizado', sku: 'KU-DE-010', precio: 90000, img: '', hasStock: false, qty: 0, visible: false },
    ]);
  }

  if (!pedidos || !Array.isArray(pedidos) || pedidos.length === 0) {
    const cls = load(STORE_KEYS.clientes, []);
    const prs = load(STORE_KEYS.productos, []);
    save(STORE_KEYS.pedidos, [
      {
        id: uid('PED'),
        clienteId: cls[0]?.id,
        clienteNombre: cls[0]?.nombre || 'Cliente',
        fecha: todayISO(),
        status: 'pendiente',
        sena: 0, // ✅ NUEVO
        items: [
          { productoId: prs[0]?.id, nombre: prs[0]?.nombre || 'Producto', qty: 1, precio: prs[0]?.precio || 0 },
          { productoId: prs[1]?.id, nombre: prs[1]?.nombre || 'Producto', qty: 2, precio: prs[1]?.precio || 0 },
        ],
        nota: 'Entrega por la tarde',
        canal: 'web'
      },
      {
        id: uid('PED'),
        clienteId: cls[1]?.id,
        clienteNombre: cls[1]?.nombre || 'Cliente',
        fecha: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
        status: 'en_proceso',
        sena: 0, // ✅ NUEVO
        items: [
          { productoId: prs[1]?.id, nombre: prs[1]?.nombre || 'Producto', qty: 1, precio: prs[1]?.precio || 0 },
        ],
        nota: '',
        canal: 'whatsapp'
      }
    ]);
  }
}

/* =========================
   Estado
   ========================= */
let state = {
  pedidos: [],
  productos: [],
  clientes: []
};

/* =========================
   UI: views + router
   ========================= */
const VIEWS = [
  { key: 'dashboard', title: 'Dashboard' },
  { key: 'pedidos', title: 'Pedidos' },
  { key: 'productos', title: 'Productos' },
  { key: 'clientes', title: 'Clientes' },
  { key: 'herramientas', title: 'Herramientas' }, // ✅ NUEVO
];

function showView(key) {
  const exists = Boolean(document.getElementById(`view-${key}`));
  if (!exists) key = 'dashboard';

  VIEWS.forEach(v => {
    const el = $(`#view-${v.key}`);
    if (!el) return;
    el.classList.toggle('d-none', v.key !== key);
  });

  $$('.navlink').forEach(a => a.classList.toggle('active', a.dataset.view === key));
  const title = VIEWS.find(v => v.key === key)?.title || 'Admin';
  if ($('#pageTitle')) $('#pageTitle').textContent = title;

  if (key === 'dashboard') renderDashboard();
  if (key === 'pedidos') renderPedidos();
  if (key === 'productos') renderProductos();
  if (key === 'clientes') renderClientes();
  if (key === 'herramientas') renderHerramientas();
}

function route() {
  const hash = location.hash || '#/dashboard';
  const key = hash.replace('#/', '').split('?')[0];

  if (!VIEWS.some(v => v.key === key)) {
    showView('dashboard');
    if (location.hash !== '#/dashboard') location.hash = '#/dashboard';
    return;
  }
  showView(key);
}

/* =========================
   Helpers: totals + status labels
   ========================= */
function pedidoTotal(p) {
  return (p.items || []).reduce((acc, it) => acc + (Number(it.precio || 0) * Number(it.qty || 0)), 0);
}
function pedidoSena(p) {
  return clampMin0(p?.sena);
}
function pedidoFaltante(p) {
  return Math.max(toInt(pedidoTotal(p)) - toInt(pedidoSena(p)), 0);
}

function statusBadge(status) {
  const map = {
    pendiente: { cls: 'text-bg-warning', label: 'Pendiente' },
    en_proceso: { cls: 'text-bg-info', label: 'En proceso' },
    listo: { cls: 'text-bg-primary', label: 'Listo' },
    entregado: { cls: 'text-bg-success', label: 'Entregado' },
    cancelado: { cls: 'text-bg-danger', label: 'Cancelado' },
  };
  const s = map[status] || { cls: 'text-bg-secondary', label: status || '—' };
  return `<span class="badge ${s.cls}">${s.label}</span>`;
}

function persistAll() {
  save(STORE_KEYS.pedidos, state.pedidos);
  save(STORE_KEYS.productos, state.productos);
  save(STORE_KEYS.clientes, state.clientes);
}

/* =========================
   Dashboard
   ========================= */
function renderDashboard() {
  const hoy = todayISO();
  const pedidosHoy = state.pedidos.filter(p => p.fecha === hoy);
  const pendientes = state.pedidos.filter(p => p.status === 'pendiente');

  $('#kpiPedidosHoy').textContent = pedidosHoy.length;
  $('#kpiPendientes').textContent = pendientes.length;
  $('#kpiProductos').textContent = state.productos.filter(p => p.visible).length;
  $('#kpiClientes').textContent = state.clientes.length;

  // Pedidos recientes
  const recent = [...state.pedidos]
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''))
    .slice(0, 6);

  const tb = $('#dashPedidosRecientes');
  tb.innerHTML = recent.map(p => {
    const total = pedidoTotal(p);
    const sena = pedidoSena(p);
    const falt = pedidoFaltante(p);
    return `
      <tr>
        <td class="fw-semibold">${p.id}</td>
        <td>${escapeHtml(p.clienteNombre || '—')}</td>
        <td class="text-muted">${p.fecha || '—'}</td>
        <td>${statusBadge(p.status)}</td>
        <td class="text-end fw-semibold">${moneyGs(total)}</td>
        <td class="text-end">${moneyGs(sena)}</td>
        <td class="text-end fw-semibold">${moneyGs(falt)}</td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="7" class="text-muted">Sin datos</td></tr>`;

  updateBadges();
}

/* =========================
   Herramientas (iframe)
   ========================= */
function renderHerramientas() {
  const frame = document.getElementById('toolsFrame');
  if (frame && frame.dataset.autorefresh === '1') {
    frame.src = frame.src;
  }
}

/* =========================
   Pedidos
   ========================= */
function getPedidoFilters() {
  return {
    q: ($('#fPedidoSearch')?.value || '').trim().toLowerCase(),
    status: $('#fPedidoStatus')?.value || '',
    from: $('#fPedidoFrom')?.value || '',
    to: $('#fPedidoTo')?.value || '',
  };
}

function filterPedidos(list) {
  const f = getPedidoFilters();
  return list.filter(p => {
    if (f.status && p.status !== f.status) return false;
    if (f.from && (p.fecha || '') < f.from) return false;
    if (f.to && (p.fecha || '') > f.to) return false;

    if (f.q) {
      const blob = [
        p.id, p.clienteNombre, p.fecha, p.status,
        ...(p.items || []).map(i => `${i.nombre} ${i.qty}`)
      ].join(' ').toLowerCase();
      if (!blob.includes(f.q)) return false;
    }
    return true;
  });
}

function renderPedidos() {
  const list = filterPedidos(
    [...state.pedidos].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''))
  );
  $('#pedidosCount').textContent = `${list.length} pedidos`;

  const body = $('#pedidosBody');
  body.innerHTML = list.map(p => {
    const total = pedidoTotal(p);
    const sena = pedidoSena(p);
    const falt = pedidoFaltante(p);
    const detailId = `detail_${p.id.replace(/[^a-z0-9]/gi, '_')}`;

    return `
      <tr>
        <td>
          <button class="btn btn-sm btn-outline-secondary" data-expand="${detailId}" title="Expandir">
            <i class="bi bi-chevron-down"></i>
          </button>
        </td>
        <td class="fw-semibold">${p.id}</td>
        <td>${escapeHtml(p.clienteNombre || '—')}</td>
        <td class="text-muted">${p.fecha || '—'}</td>
        <td>${statusBadge(p.status)}</td>

        <td class="text-end fw-semibold">${moneyGs(total)}</td>

        <!-- ✅ Seña EDITABLE INLINE -->
       <div class="input-group input-group-sm sena-group" style="max-width:180px; margin-left:auto;">
          <span class="input-group-text">G</span>
          <input
            class="form-control text-end js-sena"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            value="${sena}"
            data-id="${p.id}"
            aria-label="Seña"
          />
        </div>

        <!-- ✅ Faltante automático -->
        <td class="text-end fw-semibold">
          <span class="js-faltante" data-id="${p.id}">${moneyGs(falt)}</span>
        </td>

        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary" data-action="pedido-status" data-id="${p.id}">
            <i class="bi bi-pencil-square me-1"></i>Status
          </button>
          <button class="btn btn-sm btn-outline-danger" data-action="pedido-del" data-id="${p.id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>

      <tr class="d-none" id="${detailId}">
        <td colspan="9">
          <div class="expand-area">
            <div class="row g-2">
              <div class="col-12 col-md-6">
                <div class="fw-semibold mb-1">Items</div>
                <ul class="mb-0">
                  ${(p.items || []).map(it => `
                    <li>
                      ${escapeHtml(it.nombre)} — <strong>${it.qty}</strong> × ${moneyGs(it.precio)}
                    </li>
                  `).join('') || '<li class="text-muted">Sin items</li>'}
                </ul>
              </div>

              <div class="col-12 col-md-6">
                <div class="fw-semibold mb-1">Detalles</div>
                <div class="text-muted">Canal: <span class="text-light">${escapeHtml(p.canal || '—')}</span></div>
                <div class="text-muted">Nota: <span class="text-light">${escapeHtml(p.nota || '—')}</span></div>

                <div class="row g-2 mt-2">
                  <div class="col-12 col-sm-4">
                    <div class="small text-muted">Total</div>
                    <div class="fw-semibold text-light">${moneyGs(total)}</div>
                  </div>

                  <!-- ✅ Seña EDITABLE también en el expandido -->
                 <div class="input-group input-group-sm sena-group">
                    <span class="input-group-text">G</span>
                    <input
                      class="form-control text-end js-sena"
                      type="text"
                      inputmode="numeric"
                      pattern="[0-9]*"
                      value="${sena}"
                      data-id="${p.id}"
                      aria-label="Seña (detalle)"
                    />
                  </div>

                  <div class="col-12 col-sm-4">
                    <div class="small text-muted">Faltante</div>
                    <div class="fw-semibold text-light">
                      <span class="js-faltante" data-id="${p.id}">${moneyGs(falt)}</span>
                    </div>
                  </div>
                </div>

                <div class="small text-muted mt-1">Faltante = Total - Seña (no baja de 0).</div>
              </div>
            </div>
          </div>
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="9" class="text-muted">No hay pedidos con esos filtros.</td></tr>`;

  // expand
  body.querySelectorAll('[data-expand]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-expand');
      const tr = document.getElementById(id);
      if (!tr) return;
      const open = !tr.classList.contains('d-none');
      tr.classList.toggle('d-none', open);
      btn.innerHTML = open ? `<i class="bi bi-chevron-down"></i>` : `<i class="bi bi-chevron-up"></i>`;
    });
  });

  // acciones
  body.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const act = btn.dataset.action;
      if (act === 'pedido-status') openPedidoStatus(id);
      if (act === 'pedido-del') deletePedido(id);
    });
  });

  updateBadges();
}

function openPedidoStatus(pedidoId) {
  const p = state.pedidos.find(x => x.id === pedidoId);
  if (!p) return;

  $('#mPedidoId').value = p.id;
  $('#mPedidoLabel').value = `${p.id} — ${p.clienteNombre || ''}`.trim();
  $('#mPedidoStatus').value = p.status || 'pendiente';

  const modal = bootstrap.Modal.getOrCreateInstance($('#modalPedidoStatus'));
  modal.show();
}

function deletePedido(pedidoId) {
  if (!confirm('¿Eliminar este pedido?')) return;
  state.pedidos = state.pedidos.filter(p => p.id !== pedidoId);
  persistAll();
  renderPedidos();
  renderDashboard();
}

function addPedidoDemo() {
  const cls = state.clientes;
  const prs = state.productos;
  const c = cls[Math.floor(Math.random() * cls.length)] || { id: '', nombre: 'Cliente' };
  const p1 = prs[Math.floor(Math.random() * prs.length)] || { id: '', nombre: 'Producto', precio: 0 };

  const nuevo = {
    id: uid('PED'),
    clienteId: c.id,
    clienteNombre: c.nombre,
    fecha: todayISO(),
    status: 'pendiente',
    sena: 0, // ✅ NUEVO
    items: [{ productoId: p1.id, nombre: p1.nombre, qty: 1, precio: p1.precio }],
    nota: '',
    canal: 'web'
  };
  state.pedidos.unshift(nuevo);
  persistAll();
  renderPedidos();
  renderDashboard();
}

/* =========================
   Productos
   ========================= */
function getProdFilters() {
  return {
    q: ($('#fProdSearch')?.value || '').trim().toLowerCase(),
    visible: $('#fProdVisible')?.value || '',
    stock: $('#fProdStock')?.value || '',
  };
}

function filterProductos(list) {
  const f = getProdFilters();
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
    if (f.q) {
      const blob = [p.nombre, p.sku].join(' ').toLowerCase();
      if (!blob.includes(f.q)) return false;
    }
    return true;
  });
}

function renderProductos() {
  const list = filterProductos([...state.productos]);
  $('#productosCount').textContent = `${list.length} productos`;

  const body = $('#productosBody');
  body.innerHTML = list.map(p => {
    const img = p.img ? escapeAttr(p.img) : '';
    const stockLabel = (p.hasStock && Number(p.qty || 0) > 0)
      ? `<span class="badge text-bg-success">Con stock (${p.qty})</span>`
      : `<span class="badge text-bg-secondary">Sin stock</span>`;

    const vis = p.visible
      ? `<span class="badge text-bg-primary">Visible</span>`
      : `<span class="badge text-bg-danger">Oculto</span>`;

    return `
      <tr>
        <td>
          <img class="prod-img" src="${img || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2290%22%3E%3Crect width=%22120%22 height=%2290%22 fill=%22%231a2a45%22/%3E%3Ctext x=%2250%25%22 y=%2255%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%23aab4c8%22 font-size=%2212%22%3EIMG%3C/text%3E%3C/svg%3E'}" alt="foto">
        </td>
        <td>
          <div class="fw-semibold">${escapeHtml(p.nombre)}</div>
          <div class="small text-muted">ID: ${p.id}</div>
        </td>
        <td class="text-muted">${escapeHtml(p.sku)}</td>
        <td class="text-end fw-semibold">${moneyGs(p.precio)}</td>
        <td class="text-center">${stockLabel}</td>
        <td class="text-center">${vis}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary" data-action="prod-edit" data-id="${p.id}">
            <i class="bi bi-pencil-square"></i>
          </button>
          <button class="btn btn-sm btn-outline-warning" data-action="prod-toggle" data-id="${p.id}" title="Ocultar/Mostrar">
            <i class="bi bi-eye-slash"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" data-action="prod-del" data-id="${p.id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="7" class="text-muted">No hay productos con esos filtros.</td></tr>`;

  body.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const act = btn.dataset.action;
      if (act === 'prod-edit') openProductoModal(id);
      if (act === 'prod-toggle') toggleProducto(id);
      if (act === 'prod-del') deleteProducto(id);
    });
  });

  renderDashboard(); // KPIs
}

function openProductoModal(prodId = null) {
  const isEdit = Boolean(prodId);
  const p = isEdit ? state.productos.find(x => x.id === prodId) : null;

  $('#mProdTitle').textContent = isEdit ? 'Editar producto' : 'Agregar producto';
  $('#mProdId').value = p?.id || '';
  $('#mProdName').value = p?.nombre || '';
  $('#mProdSku').value = p?.sku || '';
  $('#mProdPrice').value = p?.precio ?? 0;
  $('#mProdImg').value = p?.img || '';
  $('#mProdHasStock').value = String(Boolean(p?.hasStock ?? true));
  $('#mProdQty').value = p?.qty ?? 0;
  $('#mProdVisible').checked = Boolean(p?.visible ?? true);

  const modal = bootstrap.Modal.getOrCreateInstance($('#modalProducto'));
  modal.show();
}

function toggleProducto(id) {
  const p = state.productos.find(x => x.id === id);
  if (!p) return;
  p.visible = !p.visible;
  persistAll();
  renderProductos();
}

function deleteProducto(id) {
  if (!confirm('¿Eliminar este producto?')) return;
  state.productos = state.productos.filter(p => p.id !== id);
  persistAll();
  renderProductos();
}

/* =========================
   Clientes
   ========================= */
function getCliFilters() {
  return { q: ($('#fCliSearch')?.value || '').trim().toLowerCase() };
}

function filterClientes(list) {
  const f = getCliFilters();
  return list.filter(c => {
    if (!f.q) return true;
    const blob = [c.nombre, c.telefono, c.email, c.id].join(' ').toLowerCase();
    return blob.includes(f.q);
  });
}

function renderClientes() {
  const list = filterClientes([...state.clientes]);
  $('#clientesCount').textContent = `${list.length} clientes`;

  const body = $('#clientesBody');
  body.innerHTML = list.map(c => `
    <tr>
      <td class="text-muted">${c.id}</td>
      <td class="fw-semibold">${escapeHtml(c.nombre)}</td>
      <td>${escapeHtml(c.telefono)}</td>
      <td>${escapeHtml(c.email)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary" data-action="cli-edit" data-id="${c.id}">
          <i class="bi bi-pencil-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger" data-action="cli-del" data-id="${c.id}">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('') || `<tr><td colspan="5" class="text-muted">No hay clientes con esos filtros.</td></tr>`;

  body.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const act = btn.dataset.action;
      if (act === 'cli-edit') openClienteModal(id);
      if (act === 'cli-del') deleteCliente(id);
    });
  });

  renderDashboard(); // KPIs
}

function openClienteModal(cliId = null) {
  const isEdit = Boolean(cliId);
  const c = isEdit ? state.clientes.find(x => x.id === cliId) : null;

  $('#mCliTitle').textContent = isEdit ? 'Editar cliente' : 'Agregar cliente';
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
  renderClientes();
}

/* =========================
   Export CSV
   ========================= */
function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function toCSV(rows) {
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  return rows.map(r => r.map(esc).join(',')).join('\n');
}

/* =========================
   Badges + global search
   ========================= */
function updateBadges() {
  const pendientes = state.pedidos.filter(p => p.status === 'pendiente').length;
  $('#badgePedidos').textContent = pendientes;
}

function applyGlobalSearch(qRaw) {
  const q = (qRaw || '').trim().toLowerCase();
  if (!q) return;

  const hitPedido = state.pedidos.find(p => {
    const blob = [p.id, p.clienteNombre, ...(p.items || []).map(i => i.nombre)].join(' ').toLowerCase();
    return blob.includes(q);
  });
  if (hitPedido) {
    location.hash = '#/pedidos';
    setTimeout(() => {
      $('#fPedidoSearch').value = qRaw;
      renderPedidos();
    }, 0);
    return;
  }

  const hitProd = state.productos.find(p => ([p.nombre, p.sku, p.id].join(' ').toLowerCase().includes(q)));
  if (hitProd) {
    location.hash = '#/productos';
    setTimeout(() => {
      $('#fProdSearch').value = qRaw;
      renderProductos();
    }, 0);
    return;
  }

  const hitCli = state.clientes.find(c => ([c.nombre, c.telefono, c.email, c.id].join(' ').toLowerCase().includes(q)));
  if (hitCli) {
    location.hash = '#/clientes';
    setTimeout(() => {
      $('#fCliSearch').value = qRaw;
      renderClientes();
    }, 0);
  }
}

/* =========================
   Escapes
   ========================= */
function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
function escapeAttr(s) {
  return escapeHtml(s).replaceAll('`', '&#096;');
}

/* =========================
   Init + events
   ========================= */
function normalizePedidos(pedidos) {
  return (Array.isArray(pedidos) ? pedidos : []).map(p => ({
    ...p,
    sena: clampMin0(p?.sena) // ✅ agrega/migra si no existe
  }));
}

function readAll() {
  state.pedidos = normalizePedidos(load(STORE_KEYS.pedidos, []));
  state.productos = load(STORE_KEYS.productos, []);
  state.clientes = load(STORE_KEYS.clientes, []);
}

function resetDemo() {
  localStorage.removeItem(STORE_KEYS.pedidos);
  localStorage.removeItem(STORE_KEYS.productos);
  localStorage.removeItem(STORE_KEYS.clientes);
  seedIfEmpty();
  readAll();
  route();
}

function wireEvents() {
  // sidebar toggle desktop
  $('#btnSidebar')?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
    save(STORE_KEYS.ui, { collapsed: document.body.classList.contains('sidebar-collapsed') });
  });

  // sidebar mobile
  $('#btnSidebarMobile')?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-open');
  });

  // close sidebar mobile on nav click
  $$('.navlink').forEach(a => a.addEventListener('click', () => {
    document.body.classList.remove('sidebar-open');
  }));

  // routing
  window.addEventListener('hashchange', route);

  // reset demo
  $('#btnResetDemo')?.addEventListener('click', () => {
    if (confirm('¿Resetear datos demo?')) resetDemo();
  });

  // global search
  $('#globalSearch')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyGlobalSearch(e.target.value);
  });

  // pedidos filters
  ['#fPedidoSearch', '#fPedidoStatus', '#fPedidoFrom', '#fPedidoTo'].forEach(sel => {
    $(sel)?.addEventListener('input', () => renderPedidos());
    $(sel)?.addEventListener('change', () => renderPedidos());
  });
  $('#btnClearPedidos')?.addEventListener('click', () => {
    $('#fPedidoSearch').value = '';
    $('#fPedidoStatus').value = '';
    $('#fPedidoFrom').value = '';
    $('#fPedidoTo').value = '';
    renderPedidos();
  });

  // ✅ Seña input (delegado: sirve aunque re-renderice)
// ✅ Seña inline + detalle (SIN re-render, no se cierra el expand)
const senaTimers = new Map();

function updateSenaUI(pedidoId) {
  const p = state.pedidos.find(x => x.id === pedidoId);
  if (!p) return;

  const falt = pedidoFaltante(p);

  // Actualiza todos los "faltante" que correspondan (fila y detalle)
  document.querySelectorAll('.js-faltante').forEach(el => {
    if (el.dataset.id === pedidoId) el.textContent = moneyGs(falt);
  });
}

function syncOtherSenaInputs(pedidoId, newVal, exceptEl) {
  // Mantiene igual la seña en fila y detalle
  document.querySelectorAll('.js-sena').forEach(inp => {
    if (inp.dataset.id !== pedidoId) return;
    if (inp === exceptEl) return;
    inp.value = newVal;
  });
}

function applySenaFromInput(inp, commit = false) {
  const id = inp.dataset.id;
  const p = state.pedidos.find(x => x.id === id);
  if (!p) return;

  // permite vacío mientras escribe
  let raw = inp.value || '';
  raw = raw.replace(/[^\d]/g, '');   // solo números
  inp.value = raw;                  // mantiene limpio mientras escribe
  const val = (raw === '') ? 0 : clampMin0(raw);
  
  p.sena = val;

  // UI en vivo sin re-render
  updateSenaUI(id);
  syncOtherSenaInputs(id, String(val), inp);

  // persist + dashboard (debounce mientras tipea)
  if (commit) {
    persistAll();
    renderDashboard();
    return;
  }

  clearTimeout(senaTimers.get(id));
  senaTimers.set(id, setTimeout(() => {
    persistAll();
    renderDashboard();
  }, 350));
}

// Delegado: funciona para inputs inline y del expand (ambos son .js-sena)
$('#pedidosBody')?.addEventListener('input', (e) => {
  const inp = e.target.closest('.js-sena');
  if (!inp) return;
  applySenaFromInput(inp, false);
});

$('#pedidosBody')?.addEventListener('change', (e) => {
  const inp = e.target.closest('.js-sena');
  if (!inp) return;
  applySenaFromInput(inp, true);
});

  // pedidos actions
  $('#btnAddPedidoDemo')?.addEventListener('click', addPedidoDemo);
  $('#btnQuickPedidoPendiente')?.addEventListener('click', () => {
    addPedidoDemo();
    location.hash = '#/pedidos';
  });

  // pedido status modal submit
  $('#formPedidoStatus')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('#mPedidoId').value;
    const st = $('#mPedidoStatus').value;

    const p = state.pedidos.find(x => x.id === id);
    if (p) {
      p.status = st;
      persistAll();
    }

    bootstrap.Modal.getInstance($('#modalPedidoStatus'))?.hide();
    renderPedidos();
    renderDashboard();
  });

  // productos filters
  ['#fProdSearch', '#fProdVisible', '#fProdStock'].forEach(sel => {
    $(sel)?.addEventListener('input', () => renderProductos());
    $(sel)?.addEventListener('change', () => renderProductos());
  });
  $('#btnClearProductos')?.addEventListener('click', () => {
    $('#fProdSearch').value = '';
    $('#fProdVisible').value = '';
    $('#fProdStock').value = '';
    renderProductos();
  });

  // productos add
  $('#btnAddProducto')?.addEventListener('click', () => openProductoModal(null));
  $('#btnQuickAddProducto')?.addEventListener('click', () => {
    location.hash = '#/productos';
    setTimeout(() => openProductoModal(null), 0);
  });

  // productos modal submit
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
      hasStock: ($('#mProdHasStock').value === 'true'),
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
    renderProductos();
  });

  // clientes filters
  $('#fCliSearch')?.addEventListener('input', renderClientes);
  $('#btnClearClientes')?.addEventListener('click', () => {
    $('#fCliSearch').value = '';
    renderClientes();
  });

  // clientes add
  $('#btnAddCliente')?.addEventListener('click', () => openClienteModal(null));
  $('#btnQuickAddCliente')?.addEventListener('click', () => {
    location.hash = '#/clientes';
    setTimeout(() => openClienteModal(null), 0);
  });

  // clientes modal submit
  $('#formCliente')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = $('#mCliId').value || uid('CLI');
    const isEdit = Boolean($('#mCliId').value);

    const cli = {
      id,
      nombre: $('#mCliName').value.trim(),
      telefono: $('#mCliPhone').value.trim(),
      email: $('#mCliEmail').value.trim()
    };

    if (isEdit) {
      const idx = state.clientes.findIndex(c => c.id === id);
      if (idx >= 0) state.clientes[idx] = cli;
    } else {
      state.clientes.unshift(cli);
    }

    persistAll();
    bootstrap.Modal.getInstance($('#modalCliente'))?.hide();
    renderClientes();
  });

  // exports
  $('#btnExportPedidos')?.addEventListener('click', () => {
    const rows = [['id', 'cliente', 'fecha', 'status', 'total', 'sena', 'faltante', 'canal', 'nota']];
    state.pedidos.forEach(p => rows.push([
      p.id,
      p.clienteNombre,
      p.fecha,
      p.status,
      pedidoTotal(p),
      pedidoSena(p),
      pedidoFaltante(p),
      p.canal,
      p.nota
    ]));
    downloadText('pedidos.csv', toCSV(rows));
  });

  $('#btnExportProductos')?.addEventListener('click', () => {
    const rows = [['id', 'nombre', 'sku', 'precio', 'hasStock', 'qty', 'visible', 'img']];
    state.productos.forEach(p => rows.push([p.id, p.nombre, p.sku, p.precio, p.hasStock, p.qty, p.visible, p.img]));
    downloadText('productos.csv', toCSV(rows));
  });

  $('#btnExportClientes')?.addEventListener('click', () => {
    const rows = [['id', 'nombre', 'telefono', 'email']];
    state.clientes.forEach(c => rows.push([c.id, c.nombre, c.telefono, c.email]));
    downloadText('clientes.csv', toCSV(rows));
  });
}

function applySavedUI() {
  const ui = load(STORE_KEYS.ui, { collapsed: false });
  if (ui?.collapsed) document.body.classList.add('sidebar-collapsed');
}

(function init() {
  seedIfEmpty();
  readAll();
  applySavedUI();
  wireEvents();
  route();
  renderDashboard();
})();