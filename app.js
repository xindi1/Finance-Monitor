const STORAGE_KEY = "financeMonitorDataV2";

const initialData = {
  snapshots: [],
  obligations: [],
  assets: [],
  actions: []
};

let state = loadState();

const els = {
  currentDate: document.getElementById("currentDate"),

  summaryCash: document.getElementById("summaryCash"),
  summaryInflow: document.getElementById("summaryInflow"),
  summaryOutflow: document.getElementById("summaryOutflow"),
  summaryPressure: document.getElementById("summaryPressure"),
  summaryDueSoon: document.getElementById("summaryDueSoon"),
  summaryActionToday: document.getElementById("summaryActionToday"),
  summaryAssetCount: document.getElementById("summaryAssetCount"),
  summaryWeekActions: document.getElementById("summaryWeekActions"),
  todayStrip: document.getElementById("todayStrip"),

  snapshotForm: document.getElementById("snapshotForm"),
  snapshotDate: document.getElementById("snapshotDate"),
  availableCash: document.getElementById("availableCash"),
  upcomingInflow: document.getElementById("upcomingInflow"),
  upcomingOutflow: document.getElementById("upcomingOutflow"),
  daysUntilPayday: document.getElementById("daysUntilPayday"),
  pressureLevel: document.getElementById("pressureLevel"),
  snapshotNotes: document.getElementById("snapshotNotes"),
  snapshotHistory: document.getElementById("snapshotHistory"),
  snapshotSort: document.getElementById("snapshotSort"),

  obligationForm: document.getElementById("obligationForm"),
  obligationId: document.getElementById("obligationId"),
  obligationTitle: document.getElementById("obligationTitle"),
  obligationCategory: document.getElementById("obligationCategory"),
  obligationAmount: document.getElementById("obligationAmount"),
  obligationDueDate: document.getElementById("obligationDueDate"),
  obligationStatus: document.getElementById("obligationStatus"),
  obligationNotes: document.getElementById("obligationNotes"),
  obligationStatusFilter: document.getElementById("obligationStatusFilter"),
  obligationSort: document.getElementById("obligationSort"),
  obligationsList: document.getElementById("obligationsList"),
  cancelObligationEdit: document.getElementById("cancelObligationEdit"),

  assetForm: document.getElementById("assetForm"),
  assetId: document.getElementById("assetId"),
  assetTitle: document.getElementById("assetTitle"),
  assetCategory: document.getElementById("assetCategory"),
  assetStage: document.getElementById("assetStage"),
  assetUpdated: document.getElementById("assetUpdated"),
  assetNotes: document.getElementById("assetNotes"),
  assetCategoryFilter: document.getElementById("assetCategoryFilter"),
  assetStageFilter: document.getElementById("assetStageFilter"),
  assetSort: document.getElementById("assetSort"),
  assetsList: document.getElementById("assetsList"),
  cancelAssetEdit: document.getElementById("cancelAssetEdit"),

  actionForm: document.getElementById("actionForm"),
  actionId: document.getElementById("actionId"),
  actionDate: document.getElementById("actionDate"),
  actionTime: document.getElementById("actionTime"),
  actionTitle: document.getElementById("actionTitle"),
  actionCategory: document.getElementById("actionCategory"),
  actionMomentum: document.getElementById("actionMomentum"),
  actionNotes: document.getElementById("actionNotes"),
  actionCategoryFilter: document.getElementById("actionCategoryFilter"),
  actionMomentumFilter: document.getElementById("actionMomentumFilter"),
  actionSort: document.getElementById("actionSort"),
  actionsList: document.getElementById("actionsList"),
  cancelActionEdit: document.getElementById("cancelActionEdit"),

  exportBtn: document.getElementById("exportBtn"),
  importInput: document.getElementById("importInput")
};

init();

function init() {
  setTodayDefaults();
  bindEvents();
  renderAll();
  registerServiceWorker();
}

