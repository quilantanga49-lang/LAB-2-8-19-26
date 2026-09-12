/* =========================================================
   app.js
   Ties dataManager.js and charts.js together:
   - keeps the current dashboard state (filters, search term)
   - renders the product table
   - wires up all event listeners
   - handles low stock alerts, CSV export, and the
     simulated real-time update interval
   ========================================================= */

// -------- Application state --------
const state = {
  category: "all",
  stockStatus: "all",
  minPrice: "",
  maxPrice: "",
  searchQuery: ""
};

// Returns the product list after applying both filters and search
function getVisibleProducts() {
  let list = applyFilters({
    category: state.category,
    stockStatus: state.stockStatus,
    minPrice: state.minPrice,
    maxPrice: state.maxPrice
  });
  list = searchProducts(list, state.searchQuery);
  return list;
}

// -------- Rendering --------
function renderTable() {
  const tbody = document.getElementById("productTableBody");
  const list = getVisibleProducts();

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No products match your filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(p => {
    const status = getStockStatus(p);
    const badgeClass = status === "In Stock" ? "bg-success"
      : status === "Low Stock" ? "bg-warning text-dark"
      : "bg-danger";
    const rowClass = status === "Low Stock" ? "table-warning"
      : status === "Out of Stock" ? "table-danger" : "";

    return `
      <tr class="${rowClass}">
        <td>${highlightMatch(p.sku)}</td>
        <td>${highlightMatch(p.name)}</td>
        <td>${p.category}</td>
        <td>${p.quantity}</td>
        <td>$${p.unitPrice.toFixed(2)}</td>
        <td>$${(p.quantity * p.unitPrice).toFixed(2)}</td>
        <td><span class="badge ${badgeClass}">${status}</span></td>
      </tr>`;
  }).join("");
}

// Wraps the matching part of a search query in <mark> for visual highlighting
function highlightMatch(text) {
  if (!state.searchQuery) return text;
  const q = state.searchQuery.trim();
  if (!q) return text;
  const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
  return text.replace(regex, "<mark>$1</mark>");
}

function renderSummaryCards() {
  const stats = getStockStatistics();
  document.getElementById("statTotalProducts").textContent = stats.totalProducts;
  document.getElementById("statTotalValue").textContent = "$" + stats.totalValue.toFixed(2);
  document.getElementById("statLowStock").textContent = stats.lowStockCount;
  document.getElementById("statOutOfStock").textContent = stats.outOfStockCount;
}

function renderLowStockAlert() {
  const alertBox = document.getElementById("lowStockAlert");
  const lowStock = getLowStockProducts();
  const outOfStock = getOutOfStockProducts();
  const attention = [...outOfStock, ...lowStock];

  if (attention.length === 0) {
    alertBox.classList.add("d-none");
    return;
  }

  alertBox.classList.remove("d-none");
  alertBox.innerHTML = `
    <strong>Attention needed:</strong>
    ${outOfStock.length} item(s) out of stock, ${lowStock.length} item(s) low on stock —
    ${attention.slice(0, 5).map(p => p.name).join(", ")}${attention.length > 5 ? "…" : ""}
  `;
}

function populateCategoryDropdown() {
  const select = document.getElementById("categoryFilter");
  const categories = getCategories();
  select.innerHTML = `<option value="all">All Categories</option>` +
    categories.map(c => `<option value="${c}">${c}</option>`).join("");
}

// Redraws everything that depends on the product data / state
function refreshDashboard() {
  renderSummaryCards();
  renderLowStockAlert();
  renderTable();
  renderAllCharts();
}

// -------- Event handlers --------
function setupEventListeners() {
  document.getElementById("categoryFilter").addEventListener("change", e => {
    state.category = e.target.value;
    renderTable();
  });

  document.getElementById("stockStatusFilter").addEventListener("change", e => {
    state.stockStatus = e.target.value;
    renderTable();
  });

  document.getElementById("minPrice").addEventListener("input", e => {
    state.minPrice = e.target.value;
    renderTable();
  });

  document.getElementById("maxPrice").addEventListener("input", e => {
    state.maxPrice = e.target.value;
    renderTable();
  });

  document.getElementById("clearFilters").addEventListener("click", () => {
    state.category = "all";
    state.stockStatus = "all";
    state.minPrice = "";
    state.maxPrice = "";
    state.searchQuery = "";
    document.getElementById("categoryFilter").value = "all";
    document.getElementById("stockStatusFilter").value = "all";
    document.getElementById("minPrice").value = "";
    document.getElementById("maxPrice").value = "";
    document.getElementById("searchInput").value = "";
    renderTable();
  });

  document.getElementById("searchInput").addEventListener("input", e => {
    state.searchQuery = e.target.value;
    renderTable();
  });

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    const csv = exportToCSV(getVisibleProducts());
    downloadCSV(csv, "inventory_export.csv");
  });

  document.getElementById("toggleSimulationBtn").addEventListener("click", toggleSimulation);
}

// -------- Simulated real-time updates --------
let simulationInterval = null;

function toggleSimulation() {
  const btn = document.getElementById("toggleSimulationBtn");

  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
    btn.textContent = "Start Live Updates";
    btn.classList.replace("btn-danger", "btn-outline-secondary");
    return;
  }

  btn.textContent = "Stop Live Updates";
  btn.classList.replace("btn-outline-secondary", "btn-danger");

  simulationInterval = setInterval(() => {
    const changed = simulateInventoryChange();
    showToast(`${changed.name} quantity updated to ${changed.quantity}`);
    refreshDashboard();
  }, 4000);
}

function showToast(message) {
  const toastEl = document.getElementById("liveToast");
  document.getElementById("liveToastBody").textContent = message;
  const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
  toast.show();
}

// -------- Init --------
document.addEventListener("DOMContentLoaded", () => {
  initializeData();
  populateCategoryDropdown();
  setupEventListeners();
  refreshDashboard();
});
