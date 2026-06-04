export const herramientasView = {
  title: 'Herramientas',
  render() {
    return `
      <div class="card">
        <div class="card-header d-flex align-items-center justify-content-between">
          <strong>Herramientas</strong>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-secondary" type="button" data-go-dashboard><i class="bi bi-arrow-left"></i> Volver</button>
          </div>
        </div>

        <div class="card-body tools-page">
          <div class="tools-hero card mb-3">
            <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <div class="d-flex align-items-center gap-2"><span class="tools-badge"><i class="bi bi-tools"></i></span><h2 class="h5 m-0 fw-bold">Herramientas Kuami</h2></div>
                <div class="text-muted small mt-1">Subí fotos, ajustá el encuadre (arrastrar + zoom), previsualizá y exportá a PDF A4.</div>
              </div>
            </div>
          </div>

          <ul class="nav nav-tabs tools-tabs" id="toolsTabs" role="tablist">
            <li class="nav-item" role="presentation"><button class="nav-link active" id="tab-herramienta" data-bs-toggle="tab" data-bs-target="#pane-herramienta" type="button" role="tab"><i class="bi bi-magic me-1"></i>Herramienta</button></li>
            <li class="nav-item" role="presentation"><button class="nav-link" id="tab-proximamente" data-bs-toggle="tab" data-bs-target="#pane-prox" type="button" role="tab"><i class="bi bi-stars me-1"></i>Próximamente</button></li>
          </ul>

          <div class="tab-content pt-3">
            <div class="tab-pane fade show active" id="pane-herramienta" role="tabpanel" aria-labelledby="tab-herramienta">
              <div class="card mb-3">
                <div class="card-body">
                  <div class="row g-3">
                    <div class="col-lg-5"><div class="control-card"><div class="control-title"><i class="bi bi-images"></i> Agregar fotos</div><input id="files" type="file" accept="image/*" multiple class="form-control"><div class="text-muted small mt-2">Podés seleccionar varias imágenes a la vez.</div></div></div>
                    <div class="col-lg-4"><div class="control-card"><div class="control-title"><i class="bi bi-aspect-ratio"></i> Previsualización A4</div><select id="previewSize" class="form-select"><option value="50x70">A4 con Polaroids 5×7 cm</option><option value="70x90">A4 con Polaroids 7×9 cm</option></select><div class="mt-3"><div class="control-title"><i class="bi bi-sliders"></i> Opciones PDF</div><label class="chip w-100 justify-content-between"><span class="d-inline-flex align-items-center gap-2"><i class="bi bi-scissors"></i><span class="small">Marcas de corte</span></span><input id="cropMarks" type="checkbox" class="form-check-input m-0"></label></div></div></div>
                    <div class="col-lg-3"><div class="control-card d-flex flex-column gap-2"><div class="control-title"><i class="bi bi-lightning-charge"></i> Acciones</div><button id="exportPdf" class="btn btn-success btn-resp" disabled><i class="bi bi-filetype-pdf me-1"></i>Exportar PDF A4</button><button id="clearAll" class="btn btn-outline-danger btn-resp" disabled><i class="bi bi-trash me-1"></i>Vaciar</button><div class="text-muted small mt-1">Primero cargá fotos para habilitar exportación.</div></div></div>
                  </div>
                  <hr class="tool-divider my-3">
                  <div class="d-flex flex-wrap gap-2 align-items-center"><span class="chip"><i class="bi bi-arrows-move"></i> Arrastrar: mover encuadre</span><span class="chip"><i class="bi bi-mouse"></i> Rueda: zoom</span><span class="chip"><i class="bi bi-aspect-ratio"></i> Tamaños: 5×7 cm y 7×9 cm</span><span class="text-muted small">Cada tarjeta permite elegir su tamaño.</span></div>
                </div>
              </div>

              <div id="cards" class="tool-grid mb-3"></div>

              <div class="card">
                <div class="card-body">
                  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <div><h3 class="h6 m-0 fw-bold">Previsualización hoja A4</h3><div class="text-muted small">Vista previa (no a escala real). El PDF sale en A4 real.</div></div>
                    <div class="d-flex flex-wrap gap-2 align-items-center"><button id="refreshPreview" class="btn btn-outline-light btn-sm" type="button"><i class="bi bi-arrow-clockwise me-1"></i>Actualizar</button><button id="prevPage" class="btn btn-outline-secondary btn-sm" type="button" disabled><i class="bi bi-chevron-left"></i></button><span class="chip"><i class="bi bi-files"></i><span id="pageInfo" class="small">Página 1 de 1</span></span><button id="nextPage" class="btn btn-outline-secondary btn-sm" type="button" disabled><i class="bi bi-chevron-right"></i></button></div>
                  </div>
                  <div class="a4stage"><canvas id="a4preview" class="a4canvas" width="1200" height="1700"></canvas></div>
                </div>
              </div>
            </div>

            <div class="tab-pane fade" id="pane-prox" role="tabpanel" aria-labelledby="tab-proximamente"><div class="card"><div class="card-body"><div class="alert alert-info mb-0">Próximamente…</div></div></div></div>
          </div>
        </div>
      </div>`;
  },
  init(ctx) {
    const { $, goTo } = ctx;
    $('[data-go-dashboard]')?.addEventListener('click', () => goTo('dashboard'));

    // Si tenés assets/js/herramientas.js con la lógica original, se carga después de inyectar el HTML.
    // No lo elimina ni lo mezcla con admin.js.
    if (!document.querySelector('script[data-kuami-tools]')) {
      const s = document.createElement('script');
      s.src = 'assets/js/herramientas.js';
      s.dataset.kuamiTools = '1';
      s.defer = true;
      document.body.appendChild(s);
    } else if (typeof window.initHerramientas === 'function') {
      window.initHerramientas();
    }
  }
};
