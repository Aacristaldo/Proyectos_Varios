/* ===== Estado y utilidades ===== */
const CART_KEY = 'carritoKuami';
const PHONE_WA = '595984024413';

const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');
const setCart = (c) => localStorage.setItem(CART_KEY, JSON.stringify(c));
const formatGs = (n) => 'Gs. ' + (n || 0).toLocaleString('es-PY');

const els = {
  body: document.getElementById('cartBody'),
  empty: document.getElementById('empty'),
  count: document.getElementById('count'),
  subtotal: document.getElementById('subtotal'),
  ship: document.getElementById('ship'),
  total: document.getElementById('total'),
  shippingSel: document.getElementById('shipping'),
  notes: document.getElementById('notes'),
  waBtn: document.getElementById('waBtn'),
  clearBtn: document.getElementById('clearBtn')
};

/* ===== Helpers para promo ===== */
function calcLine(item) {
  const qty = Math.max(1, parseInt(item.qty, 10) || 1);
  const unit = Math.max(0, parseInt(item.price, 10) || 0); // unitario
  const comboPrice = Math.max(0, parseInt(item.comboPrice, 10) || 0);

  // Promo fotos (combo 25)
  if (item.mode === 'promo' && comboPrice > 0) {
    const combos = Math.floor(qty / 25);
    const resto = qty % 25;
    const total = (combos * comboPrice) + (resto * unit);
    const detail = `${combos} combo(s) de 25 + ${resto} unitarias`;
    return { qty, unit, comboPrice, combos, resto, total, detail };
  }

  // Unitario normal
  const total = qty * unit;
  const detail = item.mode ? `${qty} unitarias` : '';
  return { qty, unit, comboPrice: 0, combos: 0, resto: qty, total, detail };
}

function render() {
  const cart = getCart();
  els.body.innerHTML = '';

  let sub = 0;

  cart.forEach(item => {
    const row = document.createElement('tr');
    const line = calcLine(item);
    sub += line.total;

    const detailHtml = line.detail
      ? `<div class="small text-secondary">${line.detail}</div>`
      : '';

    row.innerHTML = `
      <td><img class="thumb" src="${item.img}" alt="${item.name}"></td>
      <td class="fw-semibold">
        ${item.name}
        ${detailHtml}
      </td>
      <td class="text-end">${formatGs(line.unit)}</td>
      <td class="text-center">
        <input type="number"
               class="form-control form-control-sm qty"
               data-id="${item.id}"
               value="${line.qty}"
               min="1">
      </td>
      <td class="text-end">${formatGs(line.total)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-danger rm" data-id="${item.id}" title="Quitar">
          <i class="bi bi-x-lg"></i>
        </button>
      </td>
    `;

    els.body.appendChild(row);
  });

  const ship = parseInt(els.shippingSel.value, 10) || 0;
  els.subtotal.textContent = formatGs(sub);
  els.ship.textContent = formatGs(ship);
  els.total.textContent = formatGs(sub + ship);

  const totalQty = cart.reduce((a, i) => a + (parseInt(i.qty, 10) || 0), 0);
  els.count.textContent = totalQty;

  const empty = cart.length === 0;
  document.getElementById('cartTable').classList.toggle('d-none', empty);
  els.empty.classList.toggle('d-none', !empty);

  // setea href por si querés; el click real abre modal
  buildWA();
}

/* ===== Cambiar cantidad ===== */
document.addEventListener('input', (e) => {
  if (!e.target.classList.contains('qty')) return;

  const id = e.target.dataset.id;
  let val = parseInt(e.target.value, 10);

  if (!Number.isFinite(val) || val < 1) {
    val = 1;
    e.target.value = 1;
  }

  const cart = getCart();
  const it = cart.find(i => i.id === id);

  if (it) {
    it.qty = val;
    setCart(cart);
    render();
  }
});

/* ===== Quitar item ===== */
document.addEventListener('click', (e) => {
  const rmBtn = e.target.closest('.rm');
  if (!rmBtn) return;

  const id = rmBtn.dataset.id;
  const cart = getCart().filter(i => i.id !== id);
  setCart(cart);
  render();
});

/* ===== Envío ===== */
els.shippingSel.addEventListener('change', render);

/* ===== Vaciar ===== */
els.clearBtn.addEventListener('click', () => {
  if (confirm('¿Vaciar el carrito?')) {
    localStorage.setItem(CART_KEY, '[]');
    render();
  }
});

/* ===== WhatsApp (arma href; el click lo interceptamos abajo) ===== */
function buildWA() {
  const cart = getCart();

  if (cart.length === 0) {
    els.waBtn.removeAttribute('href');
    els.waBtn.classList.add('disabled');
    return;
  }

  els.waBtn.classList.remove('disabled');

  const ship = parseInt(els.shippingSel.value, 10) || 0;
  const sub = cart.reduce((a, i) => a + calcLine(i).total, 0);
  const tot = sub + ship;

  const lines = [];
  lines.push('Hola, quiero hacer este pedido:');

  cart.forEach(i => {
    const line = calcLine(i);
    const det = line.detail ? ` (${line.detail})` : '';
    lines.push(`• ${i.name} x${line.qty}${det} — ${formatGs(line.total)}`);
  });

  lines.push(`Subtotal: ${formatGs(sub)}`);
  lines.push(`Envío: ${formatGs(ship)}`);
  lines.push(`Total: ${formatGs(tot)}`);

  const notes = (els.notes.value || '').trim();
  if (notes) lines.push(`Notas: ${notes}`);

  const msg = encodeURIComponent(lines.join('\n'));
  els.waBtn.href = `https://wa.me/${PHONE_WA}?text=${msg}`;
}

