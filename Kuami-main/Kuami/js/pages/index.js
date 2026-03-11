/* ==========================
   Productos extra (3..12)
   ========================== */
const extra = [
  { t:'Foto 5×7', cat:'tejidos', p:'3.000', unit:3000, combo:25000, isPhotoCalc:true, img:'assets/productos/img13.jpg' },
  { t:'Fotos 7×9', cat:'tejidos', p:'5.000', unit:5000, combo:50000, isPhotoCalc:true, img:'assets/productos/img15.jpg' },


  
  { t:'Mini bouquet', cat:'ramos', p:'75.000', img:'assets/productos/img04.jpg' },
  { t:'Ramo clásico', cat:'ramos', p:'110.000', img:'assets/productos/img03.jpg' },
  { t:'Set foto y corazón', cat:'tejidos', p:'85.000', img:'assets/productos/img05.jpg' },
  { t:'Ramo premium', cat:'ramos personalizados', p:'190.000', img:'assets/productos/img06.jpg' },
  { t:'Fotos con Colgantes', cat:'tejidos', p:'45.000', img:'assets/productos/img07.jpg' },
  { t:'Caja Corazones', cat:'personalizados', p:'150.000', img:'assets/productos/img08.jpg' },
  { t:'Cuadros', cat:'personalizados', p:'130.000', img:'assets/productos/img09.jpg' },
  { t:'Cajitas sorpresas', cat:'personalizados', p:'140.000', img:'assets/productos/img10.jpg' },
  { t:'Calendarios', cat:'personalizados', p:'80.000', img:'assets/productos/img11.jpg' },
  { t:'Cajas y flores', cat:'tejidos', p:'95.000', img:'assets/productos/img12.jpg' }
];


