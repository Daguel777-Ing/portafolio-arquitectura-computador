/**
 * Arquitectura del Computador — Base de Conocimientos
 * Lógica interactiva en Vanilla JavaScript (sin dependencias externas)
 */

document.addEventListener("DOMContentLoaded", () => {
  initSessionSearch();
  initLockedSessionModal();
  initKnowledgeBaseChecklist();
  initTroubleshootingFilter();
  initStudentNotes();
  initTocHighlight();
  initInfographicLightbox();
  initPresentationViewer();
  initEssayReader();
  initSpecsComparisonWidget();
  initStudentPhotoFallback();
  initTeacherFeedbackForm();
});

/* ==========================================================================
   1. Buscador en tiempo real para la cuadrícula de sesiones (index.html)
   ========================================================================== */
function initSessionSearch() {
  const searchInput = document.getElementById("sessionSearch");
  const cards = Array.from(document.querySelectorAll(".session-card"));
  const emptyState = document.getElementById("emptySearchState");

  if (!searchInput || cards.length === 0) return;

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const keywords = (card.getAttribute("data-keywords") || "").toLowerCase();
      const matches = text.includes(query) || keywords.includes(query);

      card.hidden = !matches;
      card.style.display = matches ? "" : "none";
      if (matches) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  });
}

/* ==========================================================================
   2. Aviso elegante para sesiones aún no creadas (sesion2.html - sesion5.html)
   ========================================================================== */
function initLockedSessionModal() {
  const modal = document.getElementById("lockedModal");
  const modalTitle = document.getElementById("lockedModalTitle");
  const modalFile = document.getElementById("lockedModalFile");
  const closeBtn = document.getElementById("closeModalBtn");
  const dismissBtn = document.getElementById("dismissModalBtn");
  const lockedLinks = document.querySelectorAll('.session-card[data-locked="true"]');

  if (!modal || lockedLinks.length === 0) return;

  let lastFocusedElement = null;

  function openModal(sessionName, targetHref) {
    lastFocusedElement = document.activeElement;
    if (modalTitle) modalTitle.textContent = `${sessionName} — No Disponible`;
    if (modalFile) modalFile.textContent = targetHref;
    modal.hidden = false;
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  lockedLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const titleEl = link.querySelector(".session-title");
      const sessionName = titleEl ? titleEl.textContent.trim() : "Sesión Didáctica";
      const targetHref = link.getAttribute("href") || "sesion.html";
      openModal(sessionName, targetHref);
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (dismissBtn) dismissBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/* ==========================================================================
   3. Lista de verificación de hardware con persistencia local (sesion1.html)
   ========================================================================== */
function initKnowledgeBaseChecklist() {
  const checkboxes = Array.from(document.querySelectorAll("[data-check-id]"));
  const progressValue = document.getElementById("progressValue");
  const progressFill = document.getElementById("progressFill");
  const resetBtn = document.getElementById("resetChecklistBtn");

  if (checkboxes.length === 0) return;

  const STORAGE_KEY = "arq_pc_s1_checklist";

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si el almacenamiento local no está disponible
    }
  }

  function updateProgress() {
    const checkedCount = checkboxes.filter((cb) => cb.checked).length;
    const pct = Math.round((checkedCount / checkboxes.length) * 100);
    if (progressValue) progressValue.textContent = `${pct}% (${checkedCount}/${checkboxes.length})`;
    if (progressFill) progressFill.style.width = `${pct}%`;
  }

  const saved = loadState();
  checkboxes.forEach((cb) => {
    const id = cb.getAttribute("data-check-id");
    if (id && saved[id]) {
      cb.checked = true;
    }

    cb.addEventListener("change", () => {
      const nextState = loadState();
      if (id) nextState[id] = cb.checked;
      saveState(nextState);
      updateProgress();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      checkboxes.forEach((cb) => {
        cb.checked = false;
      });
      saveState({});
      updateProgress();
    });
  }

  updateProgress();
}

/* ==========================================================================
   4. Filtro de matriz de Troubleshooting (sesion1.html)
   ========================================================================== */
function initTroubleshootingFilter() {
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
  const rows = Array.from(document.querySelectorAll("#troubleshootingTable tbody tr"));

  if (filterButtons.length === 0 || rows.length === 0) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      rows.forEach((row) => {
        const category = row.getAttribute("data-category") || "";
        const visible = selected === "all" || category === selected;
        row.style.display = visible ? "" : "none";
      });
    });
  });
}

