const WA_PHONE = "595986511406";

function waLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${WA_PHONE}?text=${text}`;
}

function setWaLinks() {
  const baseMsg = "Hola ForyouSoft, quiero pedir presupuesto para una página web. Te envío detalles e imágenes.";
  const ids = ["waHero", "waSide", "waFooter", "waFloat", "waLogin"];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.href = waLink(baseMsg);
    el.target = "_blank";
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/** Modal Bootstrap */
const loginModalEl = document.getElementById("loginModal");
const loginModal = loginModalEl ? new bootstrap.Modal(loginModalEl) : null;

["openLogin", "openLogin2", "openLogin3", "openLogin4", "openLoginCard"].forEach(id => {
  const btn = document.getElementById(id);
  if (btn && loginModal) btn.addEventListener("click", () => loginModal.show());
});

/** Form Presupuesto -> WhatsApp */
const quoteForm = document.getElementById("quoteForm");
if (quoteForm) {
  quoteForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(quoteForm);
    const nombre = (fd.get("nombre") || "").toString().trim();
    const telefono = (fd.get("telefono") || "").toString().trim();
    const tipo = (fd.get("tipo") || "").toString().trim();
    const mensaje = (fd.get("mensaje") || "").toString().trim();

    const text =
`Hola ForyouSoft, quiero pedir presupuesto.

Nombre: ${nombre}
Mi WhatsApp: ${telefono}
Necesito: ${tipo}

Detalle:
${mensaje}

(Adjunto imágenes por este chat)`;

    window.open(waLink(text), "_blank");
  });
}

/** Login demo + Dashboard */
const loginForm = document.getElementById("loginForm");
const dashboard = document.getElementById("dashboard");

function showDashboard() {
  if (!dashboard) return;
  dashboard.hidden = false;
  dashboard.scrollIntoView({ behavior: "smooth", block: "start" });
}

function hideDashboard() {
  if (!dashboard) return;
  dashboard.hidden = true;
}

function isLogged() {
  return localStorage.getItem("foryousoft_logged") === "1";
}
function setLogged(v) {
  localStorage.setItem("foryousoft_logged", v ? "1" : "0");
}

if (isLogged()) showDashboard();

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = loginForm.email.value.trim().toLowerCase();
    const pass = loginForm.password.value.trim();

    if (email === "cliente@demo.com" && pass === "123456") {
      setLogged(true);
      if (loginModal) loginModal.hide();
      showDashboard();
      return;
    }
    alert("Credenciales inválidas (demo). Usá: cliente@demo.com / 123456");
  });
}

const logout = document.getElementById("logout");
if (logout) {
  logout.addEventListener("click", () => {
    setLogged(false);
    hideDashboard();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/** Acciones (demo) */
const changeForm = document.getElementById("changeForm");
if (changeForm) {
  changeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(changeForm);
    const titulo = (fd.get("titulo") || "").toString().trim();
    const detalle = (fd.get("detalle") || "").toString().trim();

    const text =
`Hola ForyouSoft, soy cliente y quiero solicitar un cambio.

Título: ${titulo}

Detalle:
${detalle}`;

    window.open(waLink(text), "_blank");
    changeForm.reset();
  });
}

const scheduleForm = document.getElementById("scheduleForm");
if (scheduleForm) {
  scheduleForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(scheduleForm);
    const fecha = fd.get("fecha");
    const hora = fd.get("hora");
    const canal = fd.get("canal");

    const text =
`Hola ForyouSoft, quiero agendar soporte.

Fecha: ${fecha}
Hora: ${hora}
Canal: ${canal}`;

    window.open(waLink(text), "_blank");
    scheduleForm.reset();
  });
}

const newTicket = document.getElementById("newTicket");
if (newTicket) {
  newTicket.addEventListener("click", () => {
    window.open(waLink("Hola ForyouSoft, necesito soporte. Te cuento el problema:"), "_blank");
  });
}

const newQuote = document.getElementById("newQuote");
if (newQuote) {
  newQuote.addEventListener("click", () => {
    window.open(waLink("Hola ForyouSoft, quiero una nueva cotización para agregar funciones / hacer una web desde 0. Detalle:"), "_blank");
  });
}

setWaLinks();


