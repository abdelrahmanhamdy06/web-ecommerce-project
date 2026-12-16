
const API_BASE = "/api/products";

const form = document.getElementById("product-form");

const productIdInput = document.getElementById("product-id");
const nameInput = document.getElementById("product-name");
const priceInput = document.getElementById("product-price");
const categoryInput = document.getElementById("product-category");
const genderInput = document.getElementById("product-gender");
const colorInput = document.getElementById("product-color");
const imageInput = document.getElementById("product-image");
const descriptionInput = document.getElementById("product-description");

const formModeLabel = document.getElementById("form-mode-label");
const submitBtn = document.getElementById("submit-product-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const tbody = document.getElementById("manage-products-tbody");
const productsCountEl = document.getElementById("products-count");
const searchInput = document.getElementById("manage-search");
const feedbackEl = document.getElementById("manage-feedback");

let allProducts = [];

// Show feedback message
function showFeedback(message, type = "success") {
  feedbackEl.textContent = message;
  feedbackEl.className = `manage-feedback manage-feedback--${type}`;
  feedbackEl.hidden = false;
}

// Hide feedback message
function hideFeedback() {
  feedbackEl.hidden = true;
  feedbackEl.textContent = "";
}

// Reset form
function resetForm() {
  form.reset();

  productIdInput.value = "";

  formModeLabel.textContent = "Add New Product";
  submitBtn.textContent = "Save Product";

  cancelEditBtn.hidden = true;
}

// Start editing a product
function startEditProduct(product) {
  hideFeedback();

  productIdInput.value = product._id;
  nameInput.value = product.name || "";
  priceInput.value = product.price ?? "";
  categoryInput.value = product.category || "";
  genderInput.value = product.gender || "";
  colorInput.value = product.color || "";
  imageInput.value = product.image || "";
  descriptionInput.value = product.description || "";

  formModeLabel.textContent = "Edit Product";
  submitBtn.textContent = "Update Product";

  cancelEditBtn.hidden = false;

  nameInput.focus();
}

// Normalize API response
function normalizeProductsResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.products)) return data.products;
  if (Array.isArray(data.data)) return data.data;

  return [];
}

// Render products
function renderProducts(products) {
  productsCountEl.textContent = String(products.length);

  if (!products.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="manage-empty-cell">
          No products found.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = products
    .map((item) => {
      const safeId = String(item._id || "");
      const safeName = String(item.name || "");
      const safeCategory = String(item.category || "");

      const safeImage = item.image
        ? `/${item.image.replace(/^\/+/, "")}`
        : "/assets/images/placeholder.jpg";

      const priceNumber = Number(item.price || 0).toFixed(2);

      return `
        <tr data-id="${safeId}">
          <td>
            <div class="manage-item-cell">
              <img
                src="${safeImage}"
                alt="${safeName}"
                class="manage-thumb"
              />

              <div>
                <span class="manage-item-name">${safeName}</span>
                <span class="manage-item-desc">
                  ${item.color || ""}
                </span>
              </div>
            </div>
          </td>

          <td>${safeCategory}</td>
          <td>${Number(item.price || 0).toLocaleString("en-US")} EGP</td>
          <td>
            <div class="manage-actions-cell">

              <button
                type="button"
                class="manage-btn manage-btn--edit"
                data-action="edit"
                data-id="${safeId}"
              >
                Edit
              </button>

              <button
                type="button"
                class="manage-btn manage-btn--danger"
                data-action="delete"
                data-id="${safeId}"
              >
                Delete
              </button>

            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

// Fetch products from backend
async function fetchProducts() {
  try {
    const response = await fetch(API_BASE);

    if (!response.ok) {
      throw new Error(`Failed to load products (HTTP ${response.status})`);
    }

    const data = await response.json();

    allProducts = normalizeProductsResponse(data);

    applyFilterAndRender();

  } catch (error) {
    console.error("Loading products error:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="manage-empty-cell">
          Could not load products. Make sure the backend server is running.
        </td>
      </tr>
    `;

    showFeedback(error.message, "error");
  }
}

// Search products
function applyFilterAndRender() {
  const term = searchInput.value.trim().toLowerCase();

  const filtered = allProducts.filter((item) => {
    const nameMatch = String(item.name || "")
      .toLowerCase()
      .includes(term);

    const categoryMatch = String(item.category || "")
      .toLowerCase()
      .includes(term);

    return nameMatch || categoryMatch;
  });

  renderProducts(filtered);
}

// Add or update product
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  hideFeedback();

  const payload = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    category: categoryInput.value,
    gender: genderInput.value,
    color: colorInput.value.trim(),
    image: imageInput.value.trim(),
    description: descriptionInput.value.trim(),
  };

  if (
    !payload.name ||
    !Number.isFinite(payload.price) ||
    payload.price < 0 ||
    !payload.category ||
    !payload.gender ||
    !payload.color ||
    !payload.image ||
    !payload.description
  ) {
    showFeedback(
      "Please fill in all required product fields with valid values.",
      "error"
    );
    return;
  }

  const existingId = productIdInput.value.trim();
  const isEditing = Boolean(existingId);

  const endpoint = isEditing
    ? `${API_BASE}/${existingId}`
    : API_BASE;

  const method = isEditing ? "PUT" : "POST";

  try {
    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || data.message || `Request failed (HTTP ${response.status})`);
    }

    resetForm();

    await fetchProducts();

    showFeedback(
      isEditing
        ? "Product updated successfully."
        : "Product added successfully.",
      "success"
    );

  } catch (error) {
    console.error("Saving product error:", error);
    showFeedback(error.message, "error");
  }
});

// Cancel editing
cancelEditBtn.addEventListener("click", () => {
  resetForm();
  hideFeedback();
});

// Search event
searchInput.addEventListener("input", applyFilterAndRender);

// Edit and delete events
tbody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (!id) return;

  // Edit product
  if (action === "edit") {
    const targetProduct = allProducts.find(
      (item) => String(item._id) === String(id)
    );

    if (targetProduct) {
      startEditProduct(targetProduct);
    }

    return;
  }

  // Delete product
  if (action === "delete") {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    hideFeedback();

    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || data.message || `Failed to delete product (HTTP ${response.status})`);
      }

      if (productIdInput.value === id) {
        resetForm();
      }

      await fetchProducts();

      showFeedback("Product deleted successfully.", "success");

    } catch (error) {
      console.error("Deleting product error:", error);
      showFeedback(error.message, "error");
    }
  }
});

// Load products when page opens
fetchProducts();
