const form = document.getElementById("routine-form");
const list = document.getElementById("routine-list");
const clockEl = document.getElementById("live-clock");
const progressText = document.getElementById("progress-text");
const resetDayBtn = document.getElementById("reset-day-btn");
const banner = document.getElementById("reminder-banner");
const reminderText = document.getElementById("reminder-text");
const dismissBtn = document.getElementById("dismiss-btn");

let routines = JSON.parse(localStorage.getItem("healthRoutines")) || [
  { id: 1, name: "Morning Multivitamin", dose: "1 tablet after breakfast", time: "08:00", taken: false, alerted: false },
  { id: 2, name: "Drink 2 Glasses of Water", dose: "Hydration check", time: "13:00", taken: false, alerted: false },
  { id: 3, name: "Evening Stretch & Meds", dose: "10 mins stretching", time: "20:00", taken: false, alerted: false }
];

function saveRoutines() {
  localStorage.setItem("healthRoutines", JSON.stringify(routines));
}

function playBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(660, ctx.currentTime);
  osc.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.35);
}

function renderRoutines() {
  routines.sort((a, b) => a.time.localeCompare(b.time));
  list.innerHTML = "";

  routines.forEach((item) => {
    const li = document.createElement("li");
    li.className = `routine-item ${item.taken ? "taken" : ""}`;

    li.innerHTML = `
      <div class="item-info">
        <input type="checkbox" ${item.taken ? "checked" : ""} onchange="toggleTaken(${item.id})">
        <div>
          <span class="item-title">${item.name}</span>
          <span class="item-meta">⏰ ${item.time}${item.dose ? " • " + item.dose : ""}</span>
        </div>
      </div>
      <button class="delete-btn" onclick="deleteItem(${item.id})" title="Remove">✕</button>
    `;
    list.appendChild(li);
  });

  const completedCount = routines.filter((r) => r.taken).length;
  progressText.textContent = `${completedCount} of ${routines.length} completed today`;
}

window.toggleTaken = function (id) {
  routines = routines.map((item) =>
    item.id === id ? { ...item, taken: !item.taken } : item
  );
  saveRoutines();
  renderRoutines();
};

window.deleteItem = function (id) {
  routines = routines.filter((item) => item.id !== id);
  saveRoutines();
  renderRoutines();
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("item-name").value.trim();
  const dose = document.getElementById("item-dose").value.trim();
  const time = document.getElementById("item-time").value;

  if (!name || !time) return;

  routines.push({
    id: Date.now(),
    name,
    dose,
    time,
    taken: false,
    alerted: false
  });

  saveRoutines();
  renderRoutines();
  form.reset();
});

resetDayBtn.addEventListener("click", () => {
  routines = routines.map((item) => ({ ...item, taken: false, alerted: false }));
  saveRoutines();
  renderRoutines();
});

dismissBtn.addEventListener("click", () => {
  banner.classList.add("hidden");
});

setInterval(() => {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const currentHHMM = now.toTimeString().slice(0, 5);

  routines.forEach((item) => {
    if (item.time === currentHHMM && !item.taken && !item.alerted) {
      item.alerted = true;
      saveRoutines();
      reminderText.textContent = `⏰ Reminder: ${item.name} (${item.dose || "Scheduled now"})`;
      banner.classList.remove("hidden");
      try { playBeep(); } catch (err) {}
    }
  });
}, 1000);

renderRoutines();

