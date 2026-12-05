/* ============================================================
   STUDIO AAROHI — ADMIN CONSOLE script
   (login gate + bookings dashboard → Google Apps Script)
   ============================================================ */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var SESSION_KEY = "aarohi_admin_session";

  var viewLogin = $("#view-login");
  var viewDash = $("#view-dashboard");
  var bookings = [];

  /* ---------------- Helpers ---------------- */
  function backendConfigured() {
    return SITE_CONFIG.GAS_WEB_APP_URL &&
           SITE_CONFIG.GAS_WEB_APP_URL.indexOf("PASTE") === -1 &&
           SITE_CONFIG.GAS_WEB_APP_URL.indexOf("http") === 0;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fmtDateTime(iso) {
    if (!iso) return "–";
    try {
      var d = new Date(iso);
      return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
             ", " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } catch (e) { return iso; }
  }

  /* ---------------- Login / logout ---------------- */
  function showDashboard() {
    viewLogin.style.display = "none";
    viewDash.style.display = "block";
    if (!backendConfigured()) $("#setup-banner").classList.add("show");
    loadBookings();
  }
  function showLogin() {
    viewDash.style.display = "none";
    viewLogin.style.display = "grid";
  }

  var loginForm = $("#login-form");
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var u = $("#login-user").value.trim();
    var p = $("#login-pass").value;
    if (u === SITE_CONFIG.ADMIN_USERNAME && p === SITE_CONFIG.ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      $("#login-error").classList.remove("show");
      loginForm.reset();
      showDashboard();
    } else {
      $("#login-error").classList.add("show");
      $("#login-pass").value = "";
      $("#login-pass").focus();
    }
  });

  $("#btn-logout").addEventListener("click", function () {
    sessionStorage.removeItem(SESSION_KEY);
    showLogin();
  });

  // Restore session on page reload
  if (sessionStorage.getItem(SESSION_KEY) === "1") showDashboard();
  else showLogin();

  /* ---------------- Data: fetch bookings ---------------- */
  function loadBookings() {
    if (!backendConfigured()) {
      renderTable([]);
      $("#last-updated").textContent = "backend not configured";
      return;
    }
    var tbody = $("#bookings-body");
    tbody.innerHTML = '<tr class="loading-row"><td colspan="8"><span class="spinner" aria-label="Loading"></span></td></tr>';

    var url = SITE_CONFIG.GAS_WEB_APP_URL +
              "?action=bookings&secret=" + encodeURIComponent(SITE_CONFIG.API_SECRET);

    fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data.ok) throw new Error(data.error || "Failed to load bookings");
        bookings = data.bookings || [];
        renderStats();
        renderTable(bookings);
        $("#last-updated").textContent = "Updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
      })
      .catch(function (err) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#f0b4b4;">⚠ Could not load bookings: ' + esc(err.message) +
          "<br><br><small style='color:rgba(242,237,227,.5)'>Check that the Web App URL in js/config.js is correct and the deployment access is set to “Anyone” (README, Troubleshooting).</small></td></tr>";
      });
  }

  $("#btn-refresh").addEventListener("click", loadBookings);

  /* ---------------- Stats ---------------- */
  function renderStats() {
    var counts = { Pending: 0, Confirmed: 0, Declined: 0 };
    bookings.forEach(function (b) { counts[b.status] = (counts[b.status] || 0) + 1; });
    $("#stat-total").textContent = bookings.length;
    $("#stat-pending").textContent = counts.Pending;
    $("#stat-confirmed").textContent = counts.Confirmed;
    $("#stat-declined").textContent = counts.Declined;
  }

  /* ---------------- Table ---------------- */
  function renderTable(list) {
    var tbody = $("#bookings-body");
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="8"><div class="empty-state"><div class="big">🗒️</div>No bookings yet.<br>When visitors submit the form on your website, they will appear here.</div></td></tr>';
      return;
    }
    var rows = list.map(function (b) {
      var statusClass = b.status.toLowerCase();
      return (
        "<tr data-id=\"" + esc(b.id) + "\">" +
          "<td class=\"strong\">" + esc(fmtDateTime(b.timestamp)) + "<div class=\"bid\">" + esc(b.id) + "</div></td>" +
          "<td class=\"strong\">" + esc(b.name) +
            "<div class=\"contact\"><a href=\"mailto:" + esc(b.email) + "\">" + esc(b.email) + "</a><br>" +
            "<a href=\"tel:" + esc(b.phone) + "\">" + esc(b.phone) + "</a></div></td>" +
          "<td>" + esc(b.projectType) + "</td>" +
          "<td>" + esc(b.budget || "–") + "</td>" +
          "<td>" + esc(b.preferredDate || "–") + "</td>" +
          "<td><div class=\"msg\">" + esc(b.message || "–") + "</div></td>" +
          "<td><span class=\"pill " + statusClass + "\">" + esc(b.status) + "</span></td>" +
          "<td><div class=\"row-actions\">" +
            "<button class=\"icon-btn act-confirm\" title=\"Confirm booking\" aria-label=\"Confirm booking\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6L9 17l-5-5\"/></svg></button>" +
            "<button class=\"icon-btn act-decline\" title=\"Decline booking\" aria-label=\"Decline booking\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M18 6L6 18M6 6l12 12\"/></svg></button>" +
            "<button class=\"icon-btn danger act-delete\" title=\"Delete booking\" aria-label=\"Delete booking\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/></svg></button>" +
          "</div></td>" +
        "</tr>"
      );
    });
    tbody.innerHTML = rows.join("");
  }

  function findBooking(id) {
    for (var i = 0; i < bookings.length; i++) if (bookings[i].id === id) return bookings[i];
    return null;
  }

  function sendAction(payload) {
    return fetch(SITE_CONFIG.GAS_WEB_APP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function (res) { return res.json(); });
  }

  $("#bookings-body").addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn) return;
    var row = btn.closest("tr");
    var id = row.getAttribute("data-id");
    if (!backendConfigured()) { alert("Backend not configured yet — see the banner above."); return; }

    if (btn.classList.contains("act-delete")) {
      if (!confirm("Delete this booking permanently?")) return;
      sendAction({ secret: SITE_CONFIG.API_SECRET, action: "delete", id: id })
        .then(function (d) { if (!d.ok) throw new Error(d.error); loadBookings(); })
        .catch(function (err) { alert("Delete failed: " + err.message); });
    } else {
      var status = btn.classList.contains("act-confirm") ? "Confirmed" : "Declined";
      sendAction({ secret: SITE_CONFIG.API_SECRET, action: "update", id: id, status: status })
        .then(function (d) { if (!d.ok) throw new Error(d.error); loadBookings(); })
        .catch(function (err) { alert("Update failed: " + err.message); });
    }
  });

  /* ---------------- Search ---------------- */
  $("#search").addEventListener("input", function () {
    var q = this.value.trim().toLowerCase();
    if (!q) { renderTable(bookings); return; }
    renderTable(bookings.filter(function (b) {
      return [b.name, b.email, b.phone, b.id, b.projectType, b.message]
        .join(" ").toLowerCase().indexOf(q) !== -1;
    }));
  });

  /* ---------------- CSV export ---------------- */
  $("#btn-export").addEventListener("click", function () {
    if (!bookings.length) { alert("No bookings to export yet."); return; }
    var cols = ["Timestamp", "ID", "Name", "Email", "Phone", "Project Type", "Budget", "Preferred Date", "Status", "Message"];
    function csvCell(v) {
      v = String(v == null ? "" : v);
      if (/[",\n]/.test(v)) v = "\"" + v.replace(/"/g, '""') + "\"";
      return v;
    }
    var lines = [cols.join(",")];
    bookings.forEach(function (b) {
      lines.push([b.timestamp, b.id, b.name, b.email, b.phone, b.projectType, b.budget, b.preferredDate, b.status, b.message].map(csvCell).join(","));
    });
    var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "studioaarohi-bookings.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  });
})();