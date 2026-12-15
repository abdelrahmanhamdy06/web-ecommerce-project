
// =========================================
// Products Page - DOM Elements
// =========================================

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const genderFilter = document.getElementById("genderFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priceFilter = document.getElementById("priceFilter");


// =========================================
// Display Products
// =========================================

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
            <img src="${product.image}" alt="${product.name}">

            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-color">Color: ${product.color}</p>
                <p class="product-price">${product.price} EGP</p>

                <button onclick="viewProduct(${product.id})">
                    View Details
                </button>
            </div>
        `;

        productsGrid.appendChild(productCard);
    });
}


// =========================================
// View Product Details
// =========================================

function viewProduct(productId) {

    window.location.href =
        `product-details.html?id=${productId}`;
}


// =========================================
// Filter Products
// =========================================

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


// =========================================
// Search & Filter Event Listeners
// =========================================

searchInput.addEventListener("input", filterProducts);
genderFilter.addEventListener("change", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
priceFilter.addEventListener("change", filterProducts);


// =========================================
// Load All Products
// =========================================

displayProducts(products);