/* ==========================================================================
   5. Bitácora del alumno: guardado local y exportación a .txt (sesion1.html)
   ========================================================================== */
function initStudentNotes() {
  const textarea = document.getElementById("studentNotes");
  const saveBtn = document.getElementById("saveNotesBtn");
  const exportBtn = document.getElementById("exportNotesBtn");
  const feedback = document.getElementById("notesFeedback");

  if (!textarea) return;

  const NOTES_KEY = "arq_pc_s1_notes";

  try {
    const existing = localStorage.getItem(NOTES_KEY);
    if (existing !== null) {
      textarea.value = existing;
    }
  } catch {
    // Sin acceso a localStorage
  }

  function showFeedback(message) {
    if (!feedback) return;
    feedback.textContent = message;
    window.clearTimeout(showFeedback._timer);
    showFeedback._timer = window.setTimeout(() => {
      feedback.textContent = "";
    }, 3000);
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      try {
        localStorage.setItem(NOTES_KEY, textarea.value);
        showFeedback("Nota guardada en este navegador.");
      } catch {
        showFeedback("No se pudo guardar localmente.");
      }
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const content = [
        "ARQUITECTURA DEL COMPUTADOR — SESIÓN DIDÁCTICA 1",
        "Bitácora de Soporte Técnico y Hardware",
        "================================================",
        "",
        textarea.value.trim() || "(Sin anotaciones registradas)",
        ""
      ].join("\n");

      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "sesion1-bitacora-hardware.txt";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      showFeedback("Archivo .txt descargado.");
    });
  }
}

/* ==========================================================================
   6. Resaltado activo en el índice lateral según sección visible (sesion1.html)
   ========================================================================== */
