document.addEventListener("DOMContentLoaded", () => {
  const productGrid = document.getElementById("product-grid");
  const loader = document.getElementById("loader");
  const errorMessage = document.getElementById("error-message");
  const categoryFilter = document.getElementById("categoryFilter");
  const searchInput = document.getElementById("searchInput");
  const cartCount = document.getElementById("cart-count");
  const toastContainer = document.getElementById("toast-container");
  const checkoutFloating = document.getElementById("checkout-floating");

  // Modal produk
  const modal = document.getElementById("productModal");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalProductName = document.getElementById("modal-product-name");
  const modalPrice = document.getElementById("modal-price");
  const modalDescription = document.getElementById("modal-description");
  const modalAddToCartBtn = document.getElementById("modal-add-to-cart");
  const closeModalBtn = document.getElementById("closeModalBtn");

  // Modal keranjang
  const cartModal = document.getElementById("cartModal");
  const cartBtn = document.getElementById("cart-btn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkoutBtn");

  let products = [];
  let filteredProducts = [];
  let categories = [];
  let cart = [];

  const API_URL = "https://fakestoreapi.com/products";

  // Ambil data produk dari API
  async function fetchProducts() {
    loader.style.display = "block";
    try {
      const res = await fetch(API_URL);
      products = await res.json();
      filteredProducts = products;
      renderProducts(products);
      setCategories();
    } catch {
      errorMessage.classList.remove("hidden");
    } finally {
      loader.style.display = "none";
    }
  }

  // Isi dropdown kategori
  function setCategories() {
    categories = [...new Set(products.map((p) => p.category))];
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Semua Kategori";
    categoryFilter.appendChild(allOption);

    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
      categoryFilter.appendChild(opt);
    });
  }

  // Tampilkan daftar produk
  function renderProducts(list) {
    productGrid.innerHTML = "";
    if (list.length === 0) {
      productGrid.innerHTML = `<p class="text-gray-500 col-span-full text-center">Tidak ada produk ditemukan.</p>`;
      return;
    }
    list.forEach((p) => {
      const card = document.createElement("div");
      card.className =
        "product-card bg-white rounded-lg shadow-sm flex flex-col overflow-hidden cursor-pointer";
      card.dataset.id = p.id;
      card.innerHTML = `
        <div class="p-4 h-48 flex items-center justify-center bg-white">
          <img src="${
            p.image
          }" class="max-h-full max-w-full object-contain" alt="${p.title}">
        </div>
        <div class="p-4 border-t border-gray-200 flex flex-col flex-grow">
          <span class="text-xs text-gray-500 capitalize">${p.category}</span>
          <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow">${p.title.substring(
            0,
            40
          )}...</h3>
          <div class="mt-4 flex justify-between items-center">
            <p class="text-lg font-bold text-blue-600">Rp ${(
              p.price * 15000
            ).toLocaleString("id-ID")}</p>
            <button class="add-to-cart-btn bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-full w-9 h-9 flex items-center justify-center transition">
              <i class="fas fa-cart-plus"></i>
            </button>
          </div>
        </div>`;
      productGrid.appendChild(card);
    });
  }

  // Filter produk
  function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCat = categoryFilter.value;
    filteredProducts = products.filter((p) => {
      const matchCat = selectedCat === "all" || p.category === selectedCat;
      const matchSearch = p.title.toLowerCase().includes(searchTerm);
      return matchCat && matchSearch;
    });
    renderProducts(filteredProducts);
  }

  categoryFilter.addEventListener("change", filterProducts);
  searchInput.addEventListener("input", filterProducts);

  // Modal detail produk
  function showProductDetail(id) {
    const p = products.find((x) => x.id == id);
    modalImage.src = p.image;
    modalCategory.textContent = p.category;
    modalProductName.textContent = p.title;
    modalPrice.textContent = `Rp ${(p.price * 15000).toLocaleString("id-ID")}`;
    modalDescription.textContent = p.description;
    modalAddToCartBtn.dataset.id = id;
    modal.classList.remove("hidden");
  }

  // Tambah produk ke keranjang
  function addToCart(id) {
    const p = products.find((x) => x.id == id);
    const exist = cart.find((i) => i.id == id);
    if (exist) exist.qty++;
    else cart.push({ ...p, qty: 1 });
    updateCartUI();
    showToast(`+1 ${p.title.substring(0, 25)}...`);
  }

  // Update tampilan keranjang
  function updateCartUI() {
    cartCount.textContent = cart.reduce((a, b) => a + b.qty, 0);
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `<p class="text-gray-500 text-center">Keranjang kosong.</p>`;
      cartTotalEl.textContent = "Rp 0";
      checkoutFloating.classList.add("hidden");
      return;
    }

    cartItemsContainer.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
      const sub = item.qty * item.price * 15000;
      total += sub;

      const div = document.createElement("div");
      div.className =
        "flex justify-between items-center bg-gray-50 border rounded-lg p-3 shadow-sm";

      div.innerHTML = `
        <div class="flex items-center space-x-3">
          <img src="${item.image}" alt="${item.title}" class="w-14 h-14 rounded-lg object-cover">
          <div>
            <h4 class="text-sm font-semibold text-gray-800">${item.title.substring(
              0,
              30
            )}...</h4>
            <p class="text-xs text-gray-500">Rp ${(item.price * 15000).toLocaleString(
              "id-ID"
            )}</p>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <button class="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded decreaseQty">−</button>
          <span class="w-6 text-center font-medium">${item.qty}</span>
          <button class="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded increaseQty">+</button>
          <button class="text-red-500 hover:text-red-700 deleteItem"><i class="fas fa-trash"></i></button>
        </div>
      `;

      div.querySelector(".increaseQty").addEventListener("click", () => {
        item.qty++;
        updateCartUI();
      });

      div.querySelector(".decreaseQty").addEventListener("click", () => {
        if (item.qty > 1) item.qty--;
        else cart.splice(index, 1);
        updateCartUI();
      });

      div.querySelector(".deleteItem").addEventListener("click", () => {
        cart.splice(index, 1);
        updateCartUI();
      });

      cartItemsContainer.appendChild(div);
    });

    cartTotalEl.textContent = `Rp ${total.toLocaleString("id-ID")}`;
    checkoutFloating.classList.remove("hidden");
  }

  // Kirim pesanan via Fonnte
  async function checkoutViaFonnte() {
    if (!cart.length) return alert("Keranjang kosong!");

    let pesan = `🛒 *Pesanan Baru dari Derenstore*%0A%0A`;
    let total = 0;
    cart.forEach((i) => {
      const sub = i.qty * i.price * 15000;
      total += sub;
      pesan += `• ${i.title} (x${i.qty}) = Rp ${sub.toLocaleString("id-ID")}%0A`;
    });
    pesan += `%0A💰 *Total:* Rp ${total.toLocaleString("id-ID")}%0A`;
    pesan += `Terima kasih telah berbelanja di *Lesastore*! 💕`;

    const token = "aNau7mWELd2hKiwEYS9Y"; // token Fonnte kamu
    const nomorTujuan = "628813591618"; // nomor WhatsApp penerima (tanpa +)

    try {
      const response = await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: { "Authorization": token },
        body: new URLSearchParams({
          target: nomorTujuan,
          message: decodeURIComponent(pesan),
        }),
      });

      const result = await response.json();
      console.log(result);

      if (result.status === true || result.success) {
        alert("✅ Pesanan berhasil dikirim ke WhatsApp toko melalui Fonnte!");
        cart = [];
        updateCartUI();
        cartModal.classList.add("hidden");
      } else {
        alert("⚠️ Gagal mengirim pesan. Periksa token atau nomor tujuan di Fonnte.");
      }
    } catch (error) {
      console.error(error);
      alert("❌ Terjadi kesalahan saat mengirim ke Fonnte!");
    }
  }

  // Toast kecil
  function showToast(txt) {
    const t = document.createElement("div");
    t.className =
      "toast-notification bg-blue-600 text-white px-4 py-2 rounded shadow-lg mb-2";
    t.textContent = txt;
    toastContainer.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  // Event listener
  productGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    const btn = e.target.closest(".add-to-cart-btn");
    if (btn) addToCart(card.dataset.id);
    else if (card) showProductDetail(card.dataset.id);
  });

  modalAddToCartBtn.addEventListener("click", () => {
    addToCart(modalAddToCartBtn.dataset.id);
    modal.classList.add("hidden");
  });

  closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"));
  cartBtn.addEventListener("click", () => cartModal.classList.remove("hidden"));
  closeCartBtn.addEventListener("click", () => cartModal.classList.add("hidden"));
  checkoutBtn.addEventListener("click", checkoutViaFonnte);
  checkoutFloating.addEventListener("click", checkoutViaFonnte);

  fetchProducts();
});