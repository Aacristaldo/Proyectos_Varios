import { dashboardView } from './views/dashboard.js';
import { pedidosView } from './views/pedidos.js';
import { productosView } from './views/productos.js';
import { clientesView } from './views/clientes.js';
import { herramientasView } from './views/herramientas.js';

const STORE_KEYS = {
  pedidos: 'kuami_admin_pedidos',
  productos: 'kuami_admin_productos',
  clientes: 'kuami_admin_clientes',
  ui: 'kuami_admin_ui'
};

const views = {
  dashboard: dashboardView,
  pedidos: pedidosView,
  productos: productosView,
  clientes: clientesView,
  herramientas: herramientasView
};

const state = {
  currentView: null,
  pedidos: [],
  productos: [],
  clientes: []
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const moneyGs = (n) => 'Gs. ' + Number(n || 0).toLocaleString('es-PY');
const todayISO = () => new Date().toISOString().slice(0, 10);
const uid = (prefix = 'ID') => `${prefix}-${Math.random().toString(16).slice(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;
const toInt = (n) => Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0;
const clampMin0 = (n) => Math.max(toInt(n), 0);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedIfEmpty() {
  const pedidos = load(STORE_KEYS.pedidos, null);
  const productos = load(STORE_KEYS.productos, null);
  const clientes = load(STORE_KEYS.clientes, null);

  if (!clientes || !Array.isArray(clientes) || clientes.length === 0) {
    save(STORE_KEYS.clientes, [
      { id: uid('CLI'), nombre: 'Ana López', telefono: '+595 981 111 222', email: 'ana@correo.com' },
      { id: uid('CLI'), nombre: 'Juan Pérez', telefono: '+595 982 333 444', email: 'juan@correo.com' },
      { id: uid('CLI'), nombre: 'Mica Duarte', telefono: '+595 983 555 666', email: 'mica@correo.com' }
    ]);
  }

  if (!productos || !Array.isArray(productos) || productos.length === 0) {
    save(STORE_KEYS.productos, [
      { id: uid('PRD'), nombre: 'Ramo Tejido Verde', sku: 'KU-RT-001', precio: 65000, img: '', hasStock: true, qty: 8, visible: true },
      { id: uid('PRD'), nombre: 'Girasol Tejido', sku: 'KU-GI-002', precio: 45000, img: '', hasStock: true, qty: 14, visible: true },
      { id: uid('PRD'), nombre: 'Detalle Personalizado', sku: 'KU-DE-010', precio: 90000, img: '', hasStock: false, qty: 0, visible: false }
    ]);
  }

  if (!pedidos || !Array.isArray(pedidos) || pedidos.length === 0) {
    const cls = load(STORE_KEYS.clientes, []);
    const prs = load(STORE_KEYS.productos, []);
    save(STORE_KEYS.pedidos, [
      {
        id: uid('PED'), clienteId: cls[0]?.id, clienteNombre: cls[0]?.nombre || 'Cliente', fecha: todayISO(),
        status: 'pendiente', sena: 0,
        items: [
          { productoId: prs[0]?.id, nombre: prs[0]?.nombre || 'Producto', qty: 1, precio: prs[0]?.precio || 0 },
          { productoId: prs[1]?.id, nombre: prs[1]?.nombre || 'Producto', qty: 2, precio: prs[1]?.precio || 0 }
        ],
        nota: 'Entrega por la tarde', canal: 'web'
      },
      {
        id: uid('PED'), clienteId: cls[1]?.id, clienteNombre: cls[1]?.nombre || 'Cliente',
        fecha: new Date(Date.now() - 86400000).toISOString().slice(0, 10), status: 'en_proceso', sena: 0,
        items: [{ productoId: prs[1]?.id, nombre: prs[1]?.nombre || 'Producto', qty: 1, precio: prs[1]?.precio || 0 }],
        nota: '', canal: 'whatsapp'
      }
    ]);
  }
}

function normalizePedidos(pedidos) {
  return (Array.isArray(pedidos) ? pedidos : []).map(p => ({ ...p, sena: clampMin0(p?.sena) }));
}

function readAll() {
  state.pedidos = normalizePedidos(load(STORE_KEYS.pedidos, []));
  state.productos = load(STORE_KEYS.productos, []);
  state.clientes = load(STORE_KEYS.clientes, []);
}

function persistAll() {
  save(STORE_KEYS.pedidos, state.pedidos);
  save(STORE_KEYS.productos, state.productos);
  save(STORE_KEYS.clientes, state.clientes);
}

function resetDemo() {
  localStorage.removeItem(STORE_KEYS.pedidos);
  localStorage.removeItem(STORE_KEYS.productos);
  localStorage.removeItem(STORE_KEYS.clientes);
  seedIfEmpty();
  readAll();
  route();
}

function pedidoTotal(p) {
  return (p.items || []).reduce((acc, it) => acc + Number(it.precio || 0) * Number(it.qty || 0), 0);
}
function pedidoSena(p) { return clampMin0(p?.sena); }
function pedidoFaltante(p) { return Math.max(toInt(pedidoTotal(p)) - toInt(pedidoSena(p)), 0); }

function statusBadge(status) {
  const map = {
    pendiente: { cls: 'text-bg-warning', label: 'Pendiente' },
    en_proceso: { cls: 'text-bg-info', label: 'En proceso' },
    listo: { cls: 'text-bg-primary', label: 'Listo' },
    entregado: { cls: 'text-bg-success', label: 'Entregado' },
    cancelado: { cls: 'text-bg-danger', label: 'Cancelado' }
  };
  const s = map[status] || { cls: 'text-bg-secondary', label: status || '—' };
  return `<span class="badge ${s.cls}">${s.label}</span>`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
function escapeAttr(s) { return escapeHtml(s).replaceAll('`', '&#096;'); }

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

function updateBadges() {
  const pendientes = state.pedidos.filter(p => p.status === 'pendiente').length;
  $('#badgePedidos').textContent = pendientes;
}

function setPageTitle(title) {
  $('#pageTitle').textContent = title || 'Admin';
}

function refreshCurrentView() {
  if (state.currentView) route();
}

function goTo(view) {
  location.hash = `#/${view}`;
}

function applyGlobalSearch(qRaw) {
  const q = (qRaw || '').trim().toLowerCase();
  if (!q) return;

  const hitPedido = state.pedidos.find(p => [p.id, p.clienteNombre, ...(p.items || []).map(i => i.nombre)].join(' ').toLowerCase().includes(q));
  if (hitPedido) { location.hash = '#/pedidos'; setTimeout(() => { $('#fPedidoSearch').value = qRaw; views.pedidos.render(ctx); views.pedidos.init(ctx); }, 0); return; }

  const hitProd = state.productos.find(p => [p.nombre, p.sku, p.id].join(' ').toLowerCase().includes(q));
  if (hitProd) { location.hash = '#/productos'; setTimeout(() => { $('#fProdSearch').value = qRaw; views.productos.render(ctx); views.productos.init(ctx); }, 0); return; }

  const hitCli = state.clientes.find(c => [c.nombre, c.telefono, c.email, c.id].join(' ').toLowerCase().includes(q));
  if (hitCli) { location.hash = '#/clientes'; setTimeout(() => { $('#fCliSearch').value = qRaw; views.clientes.render(ctx); views.clientes.init(ctx); }, 0); }
}

const ctx = {
  $, $$, state, STORE_KEYS,
  moneyGs, todayISO, uid, toInt, clampMin0,
  load, save, persistAll, readAll, resetDemo,
  pedidoTotal, pedidoSena, pedidoFaltante, statusBadge,
  escapeHtml, escapeAttr, downloadText, toCSV,
  updateBadges, setPageTitle, refreshCurrentView, goTo
};

function route() {
  const hash = location.hash || '#/dashboard';
  let key = hash.replace('#/', '').split('?')[0];
  if (!views[key]) key = 'dashboard';

  const view = views[key];
  state.currentView = key;
  $('#view-content').innerHTML = view.render(ctx);
  setPageTitle(view.title);

  $$('.navlink').forEach(a => a.classList.toggle('active', a.dataset.view === key));
  view.init(ctx);
  updateBadges();

  if (location.hash !== `#/${key}`) history.replaceState(null, '', `#/${key}`);
}

function wireShellEvents() {
  $('#btnSidebar')?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
    save(STORE_KEYS.ui, { collapsed: document.body.classList.contains('sidebar-collapsed') });
  });

  $('#btnSidebarMobile')?.addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
  $$('.navlink').forEach(a => a.addEventListener('click', () => document.body.classList.remove('sidebar-open')));
  $('#btnResetDemo')?.addEventListener('click', () => { if (confirm('¿Resetear datos demo?')) resetDemo(); });
  $('#globalSearch')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyGlobalSearch(e.target.value); });
  window.addEventListener('hashchange', route);
}

function applySavedUI() {
  const ui = load(STORE_KEYS.ui, { collapsed: false });
  if (ui?.collapsed) document.body.classList.add('sidebar-collapsed');
}

(function initApp() {
  seedIfEmpty();
  readAll();
  applySavedUI();
  wireShellEvents();
  route();
})();
