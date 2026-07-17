(function () {
  const categorySel = document.getElementById("category");
  const locationSel = document.getElementById("location");
  const form = document.getElementById("reportForm");
  const successPanel = document.getElementById("successPanel");
  const newTicketId = document.getElementById("newTicketId");
  const priorityPicker = document.getElementById("priorityPicker");

  let priority = "medium";

  CampusFix.CATEGORIES.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c; opt.textContent = c;
    categorySel.appendChild(opt);
  });
  CampusFix.LOCATIONS.forEach(l => {
    const opt = document.createElement("option");
    opt.value = l; opt.textContent = l;
    locationSel.appendChild(opt);
  });

  priorityPicker.addEventListener("click", (e) => {
    const opt = e.target.closest(".priority-opt");
    if (!opt) return;
    priority = opt.dataset.p;
    [...priorityPicker.children].forEach(c => c.classList.remove("selected"));
    opt.classList.add("selected");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const category = categorySel.value;
    const location = locationSel.value;
    const reporterName = document.getElementById("reporterName").value.trim() || "Anonymous";
    const reporterContact = document.getElementById("reporterContact").value.trim();

    if (!title || !description) {
      showToast("Please fill in the problem and description.");
      return;
    }

    const record = CampusFix.addIssue({
      title, description, category, location, priority,
      reporterName, reporterContact
    });

    form.reset();
    priority = "medium";
    [...priorityPicker.children].forEach(c => c.classList.remove("selected"));
    priorityPicker.children[1].classList.add("selected");

    newTicketId.textContent = record.id;
    form.style.display = "none";
    successPanel.classList.add("show");
    window.scrollTo({ top: successPanel.offsetTop - 100, behavior: "smooth" });
  });

  document.getElementById("newReportBtn").addEventListener("click", () => {
    successPanel.classList.remove("show");
    form.style.display = "";
    window.scrollTo({ top: form.offsetTop - 100, behavior: "smooth" });
  });
})();
