/* Apply Track — application CRUD and localStorage */
(() => {
  "use strict";

  const STORAGE_KEY = "applyTrackApplications";
  const $ = (selector) => document.querySelector(selector);

  const elements = {
    body: $("#applicationsBody"),
    empty: $("#emptyState"),
    total: $("#totalCount"),
    progress: $("#progressCount"),
    interviews: $("#interviewCount"),
    offers: $("#offerCount"),
    navCount: $("#navCount"),
    results: $("#resultsCount"),
    footer: $("#footerText"),
    search: $("#searchInput"),
    statusFilter: $("#statusFilter"),
    sort: $("#sortSelect"),
    backdrop: $("#modalBackdrop"),
    form: $("#applicationForm"),
    modalTitle: $("#modalTitle"),
    id: $("#applicationId"),
    company: $("#companyInput"),
    role: $("#roleInput"),
    date: $("#dateInput"),
    status: $("#statusInput"),
    notes: $("#notesInput"),
    error: $("#formError"),
    save: $("#saveBtn"),
    toast: $("#toast")
  };

  const sampleApplications = [
    { id: "sample-1", company: "Linear", role: "Frontend Developer", date: "2026-12-17", status: "Interview", notes: "Prepare portfolio walkthrough." },
    { id: "sample-2", company: "Notion", role: "Product Designer", date: "2026-12-15", status: "Applied", notes: "" },
    { id: "sample-3", company: "Spotify", role: "UI Engineer", date: "2026-12-12", status: "Applied", notes: "Check application portal next week." },
    { id: "sample-4", company: "Figma", role: "Web Developer", date: "2026-12-09", status: "Rejected", notes: "" },
    { id: "sample-5", company: "Vercel", role: "Frontend Engineer", date: "2026-12-06", status: "Offer", notes: "Review offer details." }
  ];

  let applications = loadApplications();
  let toastTimer;

  function loadApplications() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) return [...sampleApplications];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.filter(isValidApplication) : [...sampleApplications];
    } catch (error) {
      console.warn("Could not read saved applications:", error);
      return [...sampleApplications];
    }
  }

  function isValidApplication(item) {
    return item && typeof item.id === "string" &&
      typeof item.company === "string" && typeof item.role === "string" &&
      typeof item.date === "string" &&
      ["Applied", "Interview", "Rejected", "Offer"].includes(item.status);
  }

  function saveApplications() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
      return true;
    } catch (error) {
      console.error("Could not save applications:", error);
      showToast("Unable to save. Check your browser storage settings.");
      return false;
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "—";
    const date = new Date(`${dateString}T12:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[char]);
  }

  const logoPalettes = [
    ["#f0efff", "#6d63d9"], ["#eaf6ff", "#4c8fc5"], ["#fff1ec", "#c77b5e"],
    ["#eaf8f2", "#369777"], ["#fff5df", "#b58a37"], ["#fceefa", "#ae70a7"]
  ];

  function companyInitials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
  }

  function getFilteredApplications() {
    const query = elements.search.value.trim().toLowerCase();
    const status = elements.statusFilter.value;
    const filtered = applications.filter(item => {
      const matchesQuery = `${item.company} ${item.role}`.toLowerCase().includes(query);
      return matchesQuery && (status === "all" || item.status === status);
    });

    return filtered.sort((a, b) => {
      if (elements.sort.value === "oldest") return a.date.localeCompare(b.date);
      if (elements.sort.value === "company") return a.company.localeCompare(b.company);
      return b.date.localeCompare(a.date);
    });
  }

  function renderStats() {
    const total = applications.length;
    const interviews = applications.filter(item => item.status === "Interview").length;
    const offers = applications.filter(item => item.status === "Offer").length;
    const progress = applications.filter(item => ["Applied", "Interview"].includes(item.status)).length;
    elements.total.textContent = total;
    elements.progress.textContent = progress;
    elements.interviews.textContent = interviews;
    elements.offers.textContent = offers;
    elements.navCount.textContent = total;
  }

  function renderApplications() {
    const filtered = getFilteredApplications();
    elements.body.innerHTML = filtered.map((item, index) => {
      const palette = logoPalettes[index % logoPalettes.length];
      return `
        <tr>
          <td>
            <div class="company-cell">
              <div class="company-logo" style="--logo-bg:${palette[0]};--logo-color:${palette[1]}">${escapeHTML(companyInitials(item.company))}</div>
              <div class="company-copy">
                <strong>${escapeHTML(item.company)}</strong>
                <span>${escapeHTML(item.role)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHTML(formatDate(item.date))}</td>
          <td><span class="status-pill status-${item.status}">${item.status}</span></td>
          <td class="actions-cell">
            <button class="action-btn" data-action="edit" data-id="${escapeHTML(item.id)}" aria-label="Edit ${escapeHTML(item.company)}" title="Edit">✎</button>
            <button class="action-btn delete" data-action="delete" data-id="${escapeHTML(item.id)}" aria-label="Delete ${escapeHTML(item.company)}" title="Delete">⌫</button>
          </td>
        </tr>`;
    }).join("");

    const hasResults = filtered.length > 0;
    elements.empty.hidden = hasResults;
    $(".table-scroll").hidden = !hasResults;
    elements.footer.parentElement.hidden = false;
    elements.results.textContent = `${filtered.length} ${filtered.length === 1 ? "application" : "applications"}`;
    elements.footer.textContent = `Showing ${filtered.length} of ${applications.length} applications`;
  }

  function render() {
    renderStats();
    renderApplications();
  }

  function openModal(application = null) {
    elements.form.reset();
    elements.error.textContent = "";
    elements.id.value = application?.id || "";
    elements.company.value = application?.company || "";
    elements.role.value = application?.role || "";
    elements.date.value = application?.date || new Date().toISOString().slice(0, 10);
    elements.status.value = application?.status || "Applied";
    elements.notes.value = application?.notes || "";
    elements.modalTitle.textContent = application ? "Edit application" : "Add application";
    elements.save.textContent = application ? "Save changes" : "Save application";
    elements.backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => elements.company.focus(), 50);
  }

  function closeModal() {
    elements.backdrop.hidden = true;
    document.body.style.overflow = "";
    elements.form.reset();
    elements.error.textContent = "";
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2600);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const company = elements.company.value.trim();
    const role = elements.role.value.trim();
    const date = elements.date.value;
    const status = elements.status.value;

    if (!company || !role || !date) {
      elements.error.textContent = "Please complete all required fields.";
      return;
    }
    if (new Date(`${date}T00:00:00`) > new Date(new Date().toDateString())) {
      elements.error.textContent = "Application date cannot be in the future.";
      return;
    }

    const existingId = elements.id.value;
    const record = {
      id: existingId || (crypto.randomUUID ? crypto.randomUUID() : `app-${Date.now()}`),
      company, role, date, status, notes: elements.notes.value.trim()
    };

    if (existingId) {
      applications = applications.map(item => item.id === existingId ? record : item);
    } else {
      applications.unshift(record);
    }

    saveApplications();
    closeModal();
    render();
    showToast(existingId ? "Application updated successfully." : "Application added successfully.");
  }

  function handleTableAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = applications.find(application => application.id === button.dataset.id);
    if (!item) return;

    if (button.dataset.action === "edit") {
      openModal(item);
    } else if (button.dataset.action === "delete") {
      const confirmed = window.confirm(`Delete the application at ${item.company}? This cannot be undone.`);
      if (!confirmed) return;
      applications = applications.filter(application => application.id !== item.id);
      saveApplications();
      render();
      showToast("Application deleted.");
    }
  }

  $("#addApplicationBtn").addEventListener("click", () => openModal());
  $("#emptyAddBtn").addEventListener("click", () => openModal());
  $("#closeModalBtn").addEventListener("click", closeModal);
  $("#cancelModalBtn").addEventListener("click", closeModal);
  elements.backdrop.addEventListener("click", event => {
    if (event.target === elements.backdrop) closeModal();
  });
  elements.form.addEventListener("submit", handleSubmit);
  elements.body.addEventListener("click", handleTableAction);
  elements.search.addEventListener("input", renderApplications);
  elements.statusFilter.addEventListener("change", renderApplications);
  elements.sort.addEventListener("change", renderApplications);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !elements.backdrop.hidden) closeModal();
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      elements.search.focus();
    }
  });

  $("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  document.addEventListener("click", event => {
    const sidebar = $("#sidebar");
    if (window.innerWidth <= 720 && sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) && !$("#mobileMenu").contains(event.target)) {
      sidebar.classList.remove("open");
    }
  });

  $("#todayLabel").textContent = new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric"
  }).format(new Date());

  render();
})();
