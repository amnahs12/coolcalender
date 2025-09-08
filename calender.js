/* JavaScript: interactive calendar widget */
document.addEventListener("DOMContentLoaded", () => {
  // --- Helper & state ---
  const state = {
    month: JSON.parse(localStorage.getItem("widget-month")) ?? 9, 
    year: JSON.parse(localStorage.getItem("widget-year")) ?? 2025,
    events: JSON.parse(localStorage.getItem("widget-events") || "{}"),
    settings: JSON.parse(localStorage.getItem("widget-settings") || "{}")
  };

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const el = id => document.getElementById(id);

  // DOM refs
  const grid = el("grid");
  const cover = el("cover");
  const monthSelect = el("monthSelect");
  const yearInput = el("yearInput");
  const fontSelect = el("fontSelect");
  const coverUrl = el("coverUrl");
  const bgColor = el("bgColor");
  const outlineColor = el("outlineColor");
  const widgetWidth = el("widgetWidth");
  const cellHeight = el("cellHeight");
  const monthNumber = el("monthNumber");
  const monthName = el("monthName");
  const yearBig = el("yearBig");

  // initialize controls
  (function initControls() {
    months.forEach((m, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = m;
      if (i === state.month) o.selected = true;
      monthSelect.appendChild(o);
    });
    yearInput.value = state.year;

    // load saved settings
    if (state.settings.cover) {
      cover.style.background = `url('${state.settings.cover}') center/cover no-repeat`;
      coverUrl.value = state.settings.cover;
    }
    if (state.settings.bg) {
      document.documentElement.style.setProperty("--bg", state.settings.bg);
      bgColor.value = state.settings.bg;
    }
    if (state.settings.outline) {
      document.documentElement.style.setProperty("--outline", state.settings.outline);
      outlineColor.value = state.settings.outline;
    }
    if (state.settings.width) {
      document.documentElement.style.setProperty("--widget-width", state.settings.width + "px");
      widgetWidth.value = state.settings.width;
    }
    if (state.settings.cellHeight) {
      document.documentElement.style.setProperty("--cell-height", state.settings.cellHeight + "px");
      cellHeight.value = state.settings.cellHeight;
    }
    if (state.settings.font) {
      document.documentElement.style.setProperty("--font-family", state.settings.font);
      fontSelect.value = state.settings.font;
    }
  })();

  // --- Rendering calendar ---
  function daysInMonth(y, m) {
    return new Date(y, m + 1, 0).getDate();
  }
  function firstWeekday(y, m) {
    return new Date(y, m, 1).getDay();
  }

  function renderCalendar() {
    grid.innerHTML = "";
    const m = state.month;
    const y = state.year;

    monthName.textContent = months[m];
    monthNumber.textContent = m + 1;
    yearBig.textContent = y;

    const firstDay = firstWeekday(y, m);
    const totalDays = daysInMonth(y, m);

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement("div");
      empty.className = "day empty";
      grid.appendChild(empty);
    }

    for (let d = 1; d <= totalDays; d++) {
      const date = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayDiv = document.createElement("div");
      dayDiv.className = "day";
      dayDiv.dataset.date = date;

      const num = document.createElement("div");
      num.className = "day-num";
      num.textContent = d;
      dayDiv.appendChild(num);

      const evWrap = document.createElement("div");
      evWrap.className = "events";
      dayDiv.appendChild(evWrap);

      if (state.events[date]) {
        state.events[date].forEach(ev => {
          const pill = document.createElement("div");
          pill.className = `event-pill ${ev.type || "event"}`;
          pill.style.background = ev.color || "#888";
          pill.textContent = ev.title || "(no title)";
          pill.title = ev.type;
          pill.addEventListener("click", e => {
            e.stopPropagation();
            openModalFor(date);
          });
          evWrap.appendChild(pill);
        });
      }

      dayDiv.addEventListener("click", () => openModalFor(date));
      grid.appendChild(dayDiv);
    }

    const cells = grid.children.length;
    const rem = cells % 7;
    if (rem !== 0) {
      for (let i = 0; i < 7 - rem; i++) {
        const empty = document.createElement("div");
        empty.className = "day empty";
        grid.appendChild(empty);
      }
    }

    persist();
  }

  function persist() {
    localStorage.setItem("widget-events", JSON.stringify(state.events));
    localStorage.setItem("widget-month", JSON.stringify(state.month));
    localStorage.setItem("widget-year", JSON.stringify(state.year));
  }
  function persistSettings() {
    localStorage.setItem("widget-settings", JSON.stringify(state.settings));
  }

  renderCalendar();

  // star toggle button
  const toggleControls = document.createElement("button");
  toggleControls.id = "toggleControls";
  toggleControls.innerHTML = "⭐";
  document.body.appendChild(toggleControls);

  const controlsPanel = document.querySelector(".controls");
  toggleControls.addEventListener("click", () => {
    controlsPanel.classList.toggle("hidden");
    toggleControls.classList.toggle("glow");
  });

  // --- Month & Year controls ---
  monthSelect.addEventListener("change", () => {
    state.month = parseInt(monthSelect.value,);
    renderCalendar();
  });

  yearInput.addEventListener("change", () => {
    state.year = parseInt(yearInput.value, 10);
    renderCalendar();
  });

  // --- Customization controls ---
  coverUrl.addEventListener("input", () => {
    state.settings.cover = coverUrl.value;
    cover.style.background = `url('${state.settings.cover}') center/cover no-repeat`;
    persistSettings();
  });

  bgColor.addEventListener("input", () => {
    state.settings.bg = bgColor.value;
    document.documentElement.style.setProperty("--bg", state.settings.bg);
    persistSettings();
  });

  outlineColor.addEventListener("input", () => {
    state.settings.outline = outlineColor.value;
    document.documentElement.style.setProperty("--outline", state.settings.outline);
    persistSettings();
  });

  widgetWidth.addEventListener("input", () => {
    state.settings.width = widgetWidth.value;
    document.documentElement.style.setProperty("--widget-width", state.settings.width + "px");
    persistSettings();
  });

  cellHeight.addEventListener("input", () => {
    state.settings.cellHeight = cellHeight.value;
    document.documentElement.style.setProperty("--cell-height", state.settings.cellHeight + "px");
    persistSettings();
  });

  fontSelect.addEventListener("change", () => {
    state.settings.font = fontSelect.value;
    document.documentElement.style.setProperty("--font-family", state.settings.font);
    persistSettings();
  });
});


