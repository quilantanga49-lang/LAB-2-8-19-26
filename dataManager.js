let products = [];

function initializeData() {
  products = [
    { id: 1, sku: "PWR-001", name: "Cordless Drill 18V", category: "Power Tools", quantity: 24, unitPrice: 89.99, reorderLevel: 10, supplier: "ToolPro" },
    { id: 2, sku: "PWR-002", name: "Angle Grinder 4.5\"", category: "Power Tools", quantity: 6, unitPrice: 54.5, reorderLevel: 8, supplier: "ToolPro" },
    { id: 3, sku: "PWR-003", name: "Circular Saw 7.25\"", category: "Power Tools", quantity: 0, unitPrice: 112.0, reorderLevel: 5, supplier: "MaxTool" },
    { id: 4, sku: "HND-001", name: "Claw Hammer 16oz", category: "Hand Tools", quantity: 45, unitPrice: 14.99, reorderLevel: 15, supplier: "GripWell" },
    { id: 5, sku: "HND-002", name: "Adjustable Wrench Set", category: "Hand Tools", quantity: 12, unitPrice: 27.75, reorderLevel: 10, supplier: "GripWell" },
    { id: 6, sku: "HND-003", name: "Screwdriver Set (10pc)", category: "Hand Tools", quantity: 3, unitPrice: 19.99, reorderLevel: 8, supplier: "GripWell" },
    { id: 7, sku: "FST-001", name: "Wood Screws 1in (100pk)", category: "Fasteners", quantity: 80, unitPrice: 4.5, reorderLevel: 20, supplier: "FixIt Supply" },
    { id: 8, sku: "FST-002", name: "Hex Bolts M8 (50pk)", category: "Fasteners", quantity: 18, unitPrice: 6.25, reorderLevel: 20, supplier: "FixIt Supply" },
    { id: 9, sku: "FST-003", name: "Anchor Set (25pk)", category: "Fasteners", quantity: 0, unitPrice: 8.99, reorderLevel: 10, supplier: "FixIt Supply" },
    { id: 10, sku: "SFT-001", name: "Safety Goggles", category: "Safety Equipment", quantity: 30, unitPrice: 7.99, reorderLevel: 12, supplier: "SafeGuard" },
    { id: 11, sku: "SFT-002", name: "Work Gloves (pair)", category: "Safety Equipment", quantity: 9, unitPrice: 11.5, reorderLevel: 10, supplier: "SafeGuard" },
    { id: 12, sku: "SFT-003", name: "Hard Hat", category: "Safety Equipment", quantity: 14, unitPrice: 15.0, reorderLevel: 6, supplier: "SafeGuard" },
    { id: 13, sku: "ELC-001", name: "Extension Cord 25ft", category: "Electrical", quantity: 22, unitPrice: 18.99, reorderLevel: 8, supplier: "VoltLine" },
    { id: 14, sku: "ELC-002", name: "LED Work Light", category: "Electrical", quantity: 5, unitPrice: 32.0, reorderLevel: 6, supplier: "VoltLine" },
    { id: 15, sku: "ELC-003", name: "Wire Strippers", category: "Electrical", quantity: 17, unitPrice: 9.5, reorderLevel: 10, supplier: "VoltLine" }
  ];
}


function getProducts() {
  return products;
}

function getProductById(id) {
  return products.find(p => p.id === Number(id));
}

function getProductsByCategory(category) {
  return products.filter(p => p.category === category);
}

function getCategories() {
  return [...new Set(products.map(p => p.category))];
}


function getStockStatus(product) {
  if (product.quantity === 0) return "Out of Stock";
  if (product.quantity <= product.reorderLevel) return "Low Stock";
  return "In Stock";
}

function getLowStockProducts() {
  return products.filter(p => p.quantity > 0 && p.quantity <= p.reorderLevel);
}

function getOutOfStockProducts() {
  return products.filter(p => p.quantity === 0);
}


function getStockStatistics() {
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  const lowStockCount = getLowStockProducts().length;
  const outOfStockCount = getOutOfStockProducts().length;
  const inStockCount = totalProducts - lowStockCount - outOfStockCount;

  return { totalProducts, totalValue, lowStockCount, outOfStockCount, inStockCount };
}

function getCategorySummary() {
  const categories = getCategories();
  return categories.map(category => {
    const items = getProductsByCategory(category);
    const totalValue = items.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
    const totalQuantity = items.reduce((sum, p) => sum + p.quantity, 0);
    return { category, totalValue, totalQuantity, itemCount: items.length };
  });
}

function getTopProductsByValue(limit = 5) {
  return [...products]
    .sort((a, b) => (b.quantity * b.unitPrice) - (a.quantity * a.unitPrice))
    .slice(0, limit);
}

// -------- Filtering --------
function filterByCategory(list, category) {
  if (!category || category === "all") return list;
  return list.filter(p => p.category === category);
}

function filterByStockStatus(list, status) {
  if (!status || status === "all") return list;
  return list.filter(p => getStockStatus(p) === status);
}

function filterByPriceRange(list, min, max) {
  const minVal = min !== null && min !== "" ? Number(min) : 0;
  const maxVal = max !== null && max !== "" ? Number(max) : Infinity;
  return list.filter(p => p.unitPrice >= minVal && p.unitPrice <= maxVal);
}

function applyFilters({ category, stockStatus, minPrice, maxPrice }) {
  let result = getProducts();
  result = filterByCategory(result, category);
  result = filterByStockStatus(result, stockStatus);
  result = filterByPriceRange(result, minPrice, maxPrice);
  return result;
}


function searchProducts(list, query) {
  if (!query) return list;
  const q = query.trim().toLowerCase();
  return list.filter(p =>
    p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
  );
}


function simulateInventoryChange() {
  const index = Math.floor(Math.random() * products.length);
  const product = products[index];
  const change = Math.random() > 0.5 ? -1 : 1; // sell one or restock one
  product.quantity = Math.max(0, product.quantity + change * (Math.floor(Math.random() * 3) + 1));
  return product;
}


function exportToCSV(list) {
  const headers = ["SKU", "Name", "Category", "Quantity", "Unit Price", "Stock Status", "Supplier"];
  const rows = list.map(p => [
    p.sku,
    p.name,
    p.category,
    p.quantity,
    p.unitPrice.toFixed(2),
    getStockStatus(p),
    p.supplier
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  return csvContent;
}

function downloadCSV(csvContent, filename = "inventory_export.csv") {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