function initTocHighlight() {
  const tocLinks = Array.from(document.querySelectorAll(".kb-toc a[href^='#']"));
  if (tocLinks.length === 0 || !("IntersectionObserver" in window)) return;

  const sections = tocLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        tocLinks.forEach((link) => {
          link.classList.toggle("is-current", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-20% 0px -65% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* ==========================================================================
   7. Visor ampliado a pantalla completa (Lightbox) para infografía (sesion1.html)
   ========================================================================== */
function initInfographicLightbox() {
  const trigger = document.getElementById("infographicTrigger");
  const openBtn = document.getElementById("openLightboxBtn");
  const lightbox = document.getElementById("imageLightbox");
  const lightboxImg = document.getElementById("lightboxImage");
  const closeBtn = document.getElementById("closeLightboxBtn");
  const zoomBtn = document.getElementById("toggleZoomBtn");
  const stage = document.getElementById("lightboxStage");

  if (!lightbox || !lightboxImg) return;

  let lastFocused = null;

  function setZoom(zoomed) {
    lightboxImg.classList.toggle("is-zoomed", zoomed);
    if (zoomBtn) {
      zoomBtn.textContent = zoomed ? "Ajustar al ancho" : "Ampliar zoom";
      zoomBtn.setAttribute("aria-pressed", String(zoomed));
    }
  }

  function openLightbox() {
    lastFocused = document.activeElement;
    setZoom(false);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (stage) stage.scrollTop = 0;
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    setZoom(false);
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (trigger) trigger.addEventListener("click", openLightbox);
  if (openBtn) openBtn.addEventListener("click", openLightbox);
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);

  if (zoomBtn) {
    zoomBtn.addEventListener("click", () => {
      setZoom(!lightboxImg.classList.contains("is-zoomed"));
    });
  }

  lightboxImg.addEventListener("click", () => {
    setZoom(!lightboxImg.classList.contains("is-zoomed"));
  });

  if (stage) {
    stage.addEventListener("click", (event) => {
      if (event.target === stage) closeLightbox();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

/* ==========================================================================
   8. Visor camuflado de láminas en <canvas> (Sección 03 - sesion1.html)
   ========================================================================== */
function initPresentationViewer() {
  const shell = document.getElementById("slideViewerShell");
  const container = document.getElementById("slideViewerContainer");
  const pagesHost = document.getElementById("slidePages");
  const statusEl = document.getElementById("slideViewerStatus");
  const indicatorEl = document.getElementById("slideIndicator");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomResetBtn = document.getElementById("zoomResetBtn");
  const zoomInBtn = document.getElementById("zoomInBtn");
  const fullscreenBtn = document.getElementById("viewerFullscreenBtn");

  if (!shell || !container || !pagesHost) return;

  const DOC_PATH = "assets/Arquitectura_del_Computador.pdf";
  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 2.0;
  const ZOOM_STEP = 0.25;

  let docInstance = null;
  let zoomLevel = 1.0;
  let renderSequence = 0;
  let scrollRafId = 0;

  function updateZoomButtons() {
    if (zoomOutBtn) zoomOutBtn.disabled = zoomLevel <= MIN_ZOOM;
    if (zoomInBtn) zoomInBtn.disabled = zoomLevel >= MAX_ZOOM;
    if (zoomResetBtn) {
      zoomResetBtn.classList.toggle("is-zoom-active", Math.abs(zoomLevel - 1.0) < 0.01);
    }
  }

  function updateSlideIndicator() {
    if (!indicatorEl || !docInstance) return;
    const canvases = Array.from(pagesHost.querySelectorAll(".slide-canvas"));
    const total = docInstance.numPages;

    if (canvases.length === 0) {
      indicatorEl.textContent = `Lámina 1 / ${total}`;
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const anchorY = containerRect.top + containerRect.height * 0.35;
    let activeSlide = 1;
    let bestDistance = Infinity;

    canvases.forEach((canvas, idx) => {
      const rect = canvas.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - anchorY);
      if (dist < bestDistance) {
        bestDistance = dist;
        activeSlide = idx + 1;
      }
    });

    indicatorEl.textContent = `Lámina ${activeSlide} / ${total}`;
  }

  async function renderAllSlides(preserveScrollRatio = false) {
    if (!docInstance) return;
    const currentSeq = ++renderSequence;

    const maxScrollBefore = Math.max(1, container.scrollHeight - container.clientHeight);
    const scrollRatio = preserveScrollRatio ? container.scrollTop / maxScrollBefore : 0;

    const availableWidth = Math.max(320, container.clientWidth - 64);
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    const fragment = document.createDocumentFragment();

    for (let pageNum = 1; pageNum <= docInstance.numPages; pageNum += 1) {
      if (currentSeq !== renderSequence) return;

      const page = await docInstance.getPage(pageNum);
      if (currentSeq !== renderSequence) return;

      const baseViewport = page.getViewport({ scale: 1 });
      const fitScale = Math.min(availableWidth / baseViewport.width, 1.45);
      const logicalScale = fitScale * zoomLevel;
      const logicalViewport = page.getViewport({ scale: logicalScale });
      const outputViewport = page.getViewport({ scale: logicalScale * dpr });

      const canvas = document.createElement("canvas");
      canvas.className = "slide-canvas";
      canvas.width = Math.floor(outputViewport.width);
      canvas.height = Math.floor(outputViewport.height);
      canvas.style.width = `${Math.floor(logicalViewport.width)}px`;
      canvas.style.height = `${Math.floor(logicalViewport.height)}px`;
      canvas.setAttribute("aria-label", `Lámina ${pageNum} de ${docInstance.numPages}`);

      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        await page.render({
          canvasContext: ctx,
          viewport: outputViewport,
        }).promise;
      }

      if (currentSeq !== renderSequence) return;
      fragment.appendChild(canvas);
    }

    pagesHost.replaceChildren(fragment);
    if (statusEl) statusEl.hidden = true;

    if (preserveScrollRatio) {
      const maxScrollAfter = Math.max(0, container.scrollHeight - container.clientHeight);
      container.scrollTop = Math.round(scrollRatio * maxScrollAfter);
    }

    updateSlideIndicator();
  }

  function setExpanded(expanded) {
    shell.classList.toggle("is-fullscreen", expanded);
    document.body.style.overflow = expanded ? "hidden" : "";
    if (fullscreenBtn) {
      fullscreenBtn.textContent = expanded
        ? "Salir de pantalla completa"
        : "Ver en pantalla completa";
    }
    if (docInstance) {
      window.requestAnimationFrame(() => {
        renderAllSlides(true);
      });
    }
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      if (zoomLevel <= MIN_ZOOM) return;
      zoomLevel = Math.max(MIN_ZOOM, Number((zoomLevel - ZOOM_STEP).toFixed(2)));
      updateZoomButtons();
      renderAllSlides(true);
    });
  }

  if (zoomResetBtn) {
    zoomResetBtn.addEventListener("click", () => {
      if (Math.abs(zoomLevel - 1.0) < 0.01) return;
      zoomLevel = 1.0;
      updateZoomButtons();
      renderAllSlides(true);
    });
  }

  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => {
      if (zoomLevel >= MAX_ZOOM) return;
      zoomLevel = Math.min(MAX_ZOOM, Number((zoomLevel + ZOOM_STEP).toFixed(2)));
      updateZoomButtons();
      renderAllSlides(true);
    });
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", () => {
      setExpanded(!shell.classList.contains("is-fullscreen"));
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && shell.classList.contains("is-fullscreen")) {
      setExpanded(false);
    }
  });

  container.addEventListener("scroll", () => {
    if (scrollRafId) return;
    scrollRafId = window.requestAnimationFrame(() => {
      scrollRafId = 0;
      updateSlideIndicator();
    });
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    if (!docInstance) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      renderAllSlides(true);
    }, 150);
  });

  updateZoomButtons();

  if (typeof window.pdfjsLib === "undefined") {
    if (statusEl) {
      statusEl.textContent = "No se pudo inicializar el motor de láminas. Verifica tu conexión e inténtalo de nuevo.";
      statusEl.hidden = false;
    }
    return;
  }

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  window.pdfjsLib
    .getDocument(DOC_PATH)
    .promise.then((loadedDoc) => {
      docInstance = loadedDoc;
      if (indicatorEl) {
        indicatorEl.textContent = `Lámina 1 / ${docInstance.numPages}`;
      }
      return renderAllSlides(false);
    })
    .catch(() => {
      if (statusEl) {
        statusEl.textContent =
          "Aún no se encuentra disponible el archivo de láminas en la carpeta de recursos.";
        statusEl.hidden = false;
      }
    });
}