/* ===== Año footer + init ===== */
document.getElementById('yy').textContent = new Date().getFullYear();
render();

/* ==========================
   Checkout -> modal -> pedido -> WhatsApp + Captcha Canvas
   Requisitos:
   - Código: 10 alfanumérico + "-" + cédula (solo números)
   - Modal final: mensaje de gracias + guardar código (NO mostrarlo gigante)
   ========================== */
let lastGeneratedLink = '';

/* ===== Código pedido aleatorio ===== */
function randomOrderCode10() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin O/0/I/1
  let out = '';
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function buildOrderCodeWithCedula(cedula) {
  const clean = String(cedula || '').replace(/\D/g, '');
  return `${randomOrderCode10()}-${clean || '0'}`;
}

/* ===== Captcha Canvas ===== */
let captchaText = '';

function randomCaptchaText(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function drawCaptcha(canvas, text) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(0, 0, w, h);

  // ruido (puntos)
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.25})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
  }

  // líneas
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = `rgba(0,0,0,${0.15 + Math.random() * 0.25})`;
    ctx.lineWidth = 1 + Math.random() * 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.random() * w, Math.random() * h);
    ctx.lineTo(Math.random() * w, Math.random() * h);
    ctx.stroke();
  }

  // texto con rotaciones
  const xStart = 14;
  const yBase = 36;
  ctx.font = 'bold 28px Arial';
  ctx.textBaseline = 'alphabetic';

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const x = xStart + i * 24;
    const y = yBase + (Math.random() * 6 - 3);
    const ang = (Math.random() * 0.5 - 0.25);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = `rgb(${40 + Math.random() * 80},${40 + Math.random() * 80},${40 + Math.random() * 80})`;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(0,0,0,.15)';
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
}

function refreshCaptcha() {
  const canvas = document.getElementById('captchaCanvas');
  if (!canvas) return;

  captchaText = randomCaptchaText(6);
  drawCaptcha(canvas, captchaText);

  const err = document.getElementById('ckCaptchaErr');
  if (err) err.classList.add('d-none');

  const input = document.getElementById('ckCaptchaA');
  if (input) input.value = '';
}

/* ===== Mensaje WhatsApp con datos cliente ===== */

function buildWAMessageWithCustomer(orderCode, customer) {
  const cart = getCart();
  const ship = parseInt(els.shippingSel.value, 10) || 0;

  const sub = cart.reduce((acc, it) => acc + calcLine(it).total, 0);
  const tot = sub + ship;

  const lines = [];

  // ✅ Encabezado como pediste
  lines.push(`Hola soy ${customer.nombre} ${customer.apellido} He realizado mi pedido en su Pagina CN°:${orderCode}`);
  lines.push('');

  lines.push('');
  lines.push('Detalle del pedido:');

  cart.forEach(it => {
    const line = calcLine(it);
    const det = line.detail ? ` (${line.detail})` : '';
    lines.push(`• ${it.name} x${line.qty}${det} — ${formatGs(line.total)}`);
  });

  lines.push(`Subtotal: ${formatGs(sub)}`);
  lines.push(`Envío: ${formatGs(ship)}`);
  lines.push(`Total: ${formatGs(tot)}`);

  const notes = (els.notes.value || '').trim();
  if (notes) {
    lines.push('');
    lines.push(`Notas: ${notes}`);
  }

  return lines.join('\n');
}