function bindEvents() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  els.snapshotForm.addEventListener("submit", handleSnapshotSave);
  els.obligationForm.addEventListener("submit", handleObligationSave);
  els.assetForm.addEventListener("submit", handleAssetSave);
  els.actionForm.addEventListener("submit", handleActionSave);

  els.snapshotSort.addEventListener("change", renderSnapshots);
  els.obligationStatusFilter.addEventListener("change", renderObligations);
  els.obligationSort.addEventListener("change", renderObligations);

  els.assetCategoryFilter.addEventListener("change", renderAssets);
  els.assetStageFilter.addEventListener("change", renderAssets);
  els.assetSort.addEventListener("change", renderAssets);

  els.actionCategoryFilter.addEventListener("change", renderActions);
  els.actionMomentumFilter.addEventListener("change", renderActions);
  els.actionSort.addEventListener("change", renderActions);

  els.cancelObligationEdit.addEventListener("click", resetObligationForm);
  els.cancelAssetEdit.addEventListener("click", resetAssetForm);
  els.cancelActionEdit.addEventListener("click", resetActionForm);

  els.exportBtn.addEventListener("click", exportJSON);
  els.importInput.addEventListener("change", importJSON);
}

function setTodayDefaults() {
  const today = formatDateInput(new Date());
  els.currentDate.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  if (!els.snapshotDate.value) els.snapshotDate.value = today;
  if (!els.assetUpdated.value) els.assetUpdated.value = today;
  if (!els.actionDate.value) els.actionDate.value = today;
}

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

function handleSnapshotSave(e) {
  e.preventDefault();

  const snapshot = {
    id: cryptoId(),
    date: els.snapshotDate.value,
    availableCash: numberOrZero(els.availableCash.value),
    upcomingInflow: numberOrZero(els.upcomingInflow.value),
    upcomingOutflow: numberOrZero(els.upcomingOutflow.value),
    daysUntilPayday: parseInt(els.daysUntilPayday.value || "0", 10),
    pressureLevel: els.pressureLevel.value,
    notes: els.snapshotNotes.value.trim(),
    createdAt: new Date().toISOString()
  };

  state.snapshots.unshift(snapshot);
  persist();
  els.snapshotForm.reset();
  setTodayDefaults();
  renderAll();
}

function handleObligationSave(e) {
  e.preventDefault();

  const id = els.obligationId.value || cryptoId();

  const entry = {
    id,
    title: els.obligationTitle.value.trim(),
    category: els.obligationCategory.value,
    amount: numberOrZero(els.obligationAmount.value),
    dueDate: els.obligationDueDate.value,
    status: els.obligationStatus.value,
    notes: els.obligationNotes.value.trim(),
    createdAt: findCreatedAt(state.obligations, id)
  };

  upsert("obligations", entry);
  persist();
  resetObligationForm();
  renderAll();
}

function handleAssetSave(e) {
  e.preventDefault();

  const id = els.assetId.value || cryptoId();

  const entry = {
    id,
    title: els.assetTitle.value.trim(),
    category: els.assetCategory.value,
    stage: els.assetStage.value,
    notes: els.assetNotes.value.trim(),
    lastUpdated: els.assetUpdated.value,
    createdAt: findCreatedAt(state.assets, id)
  };

  upsert("assets", entry);
  persist();
  resetAssetForm();
  renderAll();
}

function handleActionSave(e) {
  e.preventDefault();

  const id = els.actionId.value || cryptoId();

  const entry = {
    id,
    date: els.actionDate.value,
    time: els.actionTime.value,
    title: els.actionTitle.value.trim(),
    category: els.actionCategory.value,
    momentum: els.actionMomentum.value,
    notes: els.actionNotes.value.trim(),
    createdAt: findCreatedAt(state.actions, id)
  };

  upsert("actions", entry);
  persist();
  resetActionForm();
  renderAll();
}

function upsert(collectionKey, item) {
  const index = state[collectionKey].findIndex(entry => entry.id === item.id);
  if (index >= 0) {
    state[collectionKey][index] = item;
  } else {
    state[collectionKey].push(item);
  }
}

function renderAll() {
  renderDashboard();
  renderSnapshots();
  renderObligations();
  renderAssets();
  renderActions();
}

