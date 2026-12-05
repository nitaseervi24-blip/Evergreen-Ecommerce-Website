
const productGrid = document.getElementById("productGrid");
const salesGrid = document.getElementById("salesGrid");
const newArrivalsGrid = document.getElementById("newArrivalsGrid");
const winterGrid = document.getElementById("winterGrid");

let products = [];
let cart = [];
let wishlist = [];
let isLoggedIn = false;

let currentCategory = "";
let currentBrand = "";

const categoryMap = {
  Women: ["women"],
  Men: ["men"],
  Kids: ["kids"],
  Electronics: ["electronics"],
  Furniture: ["furniture", "home & living"],
  Groceries: ["groceries"]
};

const winterKeywords = [
  "winter", "jacket", "sweater", "hoodie", "coat",
  "sweatshirt", "wool", "thermal", "scarf", "gloves"
];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getProductDate(product) {
  if (product.createdAt || product.updatedAt) {
    return new Date(product.createdAt || product.updatedAt).getTime();
  }

  if (product._id && /^[a-f\d]{24}$/i.test(product._id)) {
    return parseInt(String(product._id).substring(0, 8), 16) * 1000;
  }

  return 0;
}

function getDiscount(product) {
  const price = Number(product.price || 0);
  const oldPrice = Number(product.oldPrice || 0);

  if (oldPrice <= price || oldPrice <= 0) return 0;

  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

function isWinterProduct(product) {
  const details = [
    product.name,
    product.category,
    product.description,
    product.badge
  ].join(" ").toLowerCase();

  return winterKeywords.some(keyword => details.includes(keyword));
}

// PRODUCT CARD

// PRODUCT CARD
function createProductCard(product) {
  const wishlistIds = wishlist.map(item =>
    String(item._id || item)
  );

  const inWishlist = wishlistIds.includes(String(product._id));
  const outOfStock = Number(product.stock) <= 0;

  const price = Number(product.price || 0);
  const oldPrice = Number(product.oldPrice || 0);
  const discount = getDiscount(product);

  // Calculate 5% cashback
  const cashbackRate = 0.05;
  const cashback = Math.round(price * cashbackRate);

  return `
    <article class="product-card">
      <div class="product-image">
        <img
          src="${escapeHTML(product.image || "")}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
          onerror="this.style.display='none'"
        >

        <span class="product-badge">
          ${discount ? `${discount}% OFF` : escapeHTML(product.badge || "NEW")}
        </span>
      </div>

      <div class="product-info">
        <p class="product-category">
          ${escapeHTML(product.brand || product.category || "Evergreen")}
        </p>

        <h3>${escapeHTML(product.name)}</h3>

        <p class="product-description">
          ${escapeHTML(product.description || "")}
        </p>

        <p class="product-rating">
          ★ ${Number(product.rating || 0).toFixed(1)}
        </p>

        <p class="product-price">
          ₹${price.toLocaleString("en-IN")}
          ${oldPrice > price
            ? `<del>₹${oldPrice.toLocaleString("en-IN")}</del>`
            : ""}
        </p>

        <div class="product-cashback">
          <span>₹</span>
          Earn ₹${cashback.toLocaleString("en-IN")} cashback
        </div>

        <p class="stock-status"
           style="color:${outOfStock ? '#b00020' : '#245c3a'}">
          ${outOfStock ? "Out of Stock" : "In Stock"}
        </p>

        <div class="product-actions">
          <button
            type="button"
            onclick="addToCart('${escapeHTML(product._id)}')"
            ${outOfStock ? "disabled" : ""}
          >
            ${outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>

          <button
            type="button"
            onclick="toggleWishlist('${escapeHTML(product._id)}')"
            aria-label="Toggle wishlist"
          >
            ${inWishlist ? "♥" : "♡"}
          </button>
        </div>
      </div>
    </article>
  `;
}

// DISPLAY PRODUCTS
function displayProducts(items, targetGrid = productGrid) {
  if (!targetGrid) return;

  if (!items || !items.length) {
    targetGrid.innerHTML = `
      <p class="section-loading">
        No matching products available right now.
      </p>
    `;
    return;
  }

  targetGrid.innerHTML = items
    .map(product => createProductCard(product))
    .join("");
}


// RENDER HOMEPAGE COLLECTIONS
function renderCollections() {

  // SALES: Top 8 products by discount percentage
  const sales = [...products]
    .filter(product => getDiscount(product) > 0)
    .sort((a, b) => getDiscount(b) - getDiscount(a))
    .slice(0, 8);

  displayProducts(sales, salesGrid);

  // NEW ARRIVALS: Exclude products already in Sales
  const salesIds = new Set(
    sales.map(product => String(product._id))
  );

  const newArrivals = [...products]
    .filter(product => !salesIds.has(String(product._id)))
    .sort((a, b) => getProductDate(b) - getProductDate(a))
    .slice(0, 8);

  displayProducts(newArrivals, newArrivalsGrid);

  // WINTER COLLECTION
  const winterProducts = products
    .filter(isWinterProduct)
    .sort((a, b) => getProductDate(b) - getProductDate(a));

  displayProducts(winterProducts.slice(0, 8), winterGrid);

  // BEST SELLERS
  const bestSellers = [...products]
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));

  displayProducts(bestSellers, productGrid);
}

// CATEGORY FILTER

