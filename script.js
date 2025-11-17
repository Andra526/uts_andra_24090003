// ===============================
// DATA DEFAULT (JIKA LOCALSTORAGE KOSONG)
// ===============================
const defaultProducts = [
    { id: 1, name: "Kopi Gayo", price: 25000, stock: 50 },
    { id: 2, name: "Teh Hitam", price: 18000, stock: 30 },
    { id: 3, name: "Gula Aren Premium", price: 20000, stock: 40 }
];

let products = [];

// ===============================
// LOAD DATA PRODUK + DASHBOARD
// ===============================
function loadData() {
    const savedProducts = localStorage.getItem("products");

    if (savedProducts) {
        products = JSON.parse(savedProducts);
    } else {
        products = defaultProducts;
        localStorage.setItem("products", JSON.stringify(products));
    }

    let salesData = JSON.parse(localStorage.getItem("sales"));

    if (!salesData || salesData.length === 0) {
        salesData = products.map(p => ({
            id: p.id,
            name: p.name,
            quantity: 1,
            total: p.price * 1,
            date: new Date().toLocaleString("id-ID") // ➕ TAMBAHAN
        }));
        localStorage.setItem("sales", JSON.stringify(salesData));
    }

    if (document.getElementById("productTable")) renderTable();
    if (document.getElementById("totalProducts")) updateDashboard();

    // ➕ TAMBAHAN: render tabel sales jika halaman sales.html
    if (document.getElementById("salesTable")) renderSalesTable();
}

// ===============================
// SIMPAN DATA
// ===============================
function saveToStorage() {
    localStorage.setItem("products", JSON.stringify(products));
    updateDashboard();
}

// ===============================
// RENDER TABEL PRODUK
// ===============================
function renderTable() {
    const table = document.getElementById("productTable");
    if (!table) return;

    table.innerHTML = "";

    products.forEach((p, i) => {
        table.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${p.name}</td>
                <td>Rp ${Number(p.price).toLocaleString("id-ID")}</td>
                <td>${p.stock}</td>
                <td>
                    <button onclick="openEditModal(${i})" class="edit-btn">Edit</button>
                    <button onclick="deleteProduct(${i})" class="delete-btn">Hapus</button>
                </td>
            </tr>
        `;
    });
}

// ===============================
// ➕ TAMBAHAN: RENDER SALES TABLE
// ===============================
function renderSalesTable() {
    const table = document.getElementById("salesTable");
    if (!table) return;

    let salesData = JSON.parse(localStorage.getItem("sales")) || [];

    table.innerHTML = "";

    salesData.forEach((s, i) => {
        table.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${s.name}</td>
                <td>${s.quantity}</td>
                <td>Rp ${s.total.toLocaleString("id-ID")}</td>
                <td>${s.date || "-"}</td>
            </tr>
        `;
    });
}


// ===============================
// LOGIN PAGE
// ===============================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        const validEmail = "andra@gmail.com";
        const validPassword = "24090003";

        if (email === validEmail && password === validPassword) {
            alert("Login berhasil!");
            window.location.href = "dashboard.html";
        } else {
            alert("Email atau password salah!");
        }
    });
}

const btnGoProducts = document.getElementById("btnGoProducts");
if (btnGoProducts) {
    btnGoProducts.addEventListener("click", () => {
        window.location.href = "product.html";
    });
}

// ===============================
// MODAL: ADD PRODUCT
// ===============================
function openAddModal() {
    document.getElementById("addModal").style.display = "flex";
}

function closeAddModal() {
    document.getElementById("addModal").style.display = "none";
}

function saveProduct() {
    const name = document.getElementById("addName").value;
    const price = document.getElementById("addPrice").value;
    const stock = document.getElementById("addStock").value;

    if (!name || !price || !stock) return alert("Isi semua field!");

    const newId = products.length ? products[products.length - 1].id + 1 : 1;

    products.push({
        id: newId,
        name,
        price: Number(price),
        stock: Number(stock)
    });

    localStorage.setItem("products", JSON.stringify(products));

    let salesData = JSON.parse(localStorage.getItem("sales")) || [];
    salesData.push({
        id: newId,
        name,
        quantity: 1,
        total: Number(price),
        date: new Date().toLocaleString("id-ID") // ➕ TAMBAHAN
    });
    localStorage.setItem("sales", JSON.stringify(salesData));

    saveToStorage();
    renderTable();
    closeAddModal();

    document.getElementById("addName").value = "";
    document.getElementById("addPrice").value = "";
    document.getElementById("addStock").value = "";
}

// ===============================
// MODAL: EDIT PRODUCT
// ===============================
function openEditModal(i) {
    document.getElementById("editModal").style.display = "flex";
    document.getElementById("editIndex").value = i;

    document.getElementById("editName").value = products[i].name;
    document.getElementById("editPrice").value = products[i].price;
    document.getElementById("editStock").value = products[i].stock;
}

function closeEditModal() {
    document.getElementById("editModal").style.display = "none";
}

function updateProduct() {
    const i = document.getElementById("editIndex").value;

    products[i].name = document.getElementById("editName").value;
    products[i].price = Number(document.getElementById("editPrice").value);
    products[i].stock = Number(document.getElementById("editStock").value);

    let salesData = JSON.parse(localStorage.getItem("sales")) || [];
    const sIndex = salesData.findIndex(s => s.id === products[i].id);

    if (sIndex !== -1) {
        salesData[sIndex].name = products[i].name;
        salesData[sIndex].total = salesData[sIndex].quantity * products[i].price;
        localStorage.setItem("sales", JSON.stringify(salesData));
    }

    saveToStorage();
    renderTable();
    closeEditModal();
}

// ===============================
// HAPUS PRODUK
// ===============================
function deleteProduct(i) {
    if (!confirm("Yakin ingin menghapus?")) return;

    const deletedId = products[i].id;
    products.splice(i, 1);

    let salesData = JSON.parse(localStorage.getItem("sales")) || [];
    salesData = salesData.filter(s => s.id !== deletedId);
    localStorage.setItem("sales", JSON.stringify(salesData));

    saveToStorage();
    renderTable();
}

// ===============================
// PERHITUNGAN DASHBOARD
// ===============================
function updateDashboard() {
    const totalProductsBox = document.getElementById("totalProducts");
    const totalSalesBox = document.getElementById("totalSales");
    const totalRevenueBox = document.getElementById("totalRevenue");

    if (!totalProductsBox || !totalSalesBox || !totalRevenueBox) return;

    totalProductsBox.textContent = products.length;

    const salesData = JSON.parse(localStorage.getItem("sales")) || [];
    const totalSales = salesData.reduce((acc, s) => acc + s.quantity, 0);
    totalSalesBox.textContent = totalSales;

    const totalRevenue = salesData.reduce((acc, s) => acc + s.total, 0);
    totalRevenueBox.textContent = "Rp " + totalRevenue.toLocaleString("id-ID");
}

// ===============================
// SIDEBAR REDIRECT
// ===============================
function safeRedirect(id, url) {
    const btn = document.getElementById(id);
    if (btn) btn.onclick = () => location.href = url;
}

safeRedirect("btnHome", "dashboard.html");
safeRedirect("btnSales", "sales.html");
safeRedirect("btnProducts", "product.html");
safeRedirect("btnSettings", "settings.html");

// ===============================
// LOGOUT
// ===============================
function logout() {
    alert("Anda telah logout!");
    window.location.href = "index.html";
}

// ===============================
// LOAD PAGE
// ===============================
window.addEventListener("DOMContentLoaded", loadData);
