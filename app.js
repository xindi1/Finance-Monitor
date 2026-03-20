const today = new Date().toLocaleDateString();
document.getElementById("date").innerText = today;

let data = JSON.parse(localStorage.getItem("finance")) || {
  snapshot: {},
  obligations: [],
  assets: [],
  actions: []
};

function save() {
  localStorage.setItem("finance", JSON.stringify(data));
  updateUI();
}

function showTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.classList.add("hidden"));
  document.getElementById(tab).classList.remove("hidden");
}

function saveSnapshot() {
  data.snapshot = {
    cash: snapCash.value,
    inflow: snapInflow.value,
    outflow: snapOutflow.value,
    pressure: snapPressure.value
  };
  save();
}

function addObligation() {
  data.obligations.push({
    title: oblTitle.value,
    amount: oblAmount.value,
    date: oblDate.value,
    status: oblStatus.value
  });
  save();
}

function addAsset() {
  data.assets.push({
    title: assetTitle.value,
    stage: assetStage.value,
    notes: assetNotes.value,
    updated: new Date().toISOString()
  });
  save();
}

function addAction() {
  const entry = {
    title: actionTitle.value,
    momentum: actionMomentum.value,
    notes: actionNotes.value,
    date: new Date().toISOString()
  };
  data.actions.push(entry);
  save();
}

function updateUI() {
  const s = data.snapshot;
  cash.innerText = s.cash || "-";
  inflow.innerText = s.inflow || "-";
  outflow.innerText = s.outflow || "-";
  pressure.innerText = s.pressure || "-";

  dueSoon.innerText = data.obligations.filter(o => o.status === "Upcoming").length;

  actionToday.innerText =
    data.actions.some(a => new Date(a.date).toDateString() === new Date().toDateString())
      ? "Yes" : "No";

  oblList.innerHTML = data.obligations.map((o, i) =>
    `<li>${o.title} - $${o.amount} (${o.status})
    <button onclick="deleteObl(${i})">X</button></li>`
  ).join("");

  assetList.innerHTML = data.assets.map(a =>
    `<li>${a.title} - ${a.stage}</li>`
  ).join("");

  actionList.innerHTML = data.actions.map(a =>
    `<li class="${a.momentum === 'Major Progress' ? 'major' : ''}">
    ${a.title} (${a.momentum})</li>`
  ).join("");
}

function deleteObl(i) {
  data.obligations.splice(i, 1);
  save();
}

function exportData() {
  const blob = new Blob([JSON.stringify(data)], {type: "application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "finance.json";
  a.click();
}

function importData(e) {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    data = JSON.parse(reader.result);
    save();
  };
  reader.readAsText(file);
}

updateUI();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}