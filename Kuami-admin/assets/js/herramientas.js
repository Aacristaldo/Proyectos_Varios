
  // =======================
  // Config / utilidades
  // =======================
  const DPI = 300;
  const MM_PER_IN = 25.4;
  const PX_PER_MM = DPI / MM_PER_IN;

  const SIZES = {
    "50x70":  { wmm:50,  hmm:70,  name:"5×7 cm",  photo:{mlr:5,  mt:6,  mb:12} },
    "60x80":  { wmm:60,  hmm:80,  name:"6×8 cm",  photo:{mlr:5.5,mt:6.5,mb:13} },
    "70x90":  { wmm:70,  hmm:90,  name:"7×9 cm",  photo:{mlr:6,  mt:7,  mb:16} },
    "90x110": { wmm:90,  hmm:110, name:"9×11 cm", photo:{mlr:7,  mt:8,  mb:18} }
  };

  function mm2px(mm){ return Math.round(mm * PX_PER_MM); }
  function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }

  function loadImageFromFile(file){
    return new Promise((resolve, reject)=>{
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = ()=> resolve({img, url});
      img.onerror = reject;
      img.src = url;
    });
  }

  function svgToImg(svgString){
    return new Promise((resolve, reject)=>{
      const blob = new Blob([svgString], { type:"image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = ()=> { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = (e)=> { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  // =======================
  // Stickers built-in
  // =======================
  const STICKERS = {
    none:     { label:"Sin sticker", kind:"none" },
    spotify:  { label:"Spotify (ejemplo)", kind:"builtin", key:"spotify" },
    heart:    { label:"Corazón", kind:"builtin", key:"heart" },
    birthday: { label:"Cumple", kind:"builtin", key:"birthday" },

    ring:     { label:"Anillo", kind:"builtin", key:"ring" },
    star:     { label:"Estrella", kind:"builtin", key:"star" },
    camera:   { label:"Cámara", kind:"builtin", key:"camera" },
    thanks:   { label:"Gracias", kind:"builtin", key:"thanks" },
    wedding:  { label:"Boda", kind:"builtin", key:"wedding" },

    upload:   { label:"Subir PNG", kind:"upload" }
  };

  const BUILTIN_SVGS = {
    heart: `
      <svg xmlns="http://www.w3.org/2000/svg" width="240" height="80" viewBox="0 0 240 80">
        <rect width="240" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,14)">
          <path d="M32 52s-18-10.6-26-22C-1 19 6 8 18 8c6 0 10 3 14 7c4-4 8-7 14-7c12 0 19 11 12 22C50 41.4 32 52 32 52z" fill="#ef476f"/>
        </g>
        <text x="86" y="50" font-family="Arial" font-size="28" font-weight="700" fill="#111827">Te amo</text>
      </svg>
    `,
    birthday: `
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="80" viewBox="0 0 320 80">
        <rect width="320" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,10)">
          <path d="M16 54h44v-8H16v8zm4-14h36c0-10-6-18-18-18S20 30 20 40z" fill="#20c997"/>
          <path d="M38 10c6 4 2 10-2 12c-1-6-6-8 2-12z" fill="#ef476f"/>
        </g>
        <text x="86" y="50" font-family="Arial" font-size="26" font-weight="800" fill="#111827">Feliz cumple</text>
      </svg>
    `,
    spotify: `
      <svg xmlns="http://www.w3.org/2000/svg" width="520" height="110" viewBox="0 0 520 110">
        <rect width="520" height="110" rx="16" fill="#ffffff"/>
        <g transform="translate(22,18)">
          <circle cx="37" cy="37" r="32" fill="#1DB954"/>
          <path d="M23 32c18-6 38-4 52 4" stroke="#0b1324" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>
          <path d="M25 44c14-4 30-3 41 3" stroke="#0b1324" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>
          <path d="M27 56c10-3 22-2 30 2" stroke="#0b1324" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
        </g>
        <g transform="translate(110,22)" fill="#0b1324">
          ${Array.from({length:26}).map((_,i)=>{
            const x=i*14, h=[56,76,40,64,50,72,36,60,76,44,64,32,76,56,40,64,50,72,36,60,76,44,64,32,70,52][i];
            const y=(76-h)/2;
            return `<rect x="${x}" y="${y}" width="6" height="${h}" rx="3"/>`;
          }).join("")}
        </g>
      </svg>
    `,
    ring: `
      <svg xmlns="http://www.w3.org/2000/svg" width="260" height="80" viewBox="0 0 260 80">
        <rect width="260" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,12)">
          <circle cx="30" cy="38" r="18" fill="none" stroke="#d4af37" stroke-width="6"/>
          <polygon points="30,6 38,18 30,22 22,18" fill="#7dd3fc" stroke="#0f172a" stroke-width="2"/>
        </g>
        <text x="86" y="50" font-family="Arial" font-size="26" font-weight="800" fill="#111827">Boda</text>
      </svg>
    `,
    star: `
      <svg xmlns="http://www.w3.org/2000/svg" width="240" height="80" viewBox="0 0 240 80">
        <rect width="240" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,12)">
          <path d="M30 8l6 18h19l-15 11 6 18-16-11-16 11 6-18-15-11h19z"
            fill="#fbbf24" stroke="#0f172a" stroke-width="2"/>
        </g>
        <text x="86" y="50" font-family="Arial" font-size="26" font-weight="800" fill="#111827">Top</text>
      </svg>
    `,
    camera: `
      <svg xmlns="http://www.w3.org/2000/svg" width="280" height="80" viewBox="0 0 280 80">
        <rect width="280" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,16)">
          <rect x="0" y="10" width="64" height="40" rx="8" fill="#0f172a"/>
          <rect x="12" y="2" width="18" height="12" rx="3" fill="#334155"/>
          <circle cx="32" cy="30" r="12" fill="#e2e8f0"/>
          <circle cx="32" cy="30" r="6" fill="#94a3b8"/>
        </g>
        <text x="92" y="50" font-family="Arial" font-size="24" font-weight="800" fill="#111827">Foto</text>
      </svg>
    `,
    thanks: `
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="80" viewBox="0 0 320 80">
        <rect width="320" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,14)">
          <path d="M18 44c8 6 16 6 24 0" fill="none" stroke="#ef476f" stroke-width="6" stroke-linecap="round"/>
          <circle cx="12" cy="22" r="4" fill="#0f172a"/>
          <circle cx="30" cy="22" r="4" fill="#0f172a"/>
        </g>
        <text x="86" y="50" font-family="Arial" font-size="26" font-weight="800" fill="#111827">Gracias</text>
      </svg>
    `,
    wedding: `
      <svg xmlns="http://www.w3.org/2000/svg" width="360" height="80" viewBox="0 0 360 80">
        <rect width="360" height="80" rx="14" fill="#ffffff"/>
        <g transform="translate(18,12)">
          <path d="M16 52h44v-8H16v8zm4-14h36c0-10-6-18-18-18S20 28 20 38z" fill="#60a5fa"/>
          <path d="M66 52h44v-8H66v8zm4-14h36c0-10-6-18-18-18S70 28 70 38z" fill="#fb7185"/>
        </g>
        <text x="136" y="50" font-family="Arial" font-size="26" font-weight="800" fill="#111827">Nuestra fecha</text>
      </svg>
    `
  };

  const BUILTIN_IMAGES = {};

  async function ensureBuiltinStickers(){
    for(const k of Object.keys(BUILTIN_SVGS)){
      if(BUILTIN_IMAGES[k]) continue;
      BUILTIN_IMAGES[k] = await svgToImg(BUILTIN_SVGS[k]);
    }
  }

  // =======================
  // Estado
  // =======================
  const items = [];
  let seq = 0;
  let currentPage = 0;

  // Preset global para "poner todos igual"
  let globalStickerPreset = null; // {place, scale, posX, posY}

  // =======================
  // DOM
  // =======================
  const $files = document.getElementById('files');
  const $cards = document.getElementById('cards');
  const $clearAll = document.getElementById('clearAll');
  const $exportPdf = document.getElementById('exportPdf');
  const $cropMarks = document.getElementById('cropMarks');
  const $previewSize = document.getElementById('previewSize');

  const $a4 = document.getElementById('a4preview');
  const a4ctx = $a4.getContext('2d');

  const $prevPage = document.getElementById('prevPage');
  const $nextPage = document.getElementById('nextPage');
  const $pageInfo = document.getElementById('pageInfo');
  const $refreshPreview = document.getElementById('refreshPreview');

  const $yy = document.getElementById('yy');
  if($yy) $yy.textContent = new Date().getFullYear();

  function enableButtons(){
    const has = items.length > 0;
    if($clearAll) $clearAll.disabled = !has;
    if($exportPdf) $exportPdf.disabled = !has;
  }

  // =======================
  // Render Polaroid
  // =======================
  function getDims(sizeKey){
    const s = SIZES[sizeKey];
    const W = mm2px(s.wmm);
    const H = mm2px(s.hmm);

    const MLR = mm2px(s.photo.mlr);
    const MT  = mm2px(s.photo.mt);
    const MB  = mm2px(s.photo.mb);

    const photoW = W - 2*MLR;
    const photoH = H - MT - MB;

    return { W, H, MLR, MT, MB, photoW, photoH };
  }

  function coverScale(imgW, imgH, photoW, photoH){
    return Math.max(photoW/imgW, photoH/imgH);
  }

  function getStickerImage(st){
    if(st.mode === "builtin") return BUILTIN_IMAGES[st.key] || null;
    if(st.mode === "upload") return st.img || null;
    return null;
  }

  function getStickerArea(W,H,MB,photoRect, place){
    const pad = mm2px(2);

    if(place === "footer"){
      const areaX = pad;
      const areaY = H - MB + pad;
      const areaW = W - pad*2;
      const areaH = MB - pad*2;
      return {areaX,areaY,areaW,areaH};
    }

    // overphoto
    const areaX = photoRect.x + pad;
    const areaY = photoRect.y + pad;
    const areaW = photoRect.w - pad*2;
    const areaH = photoRect.h - pad*2;
    return {areaX,areaY,areaW,areaH};
  }

  function drawSticker(ctx, it, st, W, H, MB, photoRect){
    const img = getStickerImage(st);
    if(!img) return;

    const place = st.place || "footer";
    const {areaX,areaY,areaW,areaH} = getStickerArea(W,H,MB,photoRect, place);

    // defaults
    if(typeof st.scale !== "number") st.scale = 1.0;
    if(typeof st.posX !== "number") st.posX = 0.5;
    if(typeof st.posY !== "number") st.posY = 0.5;

    const base = Math.min(areaW / img.width, areaH / img.height);
    const scale = base * st.scale;

    const dw = img.width * scale;
    const dh = img.height * scale;

    const cx = areaX + areaW * st.posX;
    const cy = areaY + areaH * st.posY;

    let dx = cx - dw/2;
    let dy = cy - dh/2;

    dx = clamp(dx, areaX, areaX + areaW - dw);
    dy = clamp(dy, areaY, areaY + areaH - dh);

    ctx.drawImage(img, dx, dy, dw, dh);

    // bbox para drag
    st._bbox = { x:dx, y:dy, w:dw, h:dh, areaX, areaY, areaW, areaH };
  }

  function drawItem(it){
    const { W, H, MLR, MT, MB, photoW, photoH } = getDims(it.sizeKey);

    if(it.canvas.width !== W || it.canvas.height !== H){
      it.canvas.width = W;
      it.canvas.height = H;
    }

    const ctx = it.ctx;
    ctx.clearRect(0,0,W,H);

    // fondo
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0,0,W,H);

    // foto (clip)
    const x = MLR, y = MT;
    const photoRect = { x, y, w: photoW, h: photoH };

    ctx.save();
    ctx.beginPath();
    ctx.rect(x,y,photoW,photoH);
    ctx.clip();

    const iw = it.img.naturalWidth;
    const ih = it.img.naturalHeight;

    const drawW = iw * it.scale;
    const drawH = ih * it.scale;

    const cx = x + photoW/2 + it.offX;
    const cy = y + photoH/2 + it.offY;

    ctx.drawImage(it.img, cx - drawW/2, cy - drawH/2, drawW, drawH);
    ctx.restore();

    // marco interno
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = mm2px(0.6);
    ctx.strokeRect(x, y, photoW, photoH);

    // texto
    const cap = (it.caption || "").trim();
    if(cap){
      const fontPx = Math.round(3.5 * PX_PER_MM);
      ctx.fillStyle = "#111827";
      ctx.font = `600 ${fontPx}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cap, W/2, H - MB/2);
    }

    // stickers (orden de dibujo = orden del array)
    if(Array.isArray(it.stickers)){
      for(const st of it.stickers){
        drawSticker(ctx, it, st, W, H, MB, photoRect);
      }
    }

    // marco externo
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = mm2px(0.5);
    ctx.strokeRect(ctx.lineWidth/2, ctx.lineWidth/2, W-ctx.lineWidth, H-ctx.lineWidth);
  }

  // =======================
  // Crear tarjeta + UI stickers
  // =======================
  function buildSizeOptionsHTML(){
    return Object.entries(SIZES).map(([k,v]) => `<option value="${k}">${v.name}</option>`).join("");
  }
  function buildStickerOptionsHTML(){
    return Object.entries(STICKERS).map(([k,v]) => `<option value="${k}">${v.label}</option>`).join("");
  }
  function syncGlobalPreviewOptions(){
    if(!$previewSize) return;
    $previewSize.innerHTML = buildSizeOptionsHTML();
    if(!SIZES[$previewSize.value]) $previewSize.value = "50x70";
  }

function createCard({ img, url }) {
  const id = ++seq;
  const sizeKey = "50x70";

  const { photoW, photoH } = getDims(sizeKey);
  const baseScale = coverScale(img.naturalWidth, img.naturalHeight, photoW, photoH);

  // ✅ Crear primero el objeto it (sin usarlo antes)
  const it = {
    id,
    sizeKey,
    img,
    url,
    baseScale,          // ✅ guardamos el “normal real”
    scale: baseScale,
    offX: 0,
    offY: 0,
    caption: "",
    stickers: []
  };

  const card = document.createElement("div");
  card.className = "p-card";
  card.dataset.id = String(id);

  const topRow = document.createElement("div");
  topRow.className = "d-flex justify-content-between align-items-center gap-2";

  const title = document.createElement("div");
  title.innerHTML = `<div class="fw-semibold">Foto #${id}</div><div class="small-note">Tamaño, encuadre, texto y stickers.</div>`;

  const delBtn = document.createElement("button");
  delBtn.className = "btn btn-outline-danger btn-sm";
  delBtn.innerHTML = '<i class="bi bi-x-lg"></i>';
  delBtn.title = "Eliminar esta foto";

  topRow.append(title, delBtn);

  const preview = document.createElement("div");
  preview.className = "p-preview";

  const canvas = document.createElement("canvas");
  canvas.width = mm2px(SIZES[sizeKey].wmm);
  canvas.height = mm2px(SIZES[sizeKey].hmm);

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  preview.appendChild(canvas);

  const controls = document.createElement("div");
  controls.className = "row g-2";

  // Tamaño
  const sizeCol = document.createElement("div");
  sizeCol.className = "col-12 col-md-6";
  sizeCol.innerHTML = `
    <label class="form-label fw-semibold">Tamaño Polaroid</label>
    <select class="form-select form-select-sm">${buildSizeOptionsHTML()}</select>
  `;
  const sizeSel = sizeCol.querySelector("select");
  sizeSel.value = sizeKey;

  // Pie texto
  const capCol = document.createElement("div");
  capCol.className = "col-12 col-md-6";
  capCol.innerHTML = `
    <label class="form-label fw-semibold">Pie (texto)</label>
    <input type="text" class="form-control form-control-sm" placeholder="Ej: Cumple de Ana">
  `;
  const capInput = capCol.querySelector("input");

  // Stickers UI
  const stCol = document.createElement("div");
  stCol.className = "col-12";
  stCol.innerHTML = `
    <label class="form-label fw-semibold">Stickers</label>

    <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
      <button class="btn btn-outline-primary btn-sm" type="button" id="addSticker">
        <i class="bi bi-plus-circle"></i> Agregar sticker
      </button>

      <button class="btn btn-outline-secondary btn-sm" type="button" id="applyPreset" disabled>
        Aplicar misma posición (preset)
      </button>

      <button class="btn btn-outline-secondary btn-sm" type="button" id="setPreset" disabled>
        Guardar preset desde seleccionado
      </button>

      <span class="small-note">Seleccioná un sticker para editar.</span>
    </div>

    <div id="stickerList" class="vstack gap-2"></div>
  `;

  // Zoom
  const zoomCol = document.createElement("div");
  zoomCol.className = "col-12";
  zoomCol.innerHTML = `
    <label class="form-label fw-semibold">Zoom</label>
    <input type="range" class="form-range" min="0" max="3" step="0.01" value="${it.scale.toFixed(2)}">
    <div class="d-flex gap-2">
      <button class="btn btn-outline-primary btn-sm" type="button">
        <i class="bi bi-crosshair"></i> Recentrar
      </button>
      <div class="small-note align-self-center">Arrastrá la foto en la vista previa.</div>
    </div>
  `;
  const zoomRange = zoomCol.querySelector('input[type="range"]');
  const recBtn = zoomCol.querySelector("button");

  // ✅ opciones del range
  zoomRange.min = "0";
  zoomRange.max = "3";
  zoomRange.step = "0.01";
  zoomRange.value = it.scale.toFixed(2);

  controls.append(sizeCol, capCol, stCol, zoomCol);
  card.append(topRow, preview, controls);
  $cards.appendChild(card);

  it.canvas = canvas;
  it.ctx = ctx;

  // --- Sticker editor state
  let selectedStickerId = null;
  let stickerSeq = 0;

  const $stickerList = stCol.querySelector("#stickerList");
  const $addSticker = stCol.querySelector("#addSticker");
  const $applyPreset = stCol.querySelector("#applyPreset");
  const $setPreset = stCol.querySelector("#setPreset");

  function findSticker(sid) {
    return it.stickers.find((s) => s.id === sid) || null;
  }

  function setSelectedSticker(sid) {
    selectedStickerId = sid;
    renderStickerList();
    $applyPreset.disabled = !(globalStickerPreset && selectedStickerId);
    $setPreset.disabled = !selectedStickerId;
  }

  function updateStickerFromInputs(st, row) {
    const nScale = row.querySelector('[data-num="scale"]');
    const nX = row.querySelector('[data-num="x"]');
    const nY = row.querySelector('[data-num="y"]');

    const rScale = row.querySelector('[data-range="scale"]');
    const rX = row.querySelector('[data-range="x"]');
    const rY = row.querySelector('[data-range="y"]');

    st.scale = clamp(parseFloat(nScale.value), 0.3, 2.2);
    st.posX = clamp(parseFloat(nX.value), 0, 1);
    st.posY = clamp(parseFloat(nY.value), 0, 1);

    rScale.value = st.scale.toFixed(2);
    rX.value = st.posX.toFixed(2);
    rY.value = st.posY.toFixed(2);

    drawItem(it);
    drawA4Preview();
  }

  function setInputsFromSticker(st, row) {
    const nScale = row.querySelector('[data-num="scale"]');
    const nX = row.querySelector('[data-num="x"]');
    const nY = row.querySelector('[data-num="y"]');

    const rScale = row.querySelector('[data-range="scale"]');
    const rX = row.querySelector('[data-range="x"]');
    const rY = row.querySelector('[data-range="y"]');

    nScale.value = st.scale.toFixed(2);
    nX.value = st.posX.toFixed(2);
    nY.value = st.posY.toFixed(2);

    rScale.value = st.scale.toFixed(2);
    rX.value = st.posX.toFixed(2);
    rY.value = st.posY.toFixed(2);
  }

  function renderStickerList() {
    $stickerList.innerHTML = "";

    if (it.stickers.length === 0) {
      const empty = document.createElement("div");
      empty.className = "small-note";
      empty.textContent = "Sin stickers. Tocá “Agregar sticker”.";
      $stickerList.appendChild(empty);
      return;
    }

    for (const st of it.stickers) {
      const row = document.createElement("div");
      row.className = "border rounded-3 p-2";
      row.style.background =
        st.id === selectedStickerId ? "rgba(10,76,139,.06)" : "transparent";

      row.innerHTML = `
        <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <div class="d-flex gap-2 align-items-center">
            <button class="btn btn-sm btn-outline-primary" type="button" data-action="select">
              Sticker #${st.id}
            </button>
            <span class="small-note">Lugar:</span>
            <select class="form-select form-select-sm" style="max-width:160px" data-field="place">
              <option value="footer">Pie</option>
              <option value="overphoto">Sobre foto</option>
            </select>
          </div>

          <div class="d-flex gap-2 align-items-center">
            <select class="form-select form-select-sm" style="max-width:240px" data-field="type">
              ${buildStickerOptionsHTML()}
            </select>

            <input class="form-control form-control-sm" type="file" accept="image/png"
              style="max-width:220px; display:none" data-field="upload" />

            <button class="btn btn-sm btn-outline-danger" type="button" data-action="remove">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>

        <div class="mt-2" data-edit="panel" style="display:none">
          <div class="row g-2 align-items-end">
            <div class="col-12 col-md-4">
              <label class="small-note d-block mb-1">Escala</label>
              <input class="form-range" type="range" min="0.3" max="2.2" step="0.01" data-range="scale">
              <input class="form-control form-control-sm" type="number" step="0.01" min="0.3" max="2.2" data-num="scale">
            </div>
            <div class="col-12 col-md-4">
              <label class="small-note d-block mb-1">Posición X (0..1)</label>
              <input class="form-range" type="range" min="0" max="1" step="0.01" data-range="x">
              <input class="form-control form-control-sm" type="number" step="0.01" min="0" max="1" data-num="x">
            </div>
            <div class="col-12 col-md-4">
              <label class="small-note d-block mb-1">Posición Y (0..1)</label>
              <input class="form-range" type="range" min="0" max="1" step="0.01" data-range="y">
              <input class="form-control form-control-sm" type="number" step="0.01" min="0" max="1" data-num="y">
            </div>
          </div>

          <div class="d-flex flex-wrap gap-2 mt-2">
            <button class="btn btn-sm btn-outline-secondary" type="button" data-action="reset">
              Reset (center)
            </button>
            <span class="small-note">Tip: también podés arrastrar el sticker en el canvas.</span>
          </div>
        </div>
      `;

      const btnSelect = row.querySelector('[data-action="select"]');
      const btnRemove = row.querySelector('[data-action="remove"]');
      const btnReset = row.querySelector('[data-action="reset"]');

      const selType = row.querySelector('[data-field="type"]');
      const selPlace = row.querySelector('[data-field="place"]');
      const inpUpload = row.querySelector('[data-field="upload"]');

      const panel = row.querySelector('[data-edit="panel"]');

      selPlace.value = st.place || "footer";
      selType.value = st.mode === "upload" ? "upload" : (st.key || "none");
      inpUpload.style.display = selType.value === "upload" ? "block" : "none";

      const hasSticker = st.mode !== "none";
      panel.style.display = st.id === selectedStickerId && hasSticker ? "block" : "none";

      setInputsFromSticker(st, row);

      btnSelect.addEventListener("click", () => setSelectedSticker(st.id));

      btnRemove.addEventListener("click", () => {
        if (st.mode === "upload" && st.url) {
          try { URL.revokeObjectURL(st.url); } catch (_) {}
        }
        it.stickers = it.stickers.filter((x) => x.id !== st.id);
        if (selectedStickerId === st.id) selectedStickerId = null;
        renderStickerList();
        drawItem(it);
        drawA4Preview();
      });

      btnReset.addEventListener("click", () => {
        st.scale = 1.0;
        st.posX = 0.5;
        st.posY = 0.5;
        setInputsFromSticker(st, row);
        drawItem(it);
        drawA4Preview();
      });

      selPlace.addEventListener("change", () => {
        st.place = selPlace.value;
        drawItem(it);
        drawA4Preview();
      });

      selType.addEventListener("change", async () => {
        const opt = selType.value;

        inpUpload.value = "";
        inpUpload.style.display = opt === "upload" ? "block" : "none";

        if (opt === "none") {
          st.mode = "none";
          st.key = null;
          st.img = null;
          if (st.url) { try { URL.revokeObjectURL(st.url); } catch (_) {} }
          st.url = null;
        } else if (opt === "upload") {
          st.mode = "upload";
          st.key = null;
          st.img = null;
          if (st.url) { try { URL.revokeObjectURL(st.url); } catch (_) {} }
          st.url = null;
        } else {
          await ensureBuiltinStickers();
          st.mode = "builtin";
          st.key = opt;
        }

        if (globalStickerPreset) {
          st.place = globalStickerPreset.place;
          st.scale = globalStickerPreset.scale;
          st.posX = globalStickerPreset.posX;
          st.posY = globalStickerPreset.posY;
          selPlace.value = st.place;
          setInputsFromSticker(st, row);
        }

        const has = st.mode !== "none";
        panel.style.display = st.id === selectedStickerId && has ? "block" : "none";

        drawItem(it);
        drawA4Preview();
      });

      inpUpload.addEventListener("change", async () => {
        const f = inpUpload.files?.[0];
        if (!f) return;
        if (f.type !== "image/png") {
          alert("Subí un PNG.");
          inpUpload.value = "";
          return;
        }
        if (st.url) { try { URL.revokeObjectURL(st.url); } catch (_) {} }

        const { img: upImg, url: upUrl } = await loadImageFromFile(f);
        st.mode = "upload";
        st.key = null;
        st.img = upImg;
        st.url = upUrl;

        drawItem(it);
        drawA4Preview();
      });

      const rScale = row.querySelector('[data-range="scale"]');
      const rX = row.querySelector('[data-range="x"]');
      const rY = row.querySelector('[data-range="y"]');

      const nScale = row.querySelector('[data-num="scale"]');
      const nX = row.querySelector('[data-num="x"]');
      const nY = row.querySelector('[data-num="y"]');

      rScale.addEventListener("input", () => {
        st.scale = parseFloat(rScale.value);
        nScale.value = st.scale.toFixed(2);
        drawItem(it);
        drawA4Preview();
      });
      rX.addEventListener("input", () => {
        st.posX = parseFloat(rX.value);
        nX.value = st.posX.toFixed(2);
        drawItem(it);
        drawA4Preview();
      });
      rY.addEventListener("input", () => {
        st.posY = parseFloat(rY.value);
        nY.value = st.posY.toFixed(2);
        drawItem(it);
        drawA4Preview();
      });

      nScale.addEventListener("change", () => updateStickerFromInputs(st, row));
      nX.addEventListener("change", () => updateStickerFromInputs(st, row));
      nY.addEventListener("change", () => updateStickerFromInputs(st, row));

      $stickerList.appendChild(row);
    }
  }

  // Agregar sticker
  $addSticker.addEventListener("click", async () => {
    await ensureBuiltinStickers();

    const stId = ++stickerSeq;
    const st = {
      id: stId,
      mode: "builtin",
      key: "spotify",
      img: null,
      url: null,
      place: "footer",
      scale: 1.0,
      posX: 0.5,
      posY: 0.5,
      _bbox: null
    };

    if (globalStickerPreset) {
      st.place = globalStickerPreset.place;
      st.scale = globalStickerPreset.scale;
      st.posX = globalStickerPreset.posX;
      st.posY = globalStickerPreset.posY;
    }

    it.stickers.push(st);
    setSelectedSticker(st.id);
    renderStickerList();
    drawItem(it);
    drawA4Preview();
  });

  $setPreset.addEventListener("click", () => {
    if (!selectedStickerId) return;
    const st = findSticker(selectedStickerId);
    if (!st || st.mode === "none") return;
    globalStickerPreset = { place: st.place, scale: st.scale, posX: st.posX, posY: st.posY };
    $applyPreset.disabled = false;
    alert("Preset guardado. Ahora podés aplicar a otros stickers.");
  });

  $applyPreset.addEventListener("click", () => {
    if (!globalStickerPreset) return;
    for (const st of it.stickers) {
      if (st.mode === "none") continue;
      st.place = globalStickerPreset.place;
      st.scale = globalStickerPreset.scale;
      st.posX = globalStickerPreset.posX;
      st.posY = globalStickerPreset.posY;
    }
    renderStickerList();
    drawItem(it);
    drawA4Preview();
  });

  // Tamaño
  sizeSel.addEventListener("change", () => {
    it.sizeKey = sizeSel.value;

    const d = getDims(it.sizeKey);
    const newBase = coverScale(img.naturalWidth, img.naturalHeight, d.photoW, d.photoH);

    it.baseScale = newBase;
    it.scale = clamp(it.scale, it.baseScale, 3);

    it.offX = 0;
    it.offY = 0;

    zoomRange.value = it.scale.toFixed(2);

    drawItem(it);
    currentPage = 0;
    drawA4Preview();
  });

  capInput.addEventListener("input", () => {
    it.caption = capInput.value;
    drawItem(it);
    drawA4Preview();
  });

  // Slider zoom (min = baseScale)
  zoomRange.addEventListener("input", () => {
    const v = parseFloat(zoomRange.value);
    it.scale = clamp(v, it.baseScale, 3);
    if (it.scale !== v) zoomRange.value = it.scale.toFixed(2);
    drawItem(it);
    drawA4Preview();
  });

  // Recentrar exacto
  recBtn.addEventListener("click", () => {
    const d = getDims(it.sizeKey);
    it.baseScale = coverScale(img.naturalWidth, img.naturalHeight, d.photoW, d.photoH);

    it.scale = it.baseScale;
    it.offX = 0;
    it.offY = 0;

    zoomRange.value = it.scale.toFixed(2);

    drawItem(it);
    drawA4Preview();
  });

  delBtn.addEventListener("click", () => removeItem(it.id));

  // Drag: sticker vs foto
  let dragging = false;
  let draggingSticker = null;
  let lastX = 0, lastY = 0;

  canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const rx = canvas.width / rect.width;
    const ry = canvas.height / rect.height;

    const mx = (e.clientX - rect.left) * rx;
    const my = (e.clientY - rect.top) * ry;

    for (let i = it.stickers.length - 1; i >= 0; i--) {
      const st = it.stickers[i];
      const bb = st._bbox;
      if (!bb) continue;
      if (mx >= bb.x && mx <= bb.x + bb.w && my >= bb.y && my <= bb.y + bb.h) {
        draggingSticker = st.id;
        setSelectedSticker(st.id);
        dragging = false;
        lastX = e.clientX; lastY = e.clientY;
        e.preventDefault();
        return;
      }
    }

    draggingSticker = null;
    dragging = true;
    lastX = e.clientX; lastY = e.clientY;
  });

  window.addEventListener("mouseup", () => {
    dragging = false;
    draggingSticker = null;
  });

  window.addEventListener("mousemove", (e) => {
    if (!dragging && !draggingSticker) return;

    const rect = canvas.getBoundingClientRect();
    const rx = canvas.width / rect.width;
    const ry = canvas.height / rect.height;

    const dx = (e.clientX - lastX) * rx;
    const dy = (e.clientY - lastY) * ry;

    lastX = e.clientX; lastY = e.clientY;

    if (draggingSticker) {
      const st = findSticker(draggingSticker);
      if (!st || !st._bbox) return;

      const bb = st._bbox;
      const centerX = (bb.x + bb.w / 2 + dx - bb.areaX) / bb.areaW;
      const centerY = (bb.y + bb.h / 2 + dy - bb.areaY) / bb.areaH;

      st.posX = clamp(centerX, 0, 1);
      st.posY = clamp(centerY, 0, 1);

      drawItem(it);
      drawA4Preview();
      return;
    }

    it.offX += dx;
    it.offY += dy;

    drawItem(it);
    drawA4Preview();
  }, { passive: true });

  // ✅ Wheel zoom suave + vuelve a baseScale
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();

    const ZOOM_SENS = 0.0015;
    const factor = Math.exp(-e.deltaY * ZOOM_SENS);

    it.scale = clamp(it.scale * factor, it.baseScale, 3);
    zoomRange.value = it.scale.toFixed(2);

    drawItem(it);
    drawA4Preview();
  }, { passive: false });

  // Inicial
  drawItem(it);
  renderStickerList();

  items.push(it);
  enableButtons();
  currentPage = 0;
  drawA4Preview();
}


  function removeItem(id){
    const idx = items.findIndex(x => x.id === id);
    if(idx < 0) return;

    try{ URL.revokeObjectURL(items[idx].url); }catch(_){}
    // liberar uploads stickers
    for(const st of (items[idx].stickers || [])){
      if(st.mode === "upload" && st.url){
        try{ URL.revokeObjectURL(st.url); }catch(_){}
      }
    }

    items.splice(idx, 1);

    const card = $cards.querySelector(`[data-id="${id}"]`);
    if(card) card.remove();

    enableButtons();
    currentPage = 0;
    drawA4Preview();
  }

  // =======================
  // Carga imágenes
  // =======================
  if($files){
    $files.addEventListener('change', async (e)=>{
      const files = Array.from(e.target.files || []);
      for(const f of files){
        if(!f.type.startsWith('image/')) continue;
        const loaded = await loadImageFromFile(f);
        createCard(loaded);
      }
      $files.value = '';
    });
  }

  // =======================
  // Vaciar
  // =======================
  if($clearAll){
    $clearAll.addEventListener('click', ()=>{
      if(!confirm('¿Vaciar todas las fotos cargadas?')) return;
      while(items.length){
        const it = items.pop();
        try{ URL.revokeObjectURL(it.url); }catch(_){}
        for(const st of (it.stickers || [])){
          if(st.mode === "upload" && st.url){
            try{ URL.revokeObjectURL(st.url); }catch(_){}
          }
        }
      }
      $cards.innerHTML = '';
      enableButtons();
      currentPage = 0;
      drawA4Preview();
    });
  }

  // Refresh manual
  if($refreshPreview){
    $refreshPreview.addEventListener('click', ()=>{
      for(const it of items) drawItem(it);
      drawA4Preview();
    });
  }

  // =======================
  // Paginación preview A4
  // =======================
  if($prevPage && $nextPage){
    $prevPage.addEventListener('click', ()=>{
      currentPage = Math.max(0, currentPage - 1);
      drawA4Preview();
    });
    $nextPage.addEventListener('click', ()=>{
      currentPage = currentPage + 1;
      drawA4Preview();
    });
  }

  // =======================
  // Previsualización A4
  // =======================
  syncGlobalPreviewOptions();

  if($previewSize){
    $previewSize.addEventListener('change', ()=>{
      currentPage = 0;
      drawA4Preview();
    });
  }

  function drawA4Preview(){
    if(!$a4) return;

    const A4_W = 210, A4_H = 297;
    const cw = $a4.width;
    const ch = $a4.height;

    a4ctx.clearRect(0,0,cw,ch);
    a4ctx.fillStyle = "#ffffff";
    a4ctx.fillRect(0,0,cw,ch);

    a4ctx.strokeStyle = "#e2e8f0";
    a4ctx.lineWidth = 2;
    a4ctx.strokeRect(10,10,cw-20,ch-20);

    const sizeKey = ($previewSize && $previewSize.value) ? $previewSize.value : "50x70";
    const s = SIZES[sizeKey] || SIZES["50x70"];
    const W = s.wmm, H = s.hmm;

    const GAP_X = 3, GAP_Y = 3;

    const COLS = Math.max(1, Math.floor((A4_W + GAP_X) / (W + GAP_X)));
    const ROWS = Math.max(1, Math.floor((A4_H + GAP_Y) / (H + GAP_Y)));

    const usedW = COLS*W + (COLS-1)*GAP_X;
    const usedH = ROWS*H + (ROWS-1)*GAP_Y;

    const startXmm = (A4_W - usedW)/2;
    const startYmm = (A4_H - usedH)/2;

    const scaleX = (cw - 40) / A4_W;
    const scaleY = (ch - 40) / A4_H;
    const SCL = Math.min(scaleX, scaleY);

    function mm2p(mm){ return 20 + mm * SCL; }

    a4ctx.fillStyle = "#0f172a";
    a4ctx.font = "700 20px Arial";
    a4ctx.fillText(`A4 - Polaroids ${s.name}`, 24, 40);

    const list = items.filter(it => it.sizeKey === sizeKey);

    const perPage = COLS * ROWS;
    const totalPages = Math.max(1, Math.ceil(list.length / perPage));
    currentPage = clamp(currentPage, 0, totalPages - 1);

    if($pageInfo) $pageInfo.textContent = `Página ${currentPage + 1} de ${totalPages}`;
    if($prevPage) $prevPage.disabled = (currentPage === 0);
    if($nextPage) $nextPage.disabled = (currentPage >= totalPages - 1);

    const start = currentPage * perPage;
    const pageItems = list.slice(start, start + perPage);

    a4ctx.strokeStyle = "#cbd5e1";
    a4ctx.lineWidth = 1;

    let idx = 0;
    for(let r=0; r<ROWS; r++){
      for(let c=0; c<COLS; c++){
        const x = startXmm + c*(W+GAP_X);
        const y = startYmm + r*(H+GAP_Y);

        const px = mm2p(x);
        const py = mm2p(y);
        const pw = W * SCL;
        const ph = H * SCL;

        a4ctx.strokeRect(px, py, pw, ph);

        if(idx < pageItems.length){
          const it = pageItems[idx++];
          a4ctx.drawImage(it.canvas, px, py, pw, ph);
        }else{
          a4ctx.fillStyle = "#f8fafc";
          a4ctx.fillRect(px, py, pw, ph);
          a4ctx.fillStyle = "#94a3b8";
          a4ctx.font = "12px Arial";
          a4ctx.fillText("vacío", px+8, py+18);
        }
      }
    }
  }

  // =======================
  // PDF Export (tu lógica previa)
  // =======================
  if($exportPdf){
    $exportPdf.addEventListener('click', ()=>{
      if(!items.length) return;

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit:'mm', format:'a4', compress:true });

      const A4_W = 210, A4_H = 297;
      const GAP_X = 3, GAP_Y = 3;

      const groups = Object.keys(SIZES)
        .map(key => ({ key, list: items.filter(i => i.sizeKey === key) }))
        .filter(g => g.list.length > 0);

      let firstPage = true;

      for(const g of groups){
        const s = SIZES[g.key];
        const W = s.wmm, H = s.hmm;

        const COLS = Math.max(1, Math.floor((A4_W + GAP_X) / (W + GAP_X)));
        const ROWS = Math.max(1, Math.floor((A4_H + GAP_Y) / (H + GAP_Y)));

        const usedW = COLS*W + (COLS-1)*GAP_X;
        const usedH = ROWS*H + (ROWS-1)*GAP_Y;

        const startX = (A4_W - usedW)/2;
        const startY = (A4_H - usedH)/2;

        const perPage = COLS * ROWS;
        const pages = Math.ceil(g.list.length / perPage);

        let idx = 0;

        for(let p=0; p<pages; p++){
          if(!firstPage) doc.addPage('a4','portrait');
          firstPage = false;

          if($cropMarks && $cropMarks.checked){
            drawCropMarks(doc, startX, startY, W, H, GAP_X, GAP_Y, COLS, ROWS);
          }

          for(let r=0; r<ROWS; r++){
            for(let c=0; c<COLS; c++){
              if(idx >= g.list.length) break;

              const it = g.list[idx++];
              const x = startX + c*(W + GAP_X);
              const y = startY + r*(H + GAP_Y);

              const dataUrl = it.canvas.toDataURL('image/png', 1.0);
              doc.addImage(dataUrl, 'PNG', x, y, W, H);

              doc.setDrawColor(17, 24, 39);
              doc.setLineWidth(0.5);
              doc.rect(x, y, W, H);
            }
          }
        }
      }

      doc.save('kuami_polaroids_A4.pdf');
    });
  }

  function drawCropMarks(doc, startX, startY, W, H, gapX, gapY, cols, rows){
    const len = 3;
    doc.setDrawColor(180);
    doc.setLineWidth(0.2);
    for (let r=0;r<rows;r++){
      for (let c=0;c<cols;c++){
        const x = startX + c*(W+gapX);
        const y = startY + r*(H+gapY);

        doc.line(x,y,x+len,y); doc.line(x,y,x,y+len);
        doc.line(x+W-len,y,x+W,y); doc.line(x+W,y,x+W,y+len);
        doc.line(x,y+H,x+len,y+H); doc.line(x,y+H-len,x,y+H);
        doc.line(x+W-len,y+H,x+W,y+H); doc.line(x+W,y+H-len,x+W,y+H);
      }
    }
  }

  // Init
  (async function init(){
    syncGlobalPreviewOptions();
    await ensureBuiltinStickers();
    enableButtons();
    drawA4Preview();
  })();

  // Navbar shrink
  const nav = document.querySelector('.navbar');
  if(nav){
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
    document.addEventListener('scroll', onScroll);
    onScroll();
  }

