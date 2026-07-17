(function () {
  const gate = document.getElementById("gate");
  const adminShell = document.getElementById("adminShell");
  const passcode = document.getElementById("passcode");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const tableBody = document.getElementById("tableBody");
  const emptyState = document.getElementById("emptyState");
  const statsRow = document.getElementById("statsRow");
  const searchInput = document.getElementById("searchInput");
  const statusFilter = document.getElementById("statusFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const priorityFilter = document.getElementById("priorityFilter");

  CampusFix.CATEGORIES.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c; opt.textContent = c;
    categoryFilter.appendChild(opt);
  });

  function checkAuth() {
    if (CampusFix.isAdmin()) {
      gate.style.display = "none";
      adminShell.classList.add("show");
      render();
    } else {
      gate.style.display = "block";
      adminShell.classList.remove("show");
    }
  }

  loginBtn.addEventListener("click", () => {
    if (CampusFix.login(passcode.value.trim())) {
      passcode.value = "";
      checkAuth();
      showToast("Welcome to the admin desk.");
    } else {
      showToast("Incorrect passcode.");
    }
  });
  passcode.addEventListener("keydown", (e) => { if (e.key === "Enter") loginBtn.click(); });

  logoutBtn.addEventListener("click", () => {
    CampusFix.logout();
    checkAuth();
  });

  function renderStats(list) {
    const open = list.filter(i => i.status === "open").length;
    const progress = list.filter(i => i.status === "in-progress").length;
    const resolved = list.filter(i => i.status === "resolved").length;
    statsRow.innerHTML = `
      <div class="stat-card"><div class="stat-num">${list.length}</div><div class="stat-label">Total reports</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--stamp-red)">${open}</div><div class="stat-label">Open</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--stamp-amber)">${progress}</div><div class="stat-label">In progress</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--stamp-green)">${resolved}</div><div class="stat-label">Resolved</div></div>
    `;
  }

  function render() {
    const all = CampusFix.all();
    renderStats(all);

    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;
    const cat = categoryFilter.value;
    const pr = priorityFilter.value;

    const list = all
      .filter(i => {
        const matchesQ = !q || i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.location.toLowerCase().includes(q);
        const matchesStatus = st === "all" || i.status === st;
        const matchesCat = cat === "all" || i.category === cat;
        const matchesPr = pr === "all" || i.priority === pr;
        return matchesQ && matchesStatus && matchesCat && matchesPr;
      })
      .sort((a, b) => b.createdAt - a.createdAt);

    tableBody.innerHTML = "";
    emptyState.style.display = list.length ? "none" : "block";

    list.forEach(issue => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="ticket-id">${issue.id}</div>
          <div class="row-title">${CampusFix.escapeHtml(issue.title)}</div>
          <div class="row-desc">${CampusFix.escapeHtml(issue.description)}</div>
          <div class="row-desc" style="margin-top:6px;">${CampusFix.escapeHtml(issue.category)} · ${CampusFix.escapeHtml(issue.location)} · ${CampusFix.timeAgo(issue.createdAt)} · ▲ ${issue.votes}</div>
        </td>
        <td>
          <div>${CampusFix.escapeHtml(issue.reporterName || "Anonymous")}</div>
          <div class="row-desc">${CampusFix.escapeHtml(issue.reporterContact || "no contact given")}</div>
        </td>
        <td><span class="badge ${issue.priority}">${issue.priority}</span></td>
        <td>
          <select class="status-select" data-id="${issue.id}" data-action="status">
            <option value="open" ${issue.status === "open" ? "selected" : ""}>Open</option>
            <option value="in-progress" ${issue.status === "in-progress" ? "selected" : ""}>In progress</option>
            <option value="resolved" ${issue.status === "resolved" ? "selected" : ""}>Resolved</option>
          </select>
        </td>
        <td style="min-width:200px;">
          <textarea data-id="${issue.id}" data-action="note" rows="2" placeholder="Visible on the public board…" style="min-height:48px;font-size:.82rem;">${CampusFix.escapeHtml(issue.adminNote)}</textarea>
        </td>
        <td class="actions">
          <button class="btn sm" data-id="${issue.id}" data-action="save-note">Save note</button>
          <button class="btn sm danger" data-id="${issue.id}" data-action="delete">Delete</button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
  }

  tableBody.addEventListener("change", (e) => {
    const el = e.target.closest("[data-action='status']");
    if (!el) return;
    CampusFix.updateIssue(el.dataset.id, { status: el.value });
    showToast(`${el.dataset.id} marked ${el.value.replace("-", " ")}.`);
    render();
  });

  tableBody.addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-action='save-note']");
    if (saveBtn) {
      const ta = tableBody.querySelector(`textarea[data-id="${saveBtn.dataset.id}"]`);
      CampusFix.updateIssue(saveBtn.dataset.id, { adminNote: ta.value.trim() });
      showToast("Note saved to the board.");
      return;
    }
    const delBtn = e.target.closest("[data-action='delete']");
    if (delBtn) {
      if (confirm(`Delete ticket ${delBtn.dataset.id}? This cannot be undone.`)) {
        CampusFix.deleteIssue(delBtn.dataset.id);
        showToast("Ticket deleted.");
        render();
      }
    }
  });

  [searchInput, statusFilter, categoryFilter, priorityFilter].forEach(el => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  checkAuth();
})();