/* ==========================================================================
   9. Controles de lectura para el Ensayo Crítico (Sección 04 - sesion1.html)
   ========================================================================== */
function initEssayReader() {
  const article = document.getElementById("essayArticle");
  const decBtn = document.getElementById("essayFontDecBtn");
  const resetBtn = document.getElementById("essayFontResetBtn");
  const incBtn = document.getElementById("essayFontIncBtn");
  const themeBtn = document.getElementById("essayThemeToggleBtn");

  if (!article) return;

  const MIN_SCALE = 0.85;
  const MAX_SCALE = 1.35;
  const STEP = 0.1;
  let fontScale = 1.0;

  function applyScale() {
    article.style.setProperty("--essay-font-scale", String(fontScale));
    if (decBtn) decBtn.disabled = fontScale <= MIN_SCALE + 0.001;
    if (incBtn) incBtn.disabled = fontScale >= MAX_SCALE - 0.001;
    if (resetBtn) {
      resetBtn.classList.toggle("is-zoom-active", Math.abs(fontScale - 1.0) < 0.01);
    }
  }

  if (decBtn) {
    decBtn.addEventListener("click", () => {
      if (fontScale <= MIN_SCALE) return;
      fontScale = Math.max(MIN_SCALE, Number((fontScale - STEP).toFixed(2)));
      applyScale();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      fontScale = 1.0;
      applyScale();
    });
  }

  if (incBtn) {
    incBtn.addEventListener("click", () => {
      if (fontScale >= MAX_SCALE) return;
      fontScale = Math.min(MAX_SCALE, Number((fontScale + STEP).toFixed(2)));
      applyScale();
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isLight = article.classList.toggle("is-light-mode");
      themeBtn.setAttribute("aria-pressed", String(isLight));
      themeBtn.textContent = isLight ? "Modo oscuro" : "Modo claro";
    });
  }

  applyScale();
}

