/* ==========================
   Datos extra de productos
   ========================== */
const extraProducts = [
  {
    t: 'Foto 5×7',
    cat: 'fotos',
    p: '3.000',
    unit: 3000,
    combo: 25000,
    isPhotoCalc: true,
    img: 'assets/productos/img13.jpg',
    desc: 'Fotos impresas en tamaño 5×7 cm. Ideales para recuerdos, regalos, detalles decorativos y pedidos personalizados.'
  },
  {
    t: 'Fotos 7×9',
    cat: 'fotos',
    p: '5.000',
    unit: 5000,
    combo: 50000,
    isPhotoCalc: true,
    img: 'assets/productos/img15.jpg',
    desc: 'Fotos impresas en tamaño 7×9 cm con mejor presencia visual. Excelente opción para regalos y recuerdos especiales.'
  },
  {
    t: 'Mini bouquet',
    cat: 'ramos',
    p: '75.000',
    img: 'assets/productos/img04.jpg',
    desc: 'Bouquet compacto, delicado y elegante. Perfecto para regalos sutiles pero con mucho encanto.'
  },
  {
    t: 'Ramo clásico',
    cat: 'ramos',
    p: '110.000',
    img: 'assets/productos/img03.jpg',
    desc: 'Ramo clásico con diseño armonioso y acabado artesanal. Ideal para cumpleaños, aniversarios y ocasiones especiales.'
  },
  {
    t: 'Set foto y corazón',
    cat: 'fotos personalizados',
    p: '85.000',
    img: 'assets/productos/img05.jpg',
    desc: 'Set decorativo con foto y detalle en forma de corazón. Una opción tierna y personalizada para regalar.'
  },
  {
    t: 'Ramo premium',
    cat: 'ramos personalizados',
    p: '190.000',
    img: 'assets/productos/img06.jpg',
    desc: 'Ramo premium con presencia más elegante, ideal para regalos importantes y pedidos personalizados de mayor impacto.'
  },
  {
    t: 'Fotos con colgantes',
    cat: 'fotos personalizados',
    p: '45.000',
    img: 'assets/productos/img07.jpg',
    desc: 'Fotos decoradas con colgantes y presentación especial. Perfectas para detalles únicos y creativos.'
  },
  {
    t: 'Caja corazones',
    cat: 'personalizados',
    p: '150.000',
    img: 'assets/productos/img08.jpg',
    desc: 'Caja temática con diseño romántico y presentación llamativa. Ideal para sorprender con un detalle inolvidable.'
  },
  {
    t: 'Cuadros',
    cat: 'personalizados',
    p: '130.000',
    img: 'assets/productos/img09.jpg',
    desc: 'Cuadros personalizados decorativos, ideales para regalar o ambientar espacios con recuerdos especiales.'
  },
  {
    t: 'Cajitas sorpresas',
    cat: 'personalizados',
    p: '140.000',
    img: 'assets/productos/img10.jpg',
    desc: 'Cajitas sorpresa con presentación creativa y personalizada. Muy lindas para cumpleaños, aniversarios y fechas importantes.'
  },
  {
    t: 'Calendarios',
    cat: 'personalizados',
    p: '80.000',
    img: 'assets/productos/img11.jpg',
    desc: 'Calendarios personalizados con fotos y temáticas especiales. Útiles, bonitos y perfectos como recuerdo.'
  },
  {
    t: 'Cajas y flores',
    cat: 'fotos personalizados',
    p: '95.000',
    img: 'assets/productos/img12.jpg',
    desc: 'Combinación de caja decorativa con flores y detalles personalizados. Una opción versátil y muy llamativa.'
  }
];

/* ==========================
   Carrito
   ========================== */
const CART_KEY = 'carritoKuami';

const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
};

const setCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

const formatGs = (n) => `Gs. ${(n || 0).toLocaleString('es-PY')}`;

const updateBadge = () => {
  const totalQty = getCart().reduce((acc, item) => acc + (parseInt(item.qty, 10) || 0), 0);
  const badge = document.getElementById('cartCount');
  if (badge) badge.textContent = totalQty;
};

const showToast = (msg = 'Agregado al carrito') => {
  const toastEl = document.getElementById('addToast');
  const toastMsg = document.getElementById('toastMsg');

  if (!toastEl || !toastMsg) return;

  toastMsg.textContent = msg;
  const toast = new bootstrap.Toast(toastEl, { delay: 1600 });
  toast.show();
};

