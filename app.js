// Track: a board for job applications, kept in the browser.
const STORAGE_KEY = "track.apps.v1";

const COLUMNS = [
  { key: "applied", label: "Applied", color: "var(--applied)" },
  { key: "interview", label: "Interview", color: "var(--interview)" },
  { key: "offer", label: "Offer", color: "var(--offer)" },
  { key: "rejected", label: "Rejected", color: "var(--rejected)" }
];

const els = {
  form: document.getElementById("app-form"),
  company: document.getElementById("company"),
  role: document.getElementById("role"),
  applied: document.getElementById("applied"),
  link: document.getElementById("link"),
  formError: document.getElementById("form-error"),
  stats: document.getElementById("stats"),
  board: document.getElementById("board"),
  empty: document.getElementById("empty"),
  export: document.getElementById("export"),
  clear: document.getElementById("clear")
};

let apps = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  } catch (error) {
    /* storage blocked: the board still works for this visit */
  }
}

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function prettyDate(value) {
  if (!value) return "";
  const parts = value.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function daysSince(value) {
  const parts = value.split("-").map(Number);
  const then = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((start - then) / 86400000));
}

function renderStats() {
  const counts = COLUMNS.reduce((total, column) => {
    total[column.key] = apps.filter((app) => app.status === column.key).length;
    return total;
  }, {});
  const answered = counts.interview + counts.offer + counts.rejected;
  const rate = apps.length ? Math.round((answered / apps.length) * 100) : 0;

  const cards = [
    ["Applications", apps.length],
    ["Waiting", counts.applied],
    ["Interviews", counts.interview],
    ["Offers", counts.offer],
    ["Heard back", `${rate}%`]
  ];

  els.stats.innerHTML = "";
  cards.forEach(([label, value]) => {
    const box = document.createElement("div");
    box.className = "stat";
    const name = document.createElement("span");
    name.className = "label";
    name.textContent = label;
    const number = document.createElement("span");
    number.className = "value";
    number.textContent = value;
    box.append(name, number);
    els.stats.appendChild(box);
  });
}

function move(app, direction) {
  const index = COLUMNS.findIndex((column) => column.key === app.status);
  const next = index + direction;
  if (next < 0 || next >= COLUMNS.length) return;
  app.status = COLUMNS[next].key;
  save();
  render();
}

function renderBoard() {
  els.board.innerHTML = "";
  els.empty.hidden = apps.length > 0;

  COLUMNS.forEach((column, columnIndex) => {
    const box = document.createElement("section");
    box.className = "column";
    const heading = document.createElement("h3");
    const label = document.createElement("span");
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.style.background = column.color;
    label.append(dot, document.createTextNode(column.label));
    const count = document.createElement("span");
    count.className = "count";
    count.textContent = apps.filter((app) => app.status === column.key).length;
    heading.append(label, count);
    box.appendChild(heading);

    apps
      .filter((app) => app.status === column.key)
      .sort((a, b) => (a.applied < b.applied ? 1 : -1))
      .forEach((app) => {
        const item = document.createElement("article");
        item.className = "item";

        const company = document.createElement("span");
        company.className = "company";
        company.textContent = app.company;

        const role = document.createElement("span");
        role.className = "role";
        role.textContent = app.role;

        const date = document.createElement("span");
        date.className = "date";
        const waited = daysSince(app.applied);
        date.textContent = `Applied ${prettyDate(app.applied)}${waited ? ` · ${waited} day${waited > 1 ? "s" : ""} ago` : ""}`;

        const row = document.createElement("div");
        row.className = "row";

        if (columnIndex > 0) {
          const back = document.createElement("button");
          back.type = "button";
          back.textContent = "← back";
          back.addEventListener("click", () => move(app, -1));
          row.appendChild(back);
        }
        if (columnIndex < COLUMNS.length - 1) {
          const forward = document.createElement("button");
          forward.type = "button";
          forward.textContent = `→ ${COLUMNS[columnIndex + 1].label}`;
          forward.addEventListener("click", () => move(app, 1));
          row.appendChild(forward);
        }
        if (app.link) {
          const open = document.createElement("a");
          open.href = app.link;
          open.target = "_blank";
          open.rel = "noopener noreferrer";
          open.textContent = "posting";
          row.appendChild(open);
        }
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "delete";
        remove.addEventListener("click", () => {
          apps = apps.filter((item) => item.id !== app.id);
          save();
          render();
        });
        row.appendChild(remove);

        item.append(company, role, date, row);
        box.appendChild(item);
      });

    els.board.appendChild(box);
  });
}

function render() {
  renderStats();
  renderBoard();
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const company = els.company.value.trim();
  const role = els.role.value.trim();
  const applied = els.applied.value || today();
  const link = els.link.value.trim();

  if (!company || !role) {
    els.formError.textContent = "A company and a role are the minimum.";
    els.formError.hidden = false;
    return;
  }

  apps.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
    company,
    role,
    applied,
    link,
    status: "applied"
  });
  save();
  els.formError.hidden = true;
  els.form.reset();
  els.applied.value = today();
  render();
});

els.export.addEventListener("click", () => {
  if (!apps.length) return;
  const rows = [["Company", "Role", "Applied", "Status", "Link"]];
  apps.forEach((app) => rows.push([app.company, app.role, app.applied, app.status, app.link || ""]));
  const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "applications.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});

els.clear.addEventListener("click", () => {
  if (!apps.length) return;
  apps = [];
  save();
  render();
});

els.applied.value = today();
render();
