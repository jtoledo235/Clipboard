const STORAGE_KEY = "cfbDynastyTracker_v1";

let data = loadData();

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { players: [], stats: [] };
  }
  try {
    const parsed = JSON.parse(raw);
    return {
      players: parsed.players || [],
      stats: parsed.stats || [],
    };
  } catch (e) {
    console.error("Could not read saved data, starting fresh.", e);
    return { players: [], stats: [] };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const CLASS_LABELS = {
  "FR": "Freshman",
  "RS-FR": "Redshirt Freshman",
  "SO": "Sophomore",
  "RS-SO": "Redshirt Sophomore",
  "JR": "Junior",
  "RS-JR": "Redshirt Junior",
  "SR": "Senior",
  "RS-SR": "Redshirt Senior",
};

function renderPlayers() {
  const tbody = document.getElementById("players-tbody");
  const emptyMsg = document.getElementById("players-empty");
  tbody.innerHTML = "";

  const sorted = [...data.players].sort((a, b) => a.name.localeCompare(b.name));

  sorted.forEach((player) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(player.name)}</td>
      <td>${escapeHtml(player.position)}</td>
      <td>${escapeHtml(CLASS_LABELS[player.classYear] || player.classYear)}</td>
      <td>${escapeHtml(String(player.rating))}</td>
      <td><button class="delete-btn" data-id="${player.id}">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

  emptyMsg.style.display = sorted.length === 0 ? "block" : "none";

  tbody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => deletePlayer(btn.dataset.id));
  });
}

function renderStatPlayerOptions() {
  const select = document.getElementById("stat-player");
  const previousValue = select.value;
  select.innerHTML = "";

  const sorted = [...data.players].sort((a, b) => a.name.localeCompare(b.name));

  if (sorted.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Add a player first";
    select.appendChild(opt);
    select.disabled = true;
    return;
  }

  select.disabled = false;
  sorted.forEach((player) => {
    const opt = document.createElement("option");
    opt.value = player.id;
    opt.textContent = `${player.name} (${player.position})`;
    select.appendChild(opt);
  });

  if (sorted.some((p) => p.id === previousValue)) {
    select.value = previousValue;
  }
}

function renderStats() {
  const tbody = document.getElementById("stats-tbody");
  const emptyMsg = document.getElementById("stats-empty");
  tbody.innerHTML = "";

  const playersById = Object.fromEntries(data.players.map((p) => [p.id, p]));

  const sorted = [...data.stats].sort((a, b) => b.season - a.season);

  sorted.forEach((stat) => {
    const player = playersById[stat.playerId];
    const playerName = player ? player.name : "(deleted player)";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(playerName)}</td>
      <td>${escapeHtml(String(stat.season))}</td>
      <td>${escapeHtml(String(stat.passingYards))}</td>
      <td>${escapeHtml(String(stat.rushingYards))}</td>
      <td>${escapeHtml(String(stat.receivingYards))}</td>
      <td>${escapeHtml(String(stat.touchdowns))}</td>
      <td>${escapeHtml(String(stat.tackles))}</td>
      <td><button class="delete-btn" data-id="${stat.id}">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

  emptyMsg.style.display = sorted.length === 0 ? "block" : "none";

  tbody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteStat(btn.dataset.id));
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function deletePlayer(id) {
  if (!confirm("Delete this player? This will also delete their season stats.")) {
    return;
  }
  data.players = data.players.filter((p) => p.id !== id);
  data.stats = data.stats.filter((s) => s.playerId !== id);
  saveData();
  renderAll();
}

function deleteStat(id) {
  if (!confirm("Delete this season stat entry?")) {
    return;
  }
  data.stats = data.stats.filter((s) => s.id !== id);
  saveData();
  renderAll();
}

function renderAll() {
  renderPlayers();
  renderStatPlayerOptions();
  renderStats();
}

document.getElementById("player-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("player-name").value.trim();
  const position = document.getElementById("player-position").value;
  const classYear = document.getElementById("player-class").value;
  const rating = Number(document.getElementById("player-rating").value);

  if (!name) return;

  data.players.push({
    id: makeId(),
    name,
    position,
    classYear,
    rating,
  });

  saveData();
  renderAll();
  e.target.reset();
  document.getElementById("player-name").focus();
});

document.getElementById("stat-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const playerId = document.getElementById("stat-player").value;
  if (!playerId) return;

  const season = Number(document.getElementById("stat-season").value);

  data.stats.push({
    id: makeId(),
    playerId,
    season,
    passingYards: Number(document.getElementById("stat-passing").value) || 0,
    rushingYards: Number(document.getElementById("stat-rushing").value) || 0,
    receivingYards: Number(document.getElementById("stat-receiving").value) || 0,
    touchdowns: Number(document.getElementById("stat-touchdowns").value) || 0,
    tackles: Number(document.getElementById("stat-tackles").value) || 0,
  });

  saveData();
  renderAll();

  const keepPlayer = document.getElementById("stat-player").value;
  e.target.reset();
  document.getElementById("stat-player").value = keepPlayer;
});

document.getElementById("export-btn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `cfb-dynasty-backup-${today}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("import-input").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed.players) || !Array.isArray(parsed.stats)) {
        throw new Error("File doesn't look like a valid backup.");
      }
      if (!confirm("This will replace all current data with the backup file. Continue?")) {
        return;
      }
      data = { players: parsed.players, stats: parsed.stats };
      saveData();
      renderAll();
      alert("Backup loaded successfully.");
    } catch (err) {
      alert("Sorry, that file couldn't be loaded: " + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

renderAll();