/* ==========================================================================
   10. Widget Comparativo Interactivo (Sección 02 - sesion2.html)
   ========================================================================== */
function initSpecsComparisonWidget() {
  const widget = document.getElementById("specsWidget");
  const table = document.getElementById("specsTable");
  const densityBtn = document.getElementById("specsDensityBtn");
  const filterButtons = Array.from(document.querySelectorAll(".ext-filter-btn[data-team]"));

  if (!widget || !table) return;

  const rows = Array.from(table.querySelectorAll("tbody tr"));
  const allCells = Array.from(table.querySelectorAll("th[data-col], td[data-col]"));
  const insightCards = Array.from(widget.querySelectorAll(".ext-insight-card[data-spec-card]"));

  // Filtrar / resaltar columnas por equipo
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedTeam = btn.getAttribute("data-team") || "all";
      widget.setAttribute("data-active-team", selectedTeam);

      filterButtons.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      allCells.forEach((cell) => {
        const col = cell.getAttribute("data-col");
        if (col === "feature") return;

        if (selectedTeam === "all") {
          cell.classList.remove("is-col-hidden", "is-col-highlighted");
        } else if (col === selectedTeam) {
          cell.classList.remove("is-col-hidden");
          cell.classList.add("is-col-highlighted");
        } else {
          cell.classList.add("is-col-hidden");
          cell.classList.remove("is-col-highlighted");
        }
      });
    });
  });

  // Clic (o Enter/Espacio) en cualquier fila para resaltarla y comparar valores
  rows.forEach((row) => {
    function toggleRowHighlight() {
      const willSelect = !row.classList.contains("is-row-selected");
      rows.forEach((r) => r.classList.remove("is-row-selected"));
      insightCards.forEach((card) => card.classList.remove("is-card-highlighted"));

      if (willSelect) {
        row.classList.add("is-row-selected");
        const specKey = row.getAttribute("data-spec");
        if (specKey) {
          const matchingCard = widget.querySelector(`.ext-insight-card[data-spec-card="${specKey}"]`);
          if (matchingCard) matchingCard.classList.add("is-card-highlighted");
        }
      }
    }

    row.addEventListener("click", toggleRowHighlight);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleRowHighlight();
      }
    });
  });

  // Alternar entre vista expandida y vista compacta
  if (densityBtn) {
    densityBtn.addEventListener("click", () => {
      const isCompact = widget.getAttribute("data-density") === "compact";
      const nextDensity = isCompact ? "expanded" : "compact";
      widget.setAttribute("data-density", nextDensity);
      densityBtn.setAttribute("aria-pressed", String(nextDensity === "compact"));
      densityBtn.textContent =
        nextDensity === "compact" ? "Vista expandida" : "Vista compacta";
    });
  }
}

