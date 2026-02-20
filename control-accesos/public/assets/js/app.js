const menuItems = document.querySelectorAll(".menu-item");
const modules = document.querySelectorAll(".module");

menuItems.forEach((item) => {
  item.addEventListener("click", () => {
    const target = item.getAttribute("data-target");

    menuItems.forEach((m) => m.classList.remove("active"));
    item.classList.add("active");

    modules.forEach((mod) => {
      mod.id === target ? mod.classList.add("active") : mod.classList.remove("active");
    });
  });
});

async function registrarIngreso(payload) {
  const res = await fetch("../app/api/ingresos.create.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.message || "Error");
  return data.data;
}

document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector(".app");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const KEY = "inpet_sidebar_collapsed";

  if (!app || !sidebarToggle) return;

  // Estado inicial
  if (localStorage.getItem(KEY) === "1") {
    app.classList.add("sidebar-collapsed");
  }

  // Un solo click handler
  sidebarToggle.addEventListener("click", () => {
    app.classList.toggle("sidebar-collapsed");
    localStorage.setItem(KEY, app.classList.contains("sidebar-collapsed") ? "1" : "0");
  });
});
