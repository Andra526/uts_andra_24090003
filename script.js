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
    // Ambil products dari localStorage
    const savedProducts = localStorage.getItem("products");
    if (savedProducts) {
        products = JSON.parse(savedProducts);
    } else {
        products = defaultProducts;
        localStorage.setItem("products", JSON.stringify(products));
    }

    // Inisialisasi sales jika belum ada (berdasarkan produk)
    let salesData = JSON.parse(localStorage.getItem("sales"));
    if (!salesData || salesData.length === 0) {
        salesData = products.map(p => ({
            id: p.id,
            name: p.name,
            quantity: p.sold || 0,  // Jika ada sold sebelumnya, gunakan; default 0
            total: (p.sold || 0) * p.price
        }));
        localStorage.setItem("sales", JSON.stringify(salesData));
    }

    // Render tabel jika ada
    if (document.getElementById("productTable")) {
        renderTable();
    }

    // Update dashboard jika ada
    if (document.getElementById("totalProducts")) {
        updateDashboard();
    }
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
        window.location.href = "product.html"; // ganti dengan nama file produkmu
    });
}

// ===============================
// MODAL: ADD PRODUCT
// ===============================
function openAddModal() {
    const modal = document.getElementById("addModal");
    if (modal) modal.style.display = "flex";
}

function closeAddModal() {
    const modal = document.getElementById("addModal");
    if (modal) modal.style.display = "none";
}

function saveProduct() {
    const name = document.getElementById("addName").value;
    const price = document.getElementById("addPrice").value;
    const stock = document.getElementById("addStock").value;

    if (!name || !price || !stock) return alert("Isi semua field!");

    const newId = products.length ? products[products.length - 1].id + 1 : 1;

    // Tambah produk baru
    products.push({
        id: newId,
        name,
        price: Number(price),
        stock: Number(stock)
    });

    // Tambah entry ke salesData (simulasi penjualan awal: quantity 1, total = price * 1)
    let salesData = JSON.parse(localStorage.getItem("sales")) || [];
    salesData.push({
        id: newId,
        name,
        quantity: 1,  // Simulasi: produk baru langsung terjual 1 unit
        total: Number(price) * 1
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
    const modal = document.getElementById("editModal");
    if (!modal) return;

    modal.style.display = "flex";
    document.getElementById("editIndex").value = i;

    document.getElementById("editName").value = products[i].name;
    document.getElementById("editPrice").value = products[i].price;
    document.getElementById("editStock").value = products[i].stock;
}

function closeEditModal() {
    const modal = document.getElementById("editModal");
    if (modal) modal.style.display = "none";
}

function updateProduct() {
    const i = document.getElementById("editIndex").value;

    products[i].name = document.getElementById("editName").value;
    products[i].price = Number(document.getElementById("editPrice").value);
    products[i].stock = Number(document.getElementById("editStock").value);

    // Update salesData jika nama/harga berubah (quantity tetap, total dihitung ulang)
    let salesData = JSON.parse(localStorage.getItem("sales")) || [];
    const salesIndex = salesData.findIndex(s => s.id === products[i].id);
    if (salesIndex !== -1) {
        salesData[salesIndex].name = products[i].name;
        salesData[salesIndex].total = salesData[salesIndex].quantity * products[i].price;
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

    // Hapus dari products
    const deletedId = products[i].id;
    products.splice(i, 1);

    // Hapus dari salesData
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

    // Total Produk
    totalProductsBox.textContent = products.length;

    // Total Sales (jumlah quantity dari salesData)
    const salesData = JSON.parse(localStorage.getItem("sales")) || [];
    const totalSales = salesData.reduce((acc, s) => acc + s.quantity, 0);
    totalSalesBox.textContent = totalSales;

    // Total Revenue (total uang dari salesData)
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
    localStorage.clear(); // bersihkan data login (opsional)
    alert("Anda telah logout!");
    window.location.href = "index.html"; // kembali ke halaman login
}




// ===============================
// LOAD PAGE
// ===============================
window.addEventListener("DOMContentLoaded", loadData);