/* ==========================================================================
   11. Respaldo visual elegante para fotografía en credencial (estudiante.html)
   ========================================================================== */
function initStudentPhotoFallback() {
  const img = document.getElementById("studentPhotoImg");
  const fallback = document.getElementById("studentPhotoFallback");

  if (!img || !fallback) return;

  function showFallback() {
    img.hidden = true;
    fallback.hidden = false;
  }

  function showPhoto() {
    img.hidden = false;
    fallback.hidden = true;
  }

  img.addEventListener("error", showFallback);
  img.addEventListener("load", showPhoto);

  if (img.complete && img.naturalWidth === 0) {
    showFallback();
  }
}

/* ==========================================================================
   12. Buzón de Sugerencias y Correcciones del Docente (index / sesion1 / sesion2)
   ========================================================================== */
function initTeacherFeedbackForm() {
  const form = document.getElementById("teacherFeedbackForm");
  const sessionInput = document.getElementById("evaluatedSessionInput");
  const commentsInput = document.getElementById("teacherComments");
  const submitBtn = document.getElementById("sendFeedbackBtn");
  const mailtoBtn = document.getElementById("openMailtoBtn");
  const statusEl = document.getElementById("feedbackStatus");

  if (!form || !commentsInput || !sessionInput) return;

  const TARGET_EMAIL = "samuel.tg007@gmail.com";
  const AJAX_ENDPOINT = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;
  const DEFAULT_SUBJECT = "Retroalimentación Portafolio Arquitectura del Computador";

  function setStatus(type, message) {
    if (!statusEl) return;
    statusEl.className = `feedback-status is-${type}`;
    statusEl.textContent = message;
    statusEl.hidden = false;
  }

  function getEvaluatedSession() {
    return (sessionInput.value || "").trim() || "Portafolio General";
  }

  function getBaseSubject() {
    const subjectField = form.querySelector('input[name="_subject"]');
    return (subjectField && subjectField.value) || DEFAULT_SUBJECT;
  }

  function buildMailtoUrl() {
    const evaluatedSession = getEvaluatedSession();
    const subject = `${getBaseSubject()} — ${evaluatedSession}`;
    const comments = commentsInput.value.trim();

    const bodyLines = [
      `Sección evaluada: ${evaluatedSession}`,
      "",
      "Sugerencias o Correcciones:",
      comments || "(Escriba aquí sus observaciones)"
    ];

    return `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
  }

  function triggerMailto() {
    const anchor = document.createElement("a");
    anchor.href = buildMailtoUrl();
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  if (mailtoBtn) {
    mailtoBtn.addEventListener("click", () => {
      triggerMailto();
      setStatus("info", "Se abrió su cliente de correo con los datos precargados.");
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const comments = commentsInput.value.trim();
    if (!comments) {
      commentsInput.focus();
      setStatus("error", "Por favor escriba sus sugerencias o correcciones antes de enviar.");
      return;
    }

    const captchaField = form.querySelector('input[name="_captcha"]');
    const evaluatedSession = getEvaluatedSession();

    const payload = {
      _subject: `${getBaseSubject()} — ${evaluatedSession}`,
      _captcha: (captchaField && captchaField.value) || "false",
      sesion_evaluada: evaluatedSession,
      Observaciones: comments
    };

    const originalLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando observación...";
    }
    setStatus("info", "Enviando retroalimentación al correo del estudiante...");

    try {
      const response = await fetch(AJAX_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => null);
      const isSuccess =
        response.ok &&
        result &&
        result.success !== false &&
        result.success !== "false";

      if (!isSuccess) {
        throw new Error((result && result.message) || "No se pudo completar el envío por red");
      }

      setStatus("success", "¡Observación enviada correctamente a samuel.tg007@gmail.com!");
      commentsInput.value = "";
    } catch {
      setStatus(
        "warning",
        "No fue posible enviar automáticamente por red. Se abrirá su cliente de correo como respaldo."
      );
      triggerMailto();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
}

