
const API_BASE = "http://localhost:5000/api";

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const genderFilter = document.getElementById("genderFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priceFilter = document.getElementById("priceFilter");

let products = [];

// Display Products
function displayProducts(productsList) {
    productsGrid.innerHTML = "";

    if (productsList.length === 0) {
        productsGrid.innerHTML = `
            <p class="no-products">No products found.</p>
        `;
        return;
    }

    productsList.forEach(product => {
        const productCard = document.createElement("div");
        productCard.classList.add("product-card");

        productCard.innerHTML = `
            <img src="/${product.image}" alt="${product.name}">

            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-color">Color: ${product.color}</p>
                <p class="product-price">${product.price} EGP</p>

                <button onclick="viewProduct('${product._id}')">
                    View Details
                </button>
            </div>
        `;

        productsGrid.appendChild(productCard);
    });
}

// View Product Details
function viewProduct(productId) {
    window.location.href =
        `product-details.html?id=${encodeURIComponent(productId)}`;
}

// Filter Products
function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedGender = genderFilter.value;
    const selectedCategory = categoryFilter.value;
    const maxPrice = priceFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.color.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm);

        const matchesGender =
            selectedGender === "all" ||
            product.gender === selectedGender;

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const matchesPrice =
            maxPrice === "all" ||
            product.price <= Number(maxPrice);

        return matchesSearch &&
            matchesGender &&
            matchesCategory &&
            matchesPrice;
    });

    displayProducts(filteredProducts);
}

// Search and Filter Events
searchInput.addEventListener("input", filterProducts);
genderFilter.addEventListener("change", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
priceFilter.addEventListener("change", filterProducts);

// Load Products from Backend
async function loadProducts() {
    try {
        productsGrid.innerHTML = `
            <p class="loading-products">Loading products...</p>
        `;

        const response = await fetch(`${API_BASE}/products`);

        if (!response.ok) {
            throw new Error("Failed to load products.");
        }

        products = await response.json();

        displayProducts(products);

    } catch (error) {
        console.error("Products loading error:", error);

        productsGrid.innerHTML = `
            <p class="no-products">
                Could not load products. Please try again later.
            </p>
        `;
    }
}

loadProducts();