const addToCart = (item) => {
  const cart = getCart();
  const addQty = Math.max(1, parseInt(item.qty, 10) || 1);
  const variantKey = item.variantKey || '';

  const found = cart.find(p => p.id === item.id && (p.variantKey || '') === variantKey);

  if (found) {
    found.qty += addQty;
    if (typeof item.totalLine === 'number') found.totalLine = (found.totalLine || 0) + item.totalLine;
    if (item.detail) found.detail = item.detail;
    if (item.mode) found.mode = item.mode;
    if (item.comboPrice) found.comboPrice = item.comboPrice;
  } else {
    cart.push({
      ...item,
      qty: addQty,
      variantKey
    });
  }

  setCart(cart);
  updateBadge();
  showToast(`${item.name} agregado`);
};

const parsePrice = (value) => parseInt(String(value || '').replace(/\D/g, ''), 10) || 0;

const normalize = (str) =>
  String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

/* ==========================
   Render productos extra
   ========================== */
const renderExtraProducts = () => {
  const grid = document.getElementById('gridProductos');
  if (!grid) return;

  extraProducts.forEach((item, index) => {
    const priceNum = parsePrice(item.p);
    const img = item.img || 'assets/noimg.jpg';
    const id = `p_extra_${index}`;

    const col = document.createElement('div');
    col.className = 'col-6 col-md-4 col-lg-3 product';
    col.dataset.cat = item.cat;

    col.innerHTML = `
      <div class="card product-card rounded-4 h-100">
        <img src="${img}" alt="${item.t}" loading="lazy" class="w-100">
        <div class="card-body">
          <h6 class="mb-1">${item.t}</h6>
          <div class="small text-secondary text-truncate">${item.cat}</div>

          <div class="d-flex justify-content-between align-items-center mt-2 gap-1">
            <span class="price">Gs. ${item.p}</span>

            <div class="d-flex gap-1">
              ${
                item.isPhotoCalc
                  ? `
                    <button
                      class="btn btn-sm btn-outline-primary btn-foto-calc"
                      data-bs-toggle="modal"
                      data-bs-target="#modalFotoCalc"
                      data-id="${id}"
                      data-name="${item.t}"
                      data-unit="${item.unit ?? priceNum}"
                      data-combo="${item.combo || 0}"
                      data-img="${img}">
                      Calcular
                    </button>
                  `
                  : `
                    <button
                      class="btn btn-sm btn-outline-primary btn-add"
                      data-id="${id}"
                      data-name="${item.t}"
                      data-price="${priceNum}"
                      data-img="${img}">
                      Agregar
                    </button>
                  `
              }

              <button
                class="btn btn-sm btn-pri"
                data-bs-toggle="modal"
                data-bs-target="#modalImg"
                data-id="${id}"
                data-img="${img}"
                data-title="${item.t}"
                data-price="${priceNum}"
                data-category="${item.cat}"
                data-desc="${item.desc || 'Producto personalizado ideal para regalar en momentos especiales.'}">
                Ver
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    grid.appendChild(col);
  });
};

/* ==========================
   Navbar scrolled
   ========================== */
const initNavbarScroll = () => {
  const nav = document.querySelector('.navbar');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  };

  onScroll();
  document.addEventListener('scroll', onScroll);
};

/* ==========================
   Modal producto
   ========================== */
const initProductModal = () => {
  const modal = document.getElementById('modalImg');
  if (!modal) return;

  const titleEl = document.getElementById('productModalTitle');
  const imgEl = document.getElementById('productModalImg');
  const catEl = document.getElementById('productModalCategory');
  const priceEl = document.getElementById('productModalPrice');
  const descEl = document.getElementById('productModalDesc');
  const addBtn = document.getElementById('productModalAddBtn');
  const waBtn = document.getElementById('productModalWaBtn');

  modal.addEventListener('show.bs.modal', (e) => {
    const trigger = e.relatedTarget;
    if (!trigger) return;

    const id = trigger.getAttribute('data-id') || '';
    const title = trigger.getAttribute('data-title') || 'Producto';
    const img = trigger.getAttribute('data-img') || '';
    const price = parseInt(trigger.getAttribute('data-price') || '0', 10) || 0;
    const category = trigger.getAttribute('data-category') || 'Producto personalizado';
    const desc = trigger.getAttribute('data-desc') || 'Producto personalizado ideal para regalar en momentos especiales.';

    if (titleEl) titleEl.textContent = title;
    if (imgEl) {
      imgEl.src = img;
      imgEl.alt = title;
    }
    if (catEl) catEl.textContent = category;
    if (priceEl) priceEl.textContent = formatGs(price);
    if (descEl) descEl.textContent = desc;

    if (addBtn) {
      addBtn.dataset.id = id;
      addBtn.dataset.name = title;
      addBtn.dataset.price = price;
      addBtn.dataset.img = img;
    }

    if (waBtn) {
      const msg = encodeURIComponent(`Hola, quiero pedir: ${title} - ${formatGs(price)}`);
      waBtn.href = `https://wa.me/595984024413?text=${msg}`;
    }
  });

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const id = addBtn.dataset.id || '';
      const name = addBtn.dataset.name || 'Producto';
      const price = parseInt(addBtn.dataset.price || '0', 10) || 0;
      const img = addBtn.dataset.img || '';

      addToCart({
        id,
        name,
        price,
        img,
        qty: 1,
        totalLine: price
      });

      const modalInstance = bootstrap.Modal.getInstance(modal);
      if (modalInstance) modalInstance.hide();
    });
  }
};