function renderDashboard() {
  const latestSnapshot = getLatestSnapshot();
  els.summaryCash.textContent = money(latestSnapshot?.availableCash || 0);
  els.summaryInflow.textContent = money(latestSnapshot?.upcomingInflow || 0);
  els.summaryOutflow.textContent = money(latestSnapshot?.upcomingOutflow || 0);
  els.summaryPressure.textContent = latestSnapshot?.pressureLevel || "—";
  els.summaryPressure.className = `summary-value pressure-badge ${pressureClass(latestSnapshot?.pressureLevel || "")}`;

  const dueSoonCount = state.obligations.filter(o => {
    if (o.status !== "Upcoming") return false;
    const days = diffDays(todayDateString(), o.dueDate);
    return days >= 0 && days <= 7;
  }).length;

  els.summaryDueSoon.textContent = String(dueSoonCount);
  els.summaryAssetCount.textContent = String(state.assets.length);
  els.summaryActionToday.textContent = hasActionToday() ? "Yes" : "No";
  els.summaryWeekActions.textContent = String(actionsThisWeekCount());

  if (!latestSnapshot) {
    els.todayStrip.textContent = "No snapshot saved yet. Start with today’s financial reality: cash, inflow, outflow, and pressure.";
    return;
  }

  const paydayText =
    latestSnapshot.daysUntilPayday === 0
      ? "Payday today."
      : `${latestSnapshot.daysUntilPayday} day${latestSnapshot.daysUntilPayday === 1 ? "" : "s"} until payday.`;

  els.todayStrip.textContent =
    `${money(latestSnapshot.availableCash)} available. ${money(latestSnapshot.upcomingInflow)} incoming, ${money(latestSnapshot.upcomingOutflow)} outgoing. Pressure: ${latestSnapshot.pressureLevel}. ${paydayText}`;
}