document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('gridProductos');
  if (!grid) return;

  extra.forEach((e, i) => {
  const priceNum = parseInt((e.p || '').replace(/\D/g, ''), 10) || 0;
  const img = e.img || 'assets/noimg.jpg';
  const id = `p_extra_${i}`; // o un slug si querés

  const col = document.createElement('div');
  col.className = 'col-6 col-md-4 col-lg-3 product';
  col.dataset.cat = e.cat;

  col.innerHTML = `
    <div class="card product-card rounded-4">
      <img src="${img}" alt="${e.t}" loading="lazy" class="w-100">
      <div class="card-body">
        <h6 class="mb-1">${e.t}</h6>
        <div class="small text-secondary text-truncate">${e.cat}</div>

        <div class="d-flex justify-content-between align-items-center mt-2 gap-1">
          <span class="price">Gs. ${e.p}</span>

          <div class="d-flex gap-1">
            ${
              e.isPhotoCalc
              ? `
                <button class="btn btn-sm btn-outline-primary btn-foto-calc"
                        data-bs-toggle="modal" data-bs-target="#modalFotoCalc"
                        data-id="${id}"
                        data-name="${e.t}"
                        data-unit="${(e.unit ?? priceNum) || 0}"
                        data-combo="${e.combo || 0}"
                        data-img="${img}">
                  Calcular
                </button>
              `
              : `
                <button class="btn btn-sm btn-outline-primary btn-add"
                        data-id="${id}"
                        data-name="${e.t}"
                        data-price="${priceNum}"
                        data-img="${img}">
                  Agregar
                </button>
              `
            }

            <button class="btn btn-sm btn-pri"
                    data-bs-toggle="modal" data-bs-target="#modalImg"
                    data-img="${img}" data-title="${e.t}">
              Ver
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  grid.appendChild(col);
});

            });

/* ==========================
   Carrito (LocalStorage)
   ========================== */
const CART_KEY = 'carritoKuami';

const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');
const setCart = (c) => localStorage.setItem(CART_KEY, JSON.stringify(c));
const formatGs = (n) => 'Gs. ' + (n || 0).toLocaleString('es-PY');

const updateBadge = () => {
  const n = getCart().reduce((a, i) => a + (i.qty || 0), 0);
  const b = document.getElementById('cartCount');
  if (b) b.textContent = n;
};

const showToast = (msg = 'Agregado al carrito') => {
  const el = document.getElementById('addToast');
  const msgEl = document.getElementById('toastMsg');
  if (!el || !msgEl) return;

  msgEl.textContent = msg;
  const t = new bootstrap.Toast(el, { delay: 1500 });
  t.show();
};

const addToCart = (item) => {
  const cart = getCart();
  const found = cart.find(p => p.id === item.id && (p.variantKey || '') === (item.variantKey || ''));

  const addQty = Math.max(1, parseInt(item.qty, 10) || 1);

  if (found) {
    found.qty += addQty;

    // Si viene totalLine (promo), acumulá total también
    if (typeof item.totalLine === 'number') {
      found.totalLine = (found.totalLine || 0) + item.totalLine;
      found.detail = item.detail || found.detail;
    }
  } else {
    cart.push({ ...item, qty: addQty });
  }

  setCart(cart);
  updateBadge();
  showToast(`${item.name} agregado`);
};


/* ==========================
   Navbar shrink
   ========================== */
const nav = document.querySelector('.navbar');
const onScroll = () => {
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 8);
};
document.addEventListener('scroll', onScroll);
onScroll();

/* ==========================
   Filtros
   ========================== */
document.querySelectorAll('.filter-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const cat = btn.dataset.filter;
    document.querySelectorAll('#gridProductos .product').forEach(card => {
      const has = (card.dataset.cat || '').toLowerCase().includes(cat);
      card.classList.toggle('d-none', cat !== 'all' && !has);
    });
  });
});

/* ==========================
   Modal imagen
   ========================== */
const modal = document.getElementById('modalImg');
if (modal) {
  modal.addEventListener('show.bs.modal', e => {
    const b = e.relatedTarget;
    if (!b) return;

    const title = b.getAttribute('data-title') || 'Producto';
    const img = b.getAttribute('data-img') || '';

    modal.querySelector('.modal-title').textContent = title;

    const imgEl = modal.querySelector('img');
    imgEl.src = img;
    imgEl.alt = title;
  });
}

/* ==========================
   Validación formulario
   ========================== */
(() => {
  const form = document.querySelector('.needs-validation');
  if (!form) return;

  form.addEventListener('submit', (ev) => {
    if (!form.checkValidity()) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    form.classList.add('was-validated');
  }, false);
})();

/* ==========================
   Countdown 7 días
   ========================== */
const end = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  new Date().getDate() + 7,
  23, 59, 59
);

const out = document.getElementById('countdown');
if (out) {
  setInterval(() => {
    const s = Math.max(0, Math.floor((end - new Date()) / 1000));
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = s % 60;

    out.textContent = `${String(d).padStart(2, '0')}d:${String(h).padStart(2, '0')}h:${String(m).padStart(2, '0')}m:${String(ss).padStart(2, '0')}s`;
  }, 1000);
}

/* ==========================
   Año footer
   ========================== */
const yy = document.getElementById('yy');
if (yy) yy.textContent = new Date().getFullYear();

/* ==========================
   Delegación: Agregar carrito
   ========================== */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-add');
  if (!btn) return;

  const price = parseInt(btn.dataset.price, 10) || 0;

  addToCart({
    id: btn.dataset.id,
    name: btn.dataset.name,
    price,
    img: btn.dataset.img
  });
});




/* ==========================
   Inicializar badge
   ========================== */
document.addEventListener('DOMContentLoaded', updateBadge);

document.addEventListener('DOMContentLoaded', () => {
  /* ==========================
     Modal calculadora de fotos
     ========================== */
  const fotoCalc = document.getElementById('modalFotoCalc');
  if (!fotoCalc) return;

  const calcState = {
    id: '',
    name: '',
    unit: 0,
    combo: 0,
    img: '',
    qty: 1,
    mode: 'unit' // 'unit' o 'promo'
  };

  const elQty = document.getElementById('fotoCalcQty');
  const elDetalle = document.getElementById('fotoCalcDetalle');
  const elTotal = document.getElementById('fotoCalcTotal');
  const promoBox = document.getElementById('promoBox');
  const rYes = document.getElementById('promoYes');
  const rNo = document.getElementById('promoNo');

  const renderFotoCalc = () => {
    const qty = Math.max(1, parseInt(calcState.qty, 10) || 1);
    const unit = Math.max(0, parseInt(calcState.unit, 10) || 0);
    const combo = Math.max(0, parseInt(calcState.combo, 10) || 0);

    // Mostrar opciones promo si qty >= 25
    const hasPromo = qty >= 25;
    promoBox.classList.toggle('d-none', !hasPromo);

    // Si baja de 25, forzar unit y sincronizar radio
    if (!hasPromo) {
      calcState.mode = 'unit';
      if (rNo) rNo.checked = true;
      if (rYes) rYes.checked = false;
    }

    let combos = 0;
    let resto = qty;

    if (calcState.mode === 'promo') {
      combos = Math.floor(qty / 25);
      resto = qty % 25;
    }

    const comboPrice = combo > 0 ? combo : (unit * 25);
    const total = (combos * comboPrice) + (resto * unit);

    if (calcState.mode === 'promo') {
      elDetalle.textContent = `${combos} combo(s) de 25 + ${resto} unitarias`;
    } else {
      elDetalle.textContent = `${qty} unitarias`;
    }

    elTotal.textContent = formatGs(total);

    calcState._computed = { qty, unit, comboPrice, combos, resto, total, mode: calcState.mode };
  };

  // Cuando abre el modal
  fotoCalc.addEventListener('show.bs.modal', (e) => {
    const b = e.relatedTarget;
    if (!b) return;

    calcState.id = b.getAttribute('data-id') || '';
    calcState.name = b.getAttribute('data-name') || 'Fotos';
    calcState.unit = parseInt(b.getAttribute('data-unit') || '0', 10) || 0;
    calcState.combo = parseInt(b.getAttribute('data-combo') || '0', 10) || 0;
    calcState.img = b.getAttribute('data-img') || '';
    calcState.qty = 1;
    calcState.mode = 'unit';

    document.getElementById('fotoCalcTitle').textContent = calcState.name;

    const metaEl = document.getElementById('fotoCalcMeta');
    if (metaEl) {
      const metaCombo = calcState.combo > 0 ? ` • Combo 25: ${formatGs(calcState.combo)}` : '';
      metaEl.textContent = `${formatGs(calcState.unit)} c/u${metaCombo}`;
    }

    const imgEl = document.getElementById('fotoCalcImg');
    if (imgEl) {
      imgEl.src = calcState.img;
      imgEl.alt = calcState.name;
    }

    if (elQty) elQty.value = 1;

    // Radios default
    if (rNo) rNo.checked = true;
    if (rYes) rYes.checked = false;

    renderFotoCalc();
  });

  // Recalcular al cambiar cantidad (siempre)
  if (elQty) {
    elQty.addEventListener('input', (ev) => {
      calcState.qty = ev.target.value;
      renderFotoCalc();
    });
    elQty.addEventListener('change', (ev) => { // backup por si el navegador no dispara input en ciertos casos
      calcState.qty = ev.target.value;
      renderFotoCalc();
    });
  }

  // Cambiar modo promo/unit
  if (rYes) {
    rYes.addEventListener('change', () => {
      calcState.mode = 'promo';
      renderFotoCalc();
    });
  }
  if (rNo) {
    rNo.addEventListener('change', () => {
      calcState.mode = 'unit';
      renderFotoCalc();
    });
  }

  // Agregar al carrito
  const btnAdd = document.getElementById('fotoCalcAdd');
  if (btnAdd) {
    btnAdd.addEventListener('click', () => {
      const c = calcState._computed || {
        qty: 1,
        unit: calcState.unit,
        comboPrice: calcState.combo || (calcState.unit * 25),
        combos: 0,
        resto: 1,
        total: calcState.unit,
        mode: 'unit'
      };

      const detail = (c.mode === 'promo')
        ? `${c.combos} combo(s) de 25 + ${c.resto} unitarias`
        : `${c.qty} unitarias`;

      addToCart({
        id: calcState.id,
        name: calcState.name,
        img: calcState.img,

        qty: c.qty,
        price: c.unit,

        mode: c.mode,
        comboPrice: c.comboPrice,
        detail
      });

      const m = bootstrap.Modal.getInstance(document.getElementById('modalFotoCalc'));
      if (m) m.hide();
    });
  }
});