/* ==========================
   Validación formulario
   ========================== */
const initFormValidation = () => {
  const form = document.querySelector('.needs-validation');
  if (!form) return;

  form.addEventListener('submit', (ev) => {
    if (!form.checkValidity()) {
      ev.preventDefault();
      ev.stopPropagation();
    }

    form.classList.add('was-validated');
  });
};

/* ==========================
   Countdown
   ========================== */
const initCountdown = () => {
  const out = document.getElementById('countdown');
  if (!out) return;

  const end = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate() + 7,
    23, 59, 59
  );

  const tick = () => {
    const seconds = Math.max(0, Math.floor((end - new Date()) / 1000));
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    out.textContent =
      `${String(d).padStart(2, '0')}d:` +
      `${String(h).padStart(2, '0')}h:` +
      `${String(m).padStart(2, '0')}m:` +
      `${String(s).padStart(2, '0')}s`;
  };

  tick();
  setInterval(tick, 1000);
};

const initFooterYear = () => {
  const yy = document.getElementById('yy');
  if (yy) yy.textContent = new Date().getFullYear();
};

/* ==========================
   Filtros + búsqueda
   ========================== */
const initProductFiltersAndSearch = () => {
  const filterButtons = document.querySelectorAll('.filter-pill');
  const searchInput = document.getElementById('searchProductos');

  let currentFilter = 'all';
  let currentSearch = '';

  const applyFilters = () => {
    const cards = document.querySelectorAll('#gridProductos .product');

    cards.forEach((card) => {
      const cat = normalize(card.dataset.cat || '');
      const text = normalize(card.textContent || '');

      const matchesFilter = currentFilter === 'all' || cat.includes(normalize(currentFilter));
      const matchesSearch = !currentSearch || text.includes(normalize(currentSearch));

      card.classList.toggle('d-none', !(matchesFilter && matchesSearch));
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      currentFilter = btn.dataset.filter || 'all';
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value || '';
      applyFilters();
    });
  }

  applyFilters();
};

/* ==========================
   Nav activo por sección
   ========================== */
const initActiveNavLinks = () => {
  const navLinks = [...document.querySelectorAll('.navbar .nav-link[href^="#"]')];
  const sections = [...document.querySelectorAll('section[id], header[id]')];

  if (!navLinks.length || !sections.length) return;

  const setActiveLink = () => {
    let currentId = '';

    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      const height = section.offsetHeight;

      if (window.scrollY >= top && window.scrollY < top + height) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  };

  setActiveLink();
  window.addEventListener('scroll', setActiveLink);
};

/* ==========================
   Delegación carrito
   ========================== */
const initAddToCartDelegation = () => {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add');
    if (!btn) return;

    const price = parseInt(btn.dataset.price, 10) || 0;

    addToCart({
      id: btn.dataset.id,
      name: btn.dataset.name,
      price,
      img: btn.dataset.img,
      qty: 1,
      totalLine: price
    });
  });
};

/* ==========================
   Modal calculadora fotos
   ========================== */
