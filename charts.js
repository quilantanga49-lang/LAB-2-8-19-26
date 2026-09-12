const CHART_COLORS = {
  category: ["#2E5E4E", "#3E7C5A", "#79A88A", "#B8CFC0", "#D98E4A", "#E8B570"],
  status: {
    "In Stock": "#3E7C5A",
    "Low Stock": "#E0A83E",
    "Out of Stock": "#C0463C"
  }
};

let categoryChart, statusChart, topProductsChart;

function renderCategoryChart() {
  const ctx = document.getElementById("categoryChart");
  const summary = getCategorySummary();

  const data = {
    labels: summary.map(s => s.category),
    datasets: [{
      label: "Inventory Value ($)",
      data: summary.map(s => Number(s.totalValue.toFixed(2))),
      backgroundColor: CHART_COLORS.category
    }]
  };

  if (categoryChart) {
    categoryChart.data = data;
    categoryChart.update();
    return;
  }

  categoryChart = new Chart(ctx, {
    type: "bar",
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { callback: v => "$" + v } }
      }
    }
  });
}

function renderStatusChart() {
  const ctx = document.getElementById("statusChart");
  const stats = getStockStatistics();

  const data = {
    labels: ["In Stock", "Low Stock", "Out of Stock"],
    datasets: [{
      data: [stats.inStockCount, stats.lowStockCount, stats.outOfStockCount],
      backgroundColor: [
        CHART_COLORS.status["In Stock"],
        CHART_COLORS.status["Low Stock"],
        CHART_COLORS.status["Out of Stock"]
      ]
    }]
  };

  if (statusChart) {
    statusChart.data = data;
    statusChart.update();
    return;
  }

  statusChart = new Chart(ctx, {
    type: "doughnut",
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } }
    }
  });
}

function renderTopProductsChart() {
  const ctx = document.getElementById("topProductsChart");
  const top = getTopProductsByValue(5);

  const data = {
    labels: top.map(p => p.name),
    datasets: [{
      label: "Value ($)",
      data: top.map(p => Number((p.quantity * p.unitPrice).toFixed(2))),
      backgroundColor: CHART_COLORS.category[1]
    }]
  };

  if (topProductsChart) {
    topProductsChart.data = data;
    topProductsChart.update();
    return;
  }

  topProductsChart = new Chart(ctx, {
    type: "bar",
    data,
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { beginAtZero: true, ticks: { callback: v => "$" + v } }
      }
    }
  });
}

function renderAllCharts() {
  renderCategoryChart();
  renderStatusChart();
  renderTopProductsChart();
}