function renderSnapshots() {
  let items = [...state.snapshots];

  if (els.snapshotSort.value === "oldest") {
    items.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else {
    items.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  if (!items.length) {
    els.snapshotHistory.innerHTML = emptyState("No snapshot history yet.");
    return;
  }

  els.snapshotHistory.innerHTML = items.map(item => `
    <article class="item-card">
      <div class="item-top">
        <div>
          <h4 class="item-title">${escapeHtml(formatDisplayDate(item.date))}</h4>
          <div class="badges">
            <span class="badge">${escapeHtml(money(item.availableCash))} cash</span>
            <span class="badge">${escapeHtml(money(item.upcomingInflow))} inflow</span>
            <span class="badge">${escapeHtml(money(item.upcomingOutflow))} outflow</span>
            <span class="badge ${pressureClass(item.pressureLevel)}">${escapeHtml(item.pressureLevel)}</span>
          </div>
        </div>
      </div>
      <div class="item-meta">${escapeHtml(item.daysUntilPayday)} day(s) until payday</div>
      ${item.notes ? `<div class="item-notes">${escapeHtml(item.notes)}</div>` : ""}
    </article>
  `).join("");
}

function renderObligations() {
  let items = [...state.obligations];

  const statusFilter = els.obligationStatusFilter.value;
  if (statusFilter !== "All") {
    items = items.filter(item => item.status === statusFilter);
  }

  if (els.obligationSort.value === "newest") {
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (els.obligationSort.value === "oldest") {
    items.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else {
    items.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }

  if (!items.length) {
    els.obligationsList.innerHTML = emptyState("No obligations match your current filter.");
    return;
  }

  els.obligationsList.innerHTML = items.map(item => `
    <article class="item-card">
      <div class="item-top">
        <div>
          <h4 class="item-title">${escapeHtml(item.title)}</h4>
          <div class="badges">
            <span class="badge">${escapeHtml(item.category)}</span>
            <span class="badge">${escapeHtml(money(item.amount))}</span>
            <span class="badge">${escapeHtml(item.status)}</span>
          </div>
        </div>
      </div>
      <div class="item-meta">Due ${escapeHtml(formatDisplayDate(item.dueDate))}</div>
      ${item.notes ? `<div class="item-notes">${escapeHtml(item.notes)}</div>` : ""}
      <div class="item-actions">
        <button class="small-btn" onclick="editObligation('${item.id}')">Edit</button>
        <button class="small-btn" onclick="deleteObligation('${item.id}')">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderAssets() {
  let items = [...state.assets];

  const categoryFilter = els.assetCategoryFilter.value;
  const stageFilter = els.assetStageFilter.value;

  if (categoryFilter !== "All") {
    items = items.filter(item => item.category === categoryFilter);
  }

  if (stageFilter !== "All") {
    items = items.filter(item => item.stage === stageFilter);
  }

  if (els.assetSort.value === "newest") {
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (els.assetSort.value === "oldest") {
    items.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else {
    items.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
  }

  if (!items.length) {
    els.assetsList.innerHTML = emptyState("No assets match your current filter.");
    return;
  }

  els.assetsList.innerHTML = items.map(item => `
    <article class="item-card">
      <div class="item-top">
        <div>
          <h4 class="item-title">${escapeHtml(item.title)}</h4>
          <div class="badges">
            <span class="badge">${escapeHtml(item.category)}</span>
            <span class="badge">${escapeHtml(item.stage)}</span>
          </div>
        </div>
      </div>
      <div class="item-meta">Last updated ${escapeHtml(formatDisplayDate(item.lastUpdated))}</div>
      ${item.notes ? `<div class="item-notes">${escapeHtml(item.notes)}</div>` : ""}
      <div class="item-actions">
        <button class="small-btn" onclick="editAsset('${item.id}')">Edit</button>
        <button class="small-btn" onclick="deleteAsset('${item.id}')">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderActions() {
  let items = [...state.actions];

  const categoryFilter = els.actionCategoryFilter.value;
  const momentumFilter = els.actionMomentumFilter.value;

  if (categoryFilter !== "All") {
    items = items.filter(item => item.category === categoryFilter);
  }

  if (momentumFilter !== "All") {
    items = items.filter(item => item.momentum === momentumFilter);
  }

  if (els.actionSort.value === "oldest") {
    items.sort((a, b) => combineDateTime(a) - combineDateTime(b));
  } else {
    items.sort((a, b) => combineDateTime(b) - combineDateTime(a));
  }

  if (!items.length) {
    els.actionsList.innerHTML = emptyState("No actions match your current filter.");
    return;
  }

  els.actionsList.innerHTML = items.map(item => `
    <article class="item-card ${item.momentum === "Major Progress" ? "major-progress" : ""}">
      <div class="item-top">
        <div>
          <h4 class="item-title">${escapeHtml(item.title)}</h4>
          <div class="badges">
            <span class="badge">${escapeHtml(item.category)}</span>
            <span class="badge">${escapeHtml(item.momentum)}</span>
          </div>
        </div>
      </div>
      <div class="item-meta">
        ${escapeHtml(formatDisplayDate(item.date))}${item.time ? ` · ${escapeHtml(item.time)}` : ""}
      </div>
      ${item.notes ? `<div class="item-notes">${escapeHtml(item.notes)}</div>` : ""}
      <div class="item-actions">
        <button class="small-btn" onclick="editAction('${item.id}')">Edit</button>
        <button class="small-btn" onclick="deleteAction('${item.id}')">Delete</button>
      </div>
    </article>
  `).join("");
}

function editObligation(id) {
  const item = state.obligations.find(entry => entry.id === id);
  if (!item) return;

  els.obligationId.value = item.id;
  els.obligationTitle.value = item.title;
  els.obligationCategory.value = item.category;
  els.obligationAmount.value = item.amount;
  els.obligationDueDate.value = item.dueDate;
  els.obligationStatus.value = item.status;
  els.obligationNotes.value = item.notes || "";

  switchTab("obligations");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function editAsset(id) {
  const item = state.assets.find(entry => entry.id === id);
  if (!item) return;

  els.assetId.value = item.id;
  els.assetTitle.value = item.title;
  els.assetCategory.value = item.category;
  els.assetStage.value = item.stage;
  els.assetUpdated.value = item.lastUpdated;
  els.assetNotes.value = item.notes || "";

  switchTab("assets");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function editAction(id) {
  const item = state.actions.find(entry => entry.id === id);
  if (!item) return;

  els.actionId.value = item.id;
  els.actionDate.value = item.date;
  els.actionTime.value = item.time || "";
  els.actionTitle.value = item.title;
  els.actionCategory.value = item.category;
  els.actionMomentum.value = item.momentum;
  els.actionNotes.value = item.notes || "";

  switchTab("actions");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteObligation(id) {
  if (!confirm("Delete this obligation?")) return;
  state.obligations = state.obligations.filter(item => item.id !== id);
  persist();
  renderAll();
}

function deleteAsset(id) {
  if (!confirm("Delete this asset?")) return;
  state.assets = state.assets.filter(item => item.id !== id);
  persist();
  renderAll();
}

function deleteAction(id) {
  if (!confirm("Delete this action?")) return;
  state.actions = state.actions.filter(item => item.id !== id);
  persist();
  renderAll();
}

function resetObligationForm() {
  els.obligationForm.reset();
  els.obligationId.value = "";
}

function resetAssetForm() {
  els.assetForm.reset();
  els.assetId.value = "";
  els.assetUpdated.value = formatDateInput(new Date());
}

function resetActionForm() {
  els.actionForm.reset();
  els.actionId.value = "";
  els.actionDate.value = formatDateInput(new Date());
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "finance-monitor-export.json";
  a.click();
  URL.revokeObjectURL(url);
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      state = {
        snapshots: Array.isArray(parsed.snapshots) ? parsed.snapshots : [],
        obligations: Array.isArray(parsed.obligations) ? parsed.obligations : [],
        assets: Array.isArray(parsed.assets) ? parsed.assets : [],
        actions: Array.isArray(parsed.actions) ? parsed.actions : []
      };
      persist();
      renderAll();
      resetObligationForm();
      resetAssetForm();
      resetActionForm();
      alert("Import successful.");
    } catch {
      alert("Import failed. Please use a valid Finance Monitor JSON export.");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(initialData);
    const parsed = JSON.parse(raw);
    return {
      snapshots: Array.isArray(parsed.snapshots) ? parsed.snapshots : [],
      obligations: Array.isArray(parsed.obligations) ? parsed.obligations : [],
      assets: Array.isArray(parsed.assets) ? parsed.assets : [],
      actions: Array.isArray(parsed.actions) ? parsed.actions : []
    };
  } catch {
    return structuredClone(initialData);
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getLatestSnapshot() {
  if (!state.snapshots.length) return null;
  return [...state.snapshots].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
}

function hasActionToday() {
  const today = todayDateString();
  return state.actions.some(item => item.date === today);
}

function actionsThisWeekCount() {
  const today = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 6);

  return state.actions.filter(item => {
    const d = new Date(`${item.date}T${item.time || "00:00"}`);
    return d >= startOfDay(sevenDaysAgo) && d <= endOfDay(today);
  }).length;
}

function findCreatedAt(collection, id) {
  return collection.find(item => item.id === id)?.createdAt || new Date().toISOString();
}

function numberOrZero(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

function money(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

function formatDateInput(date) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(`${dateString}T00:00`);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function todayDateString() {
  return formatDateInput(new Date());
}

function diffDays(fromDateStr, toDateStr) {
  const from = new Date(`${fromDateStr}T00:00`);
  const to = new Date(`${toDateStr}T00:00`);
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function combineDateTime(item) {
  return new Date(`${item.date}T${item.time || "00:00"}`);
}

function emptyState(message) {
  return `<div class="empty-state">${escapeHtml(message)}</div>`;
}

function pressureClass(level) {
  const normalized = (level || "").toLowerCase();
  if (normalized === "low") return "low";
  if (normalized === "medium") return "medium";
  if (normalized === "high") return "high";
  if (normalized === "critical") return "critical";
  return "";
}

function cryptoId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
}

window.editObligation = editObligation;
window.deleteObligation = deleteObligation;
window.editAsset = editAsset;
window.deleteAsset = deleteAsset;
window.editAction = editAction;
window.deleteAction = deleteAction;