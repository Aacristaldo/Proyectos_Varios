const STORE_KEYS = {
  pedidos: "kuami_admin_pedidos",
  productos: "kuami_admin_productos",
  clientes: "kuami_admin_clientes",
  ui: "kuami_admin_ui",
};

export const db = {
  seedIfEmpty,
  resetDemo,

  getPedidos() {
    return normalizePedidos(load(STORE_KEYS.pedidos, []));
  },

  savePedidos(pedidos) {
    save(STORE_KEYS.pedidos, normalizePedidos(pedidos));
  },

  getProductos() {
    return load(STORE_KEYS.productos, []);
  },

  saveProductos(productos) {
    save(STORE_KEYS.productos, productos);
  },

  getClientes() {
    return load(STORE_KEYS.clientes, []);
  },

  saveClientes(clientes) {
    save(STORE_KEYS.clientes, clientes);
  },

  getUI() {
    return load(STORE_KEYS.ui, { collapsed: false });
  },

  saveUI(ui) {
    save(STORE_KEYS.ui, ui);
  },
};

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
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
      {
        id: uid("CLI"),
        nombre: "Ana López",
        telefono: "+595 981 111 222",
        email: "ana@correo.com",
      },
      {
        id: uid("CLI"),
        nombre: "Juan Pérez",
        telefono: "+595 982 333 444",
        email: "juan@correo.com",
      },
      {
        id: uid("CLI"),
        nombre: "Mica Duarte",
        telefono: "+595 983 555 666",
        email: "mica@correo.com",
      },
    ]);
  }

  if (!productos || !Array.isArray(productos) || productos.length === 0) {
    save(STORE_KEYS.productos, [
      {
        id: uid("PRD"),
        nombre: "Ramo Tejido Verde",
        sku: "KU-RT-001",
        precio: 65000,
        img: "",
        hasStock: true,
        qty: 8,
        visible: true,
      },
      {
        id: uid("PRD"),
        nombre: "Girasol Tejido",
        sku: "KU-GI-002",
        precio: 45000,
        img: "",
        hasStock: true,
        qty: 14,
        visible: true,
      },
      {
        id: uid("PRD"),
        nombre: "Detalle Personalizado",
        sku: "KU-DE-010",
        precio: 90000,
        img: "",
        hasStock: false,
        qty: 0,
        visible: false,
      },
    ]);
  }

  if (!pedidos || !Array.isArray(pedidos) || pedidos.length === 0) {
    const cls = load(STORE_KEYS.clientes, []);
    const prs = load(STORE_KEYS.productos, []);

    save(STORE_KEYS.pedidos, [
      {
        id: uid("PED"),
        clienteId: cls[0]?.id,
        clienteNombre: cls[0]?.nombre || "Cliente",
        fecha: todayISO(),
        status: "pendiente",
        sena: 0,
        items: [
          {
            productoId: prs[0]?.id,
            nombre: prs[0]?.nombre || "Producto",
            qty: 1,
            precio: prs[0]?.precio || 0,
          },
          {
            productoId: prs[1]?.id,
            nombre: prs[1]?.nombre || "Producto",
            qty: 2,
            precio: prs[1]?.precio || 0,
          },
        ],
        nota: "Entrega por la tarde",
        canal: "web",
      },
      {
        id: uid("PED"),
        clienteId: cls[1]?.id,
        clienteNombre: cls[1]?.nombre || "Cliente",
        fecha: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
        status: "en_proceso",
        sena: 0,
        items: [
          {
            productoId: prs[1]?.id,
            nombre: prs[1]?.nombre || "Producto",
            qty: 1,
            precio: prs[1]?.precio || 0,
          },
        ],
        nota: "",
        canal: "whatsapp",
      },
    ]);
  }
}

function resetDemo() {
  localStorage.removeItem(STORE_KEYS.pedidos);
  localStorage.removeItem(STORE_KEYS.productos);
  localStorage.removeItem(STORE_KEYS.clientes);

  seedIfEmpty();
}

function normalizePedidos(pedidos) {
  return (Array.isArray(pedidos) ? pedidos : []).map((p) => ({
    ...p,
    sena: clampMin0(p?.sena),
  }));
}

function uid(prefix = "ID") {
  return `${prefix}-${Math.random().toString(16).slice(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function toInt(n) {
  const x = Number(n);
  return Number.isFinite(x) ? Math.trunc(x) : 0;
}

function clampMin0(n) {
  return Math.max(toInt(n), 0);
}