const SUPABASE_URL = "https://pimphdtafbjlgojbuuke.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qsvRo0afTBVCpHCoIpQIDA_uCatPAjw";

const { createClient } = window.supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const BADGE_NAMES = {
  "1st_qb": "Rules Master",
  "3rd_qb": "Building Explorer",
  "BSIT": "Basic Java",
  "BSTM": "Travel Expert",
  "BSBA": "Apt Manager",
  "BSHM": "Cool Food",
  "peace_maker": "Peace Maker",
  "peace_keeper": "Peace Keeper",
  "good_sport": "Good Sport"
};

const TRACKED_COURSES = ["BSIT", "BSBA", "BSHM", "BSTM", "None"];

let allPlayers = [];
let filteredPlayers = [];

// DOM Elements
const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const loginBtn = document.getElementById("login-btn");
const loginError = document.getElementById("login-error");
const userEmailLabel = document.getElementById("user-email-label");

const refreshBtn = document.getElementById("refresh-btn");
const exportBtn = document.getElementById("export-btn");
const logoutBtn = document.getElementById("logout-btn");

const searchInput = document.getElementById("search-input");
const courseFilter = document.getElementById("course-filter");
const sortSelect = document.getElementById("sort-select");
const tbody = document.getElementById("leaderboard-tbody");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showError(msg) {
  loginError.textContent = msg;
  loginError.classList.remove("hidden");
}

function clearError() {
  loginError.textContent = "";
  loginError.classList.add("hidden");
}

async function initAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) {
    enterDashboard(session.user);
  } else {
    showLogin();
  }
}

function showLogin() {
  dashboardView.classList.add("hidden");
  loginView.classList.remove("hidden");
}

function enterDashboard(user) {
  loginView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
  userEmailLabel.textContent = user.email || "STI Staff";
  loadPlayers();
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  loginBtn.disabled = false;
  loginBtn.textContent = "Sign In";

  if (error) {
    showError(error.message);
    return;
  }

  if (data.user) {
    enterDashboard(data.user);
  }
});

logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  allPlayers = [];
  filteredPlayers = [];
  showLogin();
});

refreshBtn.addEventListener("click", () => {
  loadPlayers();
});

async function loadPlayers() {
  refreshBtn.disabled = true;
  refreshBtn.textContent = "Loading...";
  tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Fetching latest records...</td></tr>';

  const { data, error } = await supabaseClient
    .from("players")
    .select("player_id, ign, course, badges_earned, badge_count, feedback, updated_at")
    .order("badge_count", { ascending: false })
    .order("updated_at", { ascending: true });

  refreshBtn.disabled = false;
  refreshBtn.textContent = "Refresh";

  if (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state error-state">Error loading data: ${escapeHtml(error.message)}</td></tr>`;
    return;
  }

  allPlayers = (data || []).map((row, idx) => ({
    ...row,
    official_rank: idx + 1,
    course_clean: row.course && row.course.trim() !== "" ? row.course.trim() : "None",
    badges_list: Array.isArray(row.badges_earned) ? row.badges_earned : []
  }));

  updateSummaryMetrics();
  applyFiltersAndRender();
}

function updateSummaryMetrics() {
  const total = allPlayers.length;
  document.getElementById("kpi-total").textContent = total;

  const counts = { BSIT: 0, BSBA: 0, BSHM: 0, BSTM: 0, None: 0 };
  let totalBadges = 0;
  let feedbackCount = 0;

  allPlayers.forEach((p) => {
    const c = Object.prototype.hasOwnProperty.call(counts, p.course_clean) ? p.course_clean : "None";
    counts[c]++;
    totalBadges += Number(p.badge_count || 0);
    if (p.feedback && p.feedback.trim() !== "") {
      feedbackCount++;
    }
  });

  const academicPrograms = ["BSIT", "BSBA", "BSHM", "BSTM"];
  let topProg = "—";
  let topCount = 0;
  academicPrograms.forEach((prog) => {
    if (counts[prog] > topCount) {
      topCount = counts[prog];
      topProg = prog;
    }
  });

  document.getElementById("kpi-top-course").textContent = topProg;
  document.getElementById("kpi-top-course-sub").textContent =
    topCount > 0 ? `${topCount} player${topCount === 1 ? "" : "s"} (${Math.round((topCount / Math.max(total, 1)) * 100)}%)` : "No program selected yet";

  const avg = total > 0 ? (totalBadges / total).toFixed(1) : "0.0";
  document.getElementById("kpi-avg-badges").textContent = avg;
  document.getElementById("kpi-feedback-count").textContent = feedbackCount;

  const barsContainer = document.getElementById("course-bars");
  barsContainer.innerHTML = TRACKED_COURSES.map((prog) => {
    const count = counts[prog] || 0;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    const label = prog === "None" ? "Undecided / None" : prog;
    return `
      <div class="course-item">
        <div class="course-top">
          <span>${escapeHtml(label)}</span>
          <span>${count} (${pct}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%;"></div>
        </div>
      </div>
    `;
  }).join("");
}