/* ===== Checkout DOM ===== */
document.addEventListener('DOMContentLoaded', () => {
  const modalCheckoutEl = document.getElementById('modalCheckout');
  const modalOkEl = document.getElementById('modalPedidoOk');
  if (!modalCheckoutEl || !modalOkEl) return;

  const modalCheckout = new bootstrap.Modal(modalCheckoutEl);
  const modalOk = new bootstrap.Modal(modalOkEl);

  const f = document.getElementById('checkoutForm');
  const ckNombre = document.getElementById('ckNombre');
  const ckApellido = document.getElementById('ckApellido');
  const ckTelefono = document.getElementById('ckTelefono');
  const ckCedula = document.getElementById('ckCedula');
  const ckCorreo = document.getElementById('ckCorreo');
  const ckFactura = document.getElementById('ckFactura');
  const facturaBox = document.getElementById('facturaBox');
  const ckRuc = document.getElementById('ckRuc');
  const ckRazon = document.getElementById('ckRazon');

  const aEl = document.getElementById('ckCaptchaA');
  const capErr = document.getElementById('ckCaptchaErr');

  // Modal OK: texto + input con código + copiar
  const pedidoOkMsg = document.getElementById('pedidoOkMsg');
  const pedidoCodigoEl = document.getElementById('pedidoCodigo'); // input readonly
  const btnCopiarCodigo = document.getElementById('btnCopiarCodigo');
  const btnAbrirWA = document.getElementById('btnAbrirWhatsApp');

  const btnRef = document.getElementById('ckCaptchaRefresh');
  if (btnRef) btnRef.addEventListener('click', refreshCaptcha);

  // Copiar código
  if (btnCopiarCodigo && pedidoCodigoEl) {
    btnCopiarCodigo.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pedidoCodigoEl.value || '');
        btnCopiarCodigo.textContent = 'Copiado';
        setTimeout(() => (btnCopiarCodigo.textContent = 'Copiar'), 1200);
      } catch (e) {
        pedidoCodigoEl.select();
        document.execCommand('copy');
        btnCopiarCodigo.textContent = 'Copiado';
        setTimeout(() => (btnCopiarCodigo.textContent = 'Copiar'), 1200);
      }
    });
  }

  let rucTouched = false;
  let razonTouched = false;

  function resetCheckoutForm() {
    f.classList.remove('was-validated');

    ckNombre.value = '';
    ckApellido.value = '';
    ckTelefono.value = '';
    ckCedula.value = '';
    ckCorreo.value = '';

    ckFactura.checked = false;
    facturaBox.classList.add('d-none');
    ckRuc.value = '';
    ckRazon.value = '';

    rucTouched = false;
    razonTouched = false;

    refreshCaptcha();
  }

  function refreshFacturaDefaultsIfNeeded() {
    if (!ckFactura.checked) return;

    if (!rucTouched) ckRuc.value = (ckCedula.value || '').trim();
    if (!razonTouched) ckRazon.value = `${(ckNombre.value || '').trim()} ${(ckApellido.value || '').trim()}`.trim();
  }

  ckRuc.addEventListener('input', () => rucTouched = true);
  ckRazon.addEventListener('input', () => razonTouched = true);

  ckCedula.addEventListener('input', refreshFacturaDefaultsIfNeeded);
  ckNombre.addEventListener('input', refreshFacturaDefaultsIfNeeded);
  ckApellido.addEventListener('input', refreshFacturaDefaultsIfNeeded);

  ckFactura.addEventListener('change', () => {
    const on = ckFactura.checked;
    facturaBox.classList.toggle('d-none', !on);
    if (on) refreshFacturaDefaultsIfNeeded();
  });

  // Interceptar botón WhatsApp -> abrir modal checkout
  els.waBtn.addEventListener('click', (ev) => {
    const cart = getCart();
    if (cart.length === 0) return;
    ev.preventDefault();

    resetCheckoutForm();
    modalCheckout.show();
  });

  // Submit del checkout
  f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();

    if (capErr) capErr.classList.add('d-none');

    if (!f.checkValidity()) {
      f.classList.add('was-validated');
      return;
    }

    // Captcha Canvas
    const userCaptcha = (aEl.value || '').trim().toUpperCase();
    if (!userCaptcha || userCaptcha !== captchaText.toUpperCase()) {
      if (capErr) capErr.classList.remove('d-none');
      refreshCaptcha();
      return;
    }

    // Datos cliente
    const customer = {
      nombre: ckNombre.value.trim(),
      apellido: ckApellido.value.trim(),
      telefono: ckTelefono.value.trim(),
      cedula: ckCedula.value.trim(),
      correo: ckCorreo.value.trim(),
      factura: ckFactura.checked,
      ruc: (ckRuc.value || '').trim() || ckCedula.value.trim(),
      razon: (ckRazon.value || '').trim() || `${ckNombre.value.trim()} ${ckApellido.value.trim()}`.trim()
    };

    // Código pedido aleatorio + cédula
    const orderCode = buildOrderCodeWithCedula(customer.cedula);

    // Texto del modal final
    if (pedidoOkMsg) {
      pedidoOkMsg.innerHTML = `
        <div class="fw-semibold">Pedido generado, muchas gracias!</div>
        <div class="text-secondary mt-1">Nos pondremos en contacto con usted.</div>
        <div class="mt-3">Por favor guarde este código para consultar en la web sobre el estado de su pedido:</div>
      `;
    }

    // Guardar código (en input para copiar)
    if (pedidoCodigoEl) pedidoCodigoEl.value = orderCode;

    // Armar WhatsApp
    const msg = buildWAMessageWithCustomer(orderCode, customer);
    lastGeneratedLink = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(msg)}`;

    modalCheckout.hide();
    modalOk.show();
  });

  // Abrir WhatsApp desde modal OK
  btnAbrirWA.addEventListener('click', () => {
    if (!lastGeneratedLink) return;
    window.open(lastGeneratedLink, '_blank', 'noopener,noreferrer');
    modalOk.hide();
  });

  // Cada vez que se muestra el modal checkout, refrescar captcha
  modalCheckoutEl.addEventListener('shown.bs.modal', () => {
    refreshCaptcha();
  });
});