const initPhotoCalcModal = () => {
  const fotoCalc = document.getElementById('modalFotoCalc');
  if (!fotoCalc) return;

  const calcState = {
    id: '',
    name: '',
    unit: 0,
    combo: 0,
    img: '',
    qty: 1,
    mode: 'unit',
    computed: null
  };

  const elQty = document.getElementById('fotoCalcQty');
  const elDetalle = document.getElementById('fotoCalcDetalle');
  const elTotal = document.getElementById('fotoCalcTotal');
  const promoBox = document.getElementById('promoBox');
  const rYes = document.getElementById('promoYes');
  const rNo = document.getElementById('promoNo');
  const btnAdd = document.getElementById('fotoCalcAdd');
  const titleEl = document.getElementById('fotoCalcTitle');
  const metaEl = document.getElementById('fotoCalcMeta');
  const imgEl = document.getElementById('fotoCalcImg');

  const renderFotoCalc = () => {
    const qty = Math.max(1, parseInt(calcState.qty, 10) || 1);
    const unit = Math.max(0, parseInt(calcState.unit, 10) || 0);
    const combo = Math.max(0, parseInt(calcState.combo, 10) || 0);

    const hasPromo = qty >= 25;
    promoBox?.classList.toggle('d-none', !hasPromo);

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

    if (elDetalle) {
      elDetalle.textContent =
        calcState.mode === 'promo'
          ? `${combos} combo(s) de 25 + ${resto} unitarias`
          : `${qty} unitarias`;
    }

    if (elTotal) {
      elTotal.textContent = formatGs(total);
    }

    calcState.computed = {
      qty,
      unit,
      comboPrice,
      combos,
      resto,
      total,
      mode: calcState.mode
    };
  };

  fotoCalc.addEventListener('show.bs.modal', (e) => {
    const trigger = e.relatedTarget;
    if (!trigger) return;

    calcState.id = trigger.getAttribute('data-id') || '';
    calcState.name = trigger.getAttribute('data-name') || 'Fotos';
    calcState.unit = parseInt(trigger.getAttribute('data-unit') || '0', 10) || 0;
    calcState.combo = parseInt(trigger.getAttribute('data-combo') || '0', 10) || 0;
    calcState.img = trigger.getAttribute('data-img') || '';
    calcState.qty = 1;
    calcState.mode = 'unit';
    calcState.computed = null;

    if (titleEl) titleEl.textContent = calcState.name;

    if (metaEl) {
      const comboText = calcState.combo > 0 ? ` • Combo 25: ${formatGs(calcState.combo)}` : '';
      metaEl.textContent = `${formatGs(calcState.unit)} c/u${comboText}`;
    }

    if (imgEl) {
      imgEl.src = calcState.img;
      imgEl.alt = calcState.name;
    }

    if (elQty) elQty.value = 1;
    if (rNo) rNo.checked = true;
    if (rYes) rYes.checked = false;

    renderFotoCalc();
  });

  if (elQty) {
    const updateQty = (ev) => {
      calcState.qty = ev.target.value;
      renderFotoCalc();
    };

    elQty.addEventListener('input', updateQty);
    elQty.addEventListener('change', updateQty);
  }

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

  if (btnAdd) {
    btnAdd.addEventListener('click', () => {
      const c = calcState.computed || {
        qty: 1,
        unit: calcState.unit,
        comboPrice: calcState.combo || (calcState.unit * 25),
        combos: 0,
        resto: 1,
        total: calcState.unit,
        mode: 'unit'
      };

      const detail =
        c.mode === 'promo'
          ? `${c.combos} combo(s) de 25 + ${c.resto} unitarias`
          : `${c.qty} unitarias`;

      addToCart({
        id: calcState.id,
        name: calcState.name,
        img: calcState.img,
        qty: c.qty,
        price: c.unit,
        totalLine: c.total,
        mode: c.mode,
        comboPrice: c.comboPrice,
        detail,
        variantKey: `${calcState.id}-${c.mode}`
      });

      const modalInstance = bootstrap.Modal.getInstance(fotoCalc);
      if (modalInstance) modalInstance.hide();
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  renderExtraProducts();
  updateBadge();

  initNavbarScroll();
  initProductModal();
  initFormValidation();
  initCountdown();
  initFooterYear();
  initProductFiltersAndSearch();
  initActiveNavLinks();
  initAddToCartDelegation();
  initPhotoCalcModal();
});