function applyFiltersAndRender() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCourse = courseFilter.value;
  const sortBy = sortSelect.value;

  filteredPlayers = allPlayers.filter((p) => {
    const matchesCourse = selectedCourse === "ALL" || p.course_clean === selectedCourse;
    const ignMatch = (p.ign || "").toLowerCase().includes(query);
    const fbMatch = (p.feedback || "").toLowerCase().includes(query);
    return matchesCourse && (query === "" || ignMatch || fbMatch);
  });

  if (sortBy === "recent") {
    filteredPlayers.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  } else if (sortBy === "ign") {
    filteredPlayers.sort((a, b) => (a.ign || "").localeCompare(b.ign || ""));
  } else {
    filteredPlayers.sort((a, b) => a.official_rank - b.official_rank);
  }

  document.getElementById("record-count-label").textContent =
    `Showing ${filteredPlayers.length} of ${allPlayers.length} record${allPlayers.length === 1 ? "" : "s"}`;

  if (filteredPlayers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No matching player records found.</td></tr>';
    return;
  }

  tbody.innerHTML = filteredPlayers.map((p) => {
    const rankClass =
      p.official_rank === 1 ? "rank-1" :
      p.official_rank === 2 ? "rank-2" :
      p.official_rank === 3 ? "rank-3" : "";

    const badgeChips = p.badges_list.length > 0
      ? `<div class="badge-chip-wrap">${p.badges_list.map((b) => `<span class="badge-chip">${escapeHtml(BADGE_NAMES[b] || b)}</span>`).join("")}</div>`
      : `<div class="muted-small">None yet</div>`;

    const formattedDate = p.updated_at
      ? new Date(p.updated_at).toLocaleString("en-PH", {
          dateStyle: "medium",
          timeStyle: "short"
        })
      : "—";

    const feedbackText = p.feedback && p.feedback.trim() !== ""
      ? escapeHtml(p.feedback)
      : '<span class="muted-text">—</span>';

    return `
      <tr>
        <td><span class="rank-badge ${rankClass}">#${p.official_rank}</span></td>
        <td><strong>${escapeHtml(p.ign)}</strong></td>
        <td><span class="course-pill">${escapeHtml(p.course_clean)}</span></td>
        <td>
          <strong>${Number(p.badge_count || 0)} / 9</strong>
          ${badgeChips}
        </td>
        <td class="feedback-cell">${feedbackText}</td>
        <td class="date-cell">${escapeHtml(formattedDate)}</td>
      </tr>
    `;
  }).join("");
}

searchInput.addEventListener("input", applyFiltersAndRender);
courseFilter.addEventListener("change", applyFiltersAndRender);
sortSelect.addEventListener("change", applyFiltersAndRender);

exportBtn.addEventListener("click", () => {
  if (filteredPlayers.length === 0) {
    alert("No records available to export.");
    return;
  }

  const headers = [
    "Rank",
    "Player ID",
    "Player IGN",
    "Program",
    "Badge Count",
    "Badges Earned",
    "Feedback",
    "Last Updated"
  ];

  const csvEscape = (val) => {
    const str = String(val ?? "").replace(/\r?\n|\r/g, " ");
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = filteredPlayers.map((p) => {
    const readableBadges = p.badges_list.map((b) => BADGE_NAMES[b] || b).join("; ");
    return [
      p.official_rank,
      p.player_id,
      p.ign,
      p.course_clean,
      p.badge_count || 0,
      readableBadges,
      p.feedback || "",
      p.updated_at || ""
    ].map(csvEscape).join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const today = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = url;
  link.download = `STI_Campus_Tour_Report_${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

initAuth();