function filterCategory(category) {
  const categoryPages = {
    Women: "women.html",
    Men: "men.html",
    Kids: "kids.html",
    Electronics: "electronics.html",
    Furniture: "furniture.html",
    Groceries: "groceries.html",
    Winter: "winter.html"
  };

  const page = categoryPages[category];

  if (page) {
    window.location.href = page;
  }
}

   
// BRAND FILTER
function filterBrand(brand) {
  currentBrand = brand;
  currentCategory = "";

  const filteredProducts = products.filter(product => {
    const productBrand = String(product.brand || "").toLowerCase();

    return productBrand === brand.toLowerCase();
  });

  const heading = document.querySelector("#featured h2");

  if (heading) {
    heading.textContent = `${brand} Products`;
  }

  displayProducts(filteredProducts);

  document.getElementById("featured")?.scrollIntoView({
    behavior: "smooth"
  });
}

// LOAD PRODUCTS FROM MONGODB
async function loadProducts() {
  try {
    const response = await fetch("/api/products");

    if (!response.ok) {
      throw new Error("Could not load products.");
    }

    products = await response.json();

    renderCollections();

    if (currentCategory) {
      filterCategory(currentCategory);
    } else if (currentBrand) {
      filterBrand(currentBrand);
    }

  } catch (error) {
    console.error("Product loading error:", error);

    [
      productGrid,
      salesGrid,
      newArrivalsGrid,
      winterGrid
    ].forEach(grid => {
      if (grid) {
        grid.innerHTML = `
          <p class="section-loading">
            Products could not be loaded. Please refresh.
          </p>
        `;
      }
    });
  }
}

// LOAD USER DATA
async function loadUserData() {
  try {
    const response = await fetch("/api/auth/me");

    if (!response.ok) {
      isLoggedIn = false;
      cart = [];
      wishlist = [];

      updateCartCount();
      updateWishlistCount();
      return;
    }

    isLoggedIn = true;

    const [cartResponse, wishlistResponse] = await Promise.all([
      fetch("/api/user/cart"),
      fetch("/api/user/wishlist")
    ]);

    if (!cartResponse.ok || !wishlistResponse.ok) {
      throw new Error("Could not load account data.");
    }

    cart = await cartResponse.json();
    wishlist = await wishlistResponse.json();

    updateCartCount();
    updateWishlistCount();

    renderCollections();

    if (currentCategory) {
      filterCategory(currentCategory);
    } else if (currentBrand) {
      filterBrand(currentBrand);
    }

  } catch (error) {
    console.error("Account data error:", error);
  }
}

// LOGIN CHECK
function requireLogin() {
  if (!isLoggedIn) {
    alert("Please log in to use your cart and wishlist.");
    window.location.href = "account.html";
    return false;
  }

  return true;
}

// ADD TO CART
async function addToCart(productId) {
  if (!requireLogin()) return;

  try {
    const response = await fetch("/api/user/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ productId })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Could not add product to cart.");
      return;
    }

    await loadUserData();
    alert(data.message || "Product added to cart!");

  } catch (error) {
    console.error("Add to cart error:", error);
    alert("Something went wrong. Please try again.");
  }
}

// WISHLIST
async function toggleWishlist(productId) {
  if (!requireLogin()) return;

  const exists = wishlist.some(item =>
    String(item._id || item) === String(productId)
  );

  try {
    const response = await fetch(
      exists
        ? `/api/user/wishlist/${productId}`
        : "/api/user/wishlist",
      {
        method: exists ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        ...(!exists
          ? { body: JSON.stringify({ productId }) }
          : {})
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Could not update wishlist.");
      return;
    }

    await loadUserData();

    alert(
      exists
        ? "Product removed from wishlist!"
        : "Product added to wishlist!"
    );

  } catch (error) {
    console.error("Wishlist error:", error);
    alert("Something went wrong. Please try again.");
  }
}

// CART COUNT
function updateCartCount() {
  const count = cart.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  const element = document.getElementById("cartCount");

  if (element) {
    element.textContent = count;
  }
}

// WISHLIST COUNT
function updateWishlistCount() {
  const element = document.getElementById("wishlistCount");

  if (element) {
    element.textContent = wishlist.length;
  }
}

// SEARCH
const searchForm = document.getElementById("searchForm");

if (searchForm) {
  searchForm.addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("searchInput");
    const searchTerm = input.value.trim().toLowerCase();

    currentCategory = "";
    currentBrand = "";

    const filteredProducts = products.filter(product => {
      const details = [
        product.name,
        product.category,
        product.brand,
        product.description
      ].join(" ").toLowerCase();

      return details.includes(searchTerm);
    });

    const heading = document.querySelector("#featured h2");

    if (heading) {
      heading.textContent = searchTerm
        ? `Search Results for "${input.value.trim()}"`
        : "⭐ Best Sellers & Featured Products";
    }

    displayProducts(
      searchTerm ? filteredProducts : [...products].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      )
    );

    document.getElementById("featured")?.scrollIntoView({
      behavior: "smooth"
    });
  });
}

// NEWSLETTER MESSAGE
const newsletterForm = document.getElementById("newsletterForm");

if (newsletterForm) {
  newsletterForm.addEventListener("submit", event => {
    event.preventDefault();

    const message = document.getElementById("newsletterMessage");

    if (message) {
      message.textContent =
        "Newsletter signup is not connected yet.";
    }
  });
}

// INITIALIZE STORE
async function initializeStore() {
  await Promise.all([
    loadProducts(),
    loadUserData()
  ]);
}

initializeStore();
