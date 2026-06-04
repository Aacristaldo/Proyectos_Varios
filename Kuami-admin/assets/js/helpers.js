export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => [...document.querySelectorAll(selector)];

export function moneyGs(n) {
  return "Gs. " + Number(n || 0).toLocaleString("es-PY");
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function uid(prefix = "ID") {
  return `${prefix}-${Math.random().toString(16).slice(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;
}

export function toInt(n) {
  const x = Number(n);
  return Number.isFinite(x) ? Math.trunc(x) : 0;
}

export function clampMin0(n) {
  return Math.max(toInt(n), 0);
}

export function pedidoTotal(p) {
  return (p.items || []).reduce((acc, it) => {
    return acc + Number(it.precio || 0) * Number(it.qty || 0);
  }, 0);
}

export function pedidoSena(p) {
  return clampMin0(p?.sena);
}

export function pedidoFaltante(p) {
  return Math.max(toInt(pedidoTotal(p)) - toInt(pedidoSena(p)), 0);
}

export function statusBadge(status) {
  const map = {
    pendiente: { cls: "text-bg-warning", label: "Pendiente" },
    en_proceso: { cls: "text-bg-info", label: "En proceso" },
    listo: { cls: "text-bg-primary", label: "Listo" },
    entregado: { cls: "text-bg-success", label: "Entregado" },
    cancelado: { cls: "text-bg-danger", label: "Cancelado" },
  };

  const s = map[status] || {
    cls: "text-bg-secondary",
    label: status || "—",
  };

  return `<span class="badge ${s.cls}">${s.label}</span>`;
}

export function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function escapeAttr(s) {
  return escapeHtml(s).replaceAll("`", "&#096;");
}

export function downloadText(filename, text) {
  const blob = new Blob([text], {
    type: "text/plain;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = filename;

  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

export function toCSV(rows) {
  const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  return rows.map((r) => r.map(esc).join(",")).join("\n");
}