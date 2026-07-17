(function () {
  const grid = document.getElementById("ticketGrid");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const statusFilter = document.getElementById("statusFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortBy = document.getElementById("sortBy");
  const statsRow = document.getElementById("statsRow");

  CampusFix.CATEGORIES.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c; opt.textContent = c;
    categoryFilter.appendChild(opt);
  });

  const statusLabel = { "open": "Open", "in-progress": "In Progress", "resolved": "Resolved" };
  const statusClass = { "open": "open", "in-progress": "progress", "resolved": "resolved" };
  const priorityRank = { high: 0, medium: 1, low: 2 };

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

    let list = all.filter(i => {
      const matchesQ = !q || i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.location.toLowerCase().includes(q);
      const matchesStatus = st === "all" || i.status === st;
      const matchesCat = cat === "all" || i.category === cat;
      return matchesQ && matchesStatus && matchesCat;
    });

    if (sortBy.value === "newest") list.sort((a, b) => b.createdAt - a.createdAt);
    if (sortBy.value === "votes") list.sort((a, b) => b.votes - a.votes);
    if (sortBy.value === "priority") list.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority] || b.createdAt - a.createdAt);

    grid.innerHTML = "";
    emptyState.style.display = list.length ? "none" : "block";

    list.forEach(issue => {
      const voted = CampusFix.hasVoted(issue.id);
      const card = document.createElement("div");
      card.className = "ticket";
      card.innerHTML = `
        <div class="ticket-top">
          <div>
            <div class="ticket-id">${issue.id}</div>
            <div class="ticket-cat">${CampusFix.escapeHtml(issue.category)} · ${CampusFix.escapeHtml(issue.location)}</div>
          </div>
          <span class="stamp ${statusClass[issue.status]}">${statusLabel[issue.status]}</span>
        </div>
        <div class="ticket-body">
          <div class="ticket-title">${CampusFix.escapeHtml(issue.title)}</div>
          <div class="ticket-desc">${CampusFix.escapeHtml(issue.description)}</div>
          <div class="ticket-meta">
            <span><span class="priority-dot ${issue.priority}"></span>${issue.priority} priority · ${CampusFix.timeAgo(issue.createdAt)}</span>
            <button class="upvote-btn ${voted ? "voted" : ""}" data-id="${issue.id}">▲ ${issue.votes}</button>
          </div>
          ${issue.status !== "open" && issue.adminNote ? `<div style="margin-top:12px;padding-top:12px;border-top:1px dashed var(--rule);font-size:.82rem;color:var(--ink-soft);"><strong style="color:var(--ink);">Facilities note:</strong> ${CampusFix.escapeHtml(issue.adminNote)}</div>` : ""}
        </div>
      `;
      grid.appendChild(card);
    });
  }

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".upvote-btn");
    if (!btn) return;
    CampusFix.toggleVote(btn.dataset.id);
    render();
  });

  [searchInput, statusFilter, categoryFilter, sortBy].forEach(el => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  render();
})();
