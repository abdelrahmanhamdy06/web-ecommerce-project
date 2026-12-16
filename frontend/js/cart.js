// =========================================
// cart.js - Cart logic, cart page rendering, Navbar badge
// Phase 2: products come from the API and orders are saved through the API
// =========================================

const CART_KEY = "cart";
const CART_SHIPPING_FEE = 60; // must match SHIPPING_FEE in backend/routes/orders.js
const CART_API_BASE = "/api";

// Products loaded from GET /api/products (used on the cart page only)
let cartProducts = [];

// ========== Data helpers ==========

// Products are identified by their MongoDB _id
function findProduct(id) {
  return cartProducts.find((p) => String(p._id) === String(id)) || null;
}

async function loadCartProducts() {
  const res = await fetch(CART_API_BASE + "/products");
  if (!res.ok) throw new Error("Failed to load products");
  const data = await res.json();
  cartProducts = Array.isArray(data) ? data : data.products || [];
}

// Remove cart items whose product no longer exists (e.g. old numeric ids from Phase 1)
function removeUnknownItems() {
  const cart = getCart();
  const valid = cart.filter((i) => findProduct(i.id));
  if (valid.length !== cart.length) saveCart(valid);
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

// ========== Public cart functions (used by other pages) ==========

function addToCart(id, qty = 1) {
  qty = Math.max(1, parseInt(qty, 10) || 1);
  const cart = getCart();
  const item = cart.find((i) => String(i.id) === String(id));
  if (item) item.qty += qty;
  else cart.push({ id, qty });
  saveCart(cart);
}

function removeFromCart(id) {
  saveCart(getCart().filter((i) => String(i.id) !== String(id)));
}

function updateQuantity(id, qty) {
  if (qty < 1) return removeFromCart(id);
  const cart = getCart();
  const item = cart.find((i) => String(i.id) === String(id));
  if (item) {
    item.qty = qty;
    saveCart(cart);
  }
}

function clearCart() {
  saveCart([]);
}

function getCartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

function getCartTotal() {
  return getCart().reduce((sum, i) => {
    const product = findProduct(i.id);
    return product ? sum + product.price * i.qty : sum;
  }, 0);
}

// ========== Navbar badge ==========

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = getCartCount();
}

document.addEventListener("DOMContentLoaded", updateCartBadge);

// ========== Cart page: rendering ==========

function formatPrice(amount) {
  return Number(amount || 0).toLocaleString("en-US") + " EGP";
}

function getImageSrc(product) {
  if (!product || !product.image) return "";
  if (/^(https?:|data:|\/|\.\.\/)/i.test(product.image)) return product.image;
  return "../" + product.image.replace(/^\.\//, "");
}

function renderCart() {
  const itemsBox = document.getElementById("cart-items");
  if (!itemsBox) return; 

  const lines = getCart()
    .map((i) => ({ product: findProduct(i.id), qty: i.qty }))
    .filter((line) => line.product);

  const isEmpty = lines.length === 0;
  const emptyMsg = document.getElementById("cart-empty");
  emptyMsg.textContent = "Your cart is empty.";
  emptyMsg.hidden = !isEmpty;
  document.getElementById("cart-layout").hidden = isEmpty;
  if (isEmpty) document.getElementById("cart-checkout").hidden = true;

  itemsBox.innerHTML = lines
    .map(
      ({ product, qty }) => `
    <article class="cart-item">
      <img class="cart-item-img" src="${getImageSrc(product)}" alt="${product.name}" />
      <div class="cart-item-info">
        <h3 class="cart-item-name">${product.name}</h3>
        <p class="cart-item-price">${formatPrice(product.price)}</p>
      </div>
      <div class="cart-item-qty">
        <button type="button" class="cart-qty-btn" data-action="decrease" data-id="${product._id}" aria-label="Decrease quantity">-</button>
        <span class="cart-qty-value">${qty}</span>
        <button type="button" class="cart-qty-btn" data-action="increase" data-id="${product._id}" aria-label="Increase quantity">+</button>
      </div>
      <p class="cart-item-subtotal">${formatPrice(product.price * qty)}</p>
      <button type="button" class="cart-remove-btn" data-action="remove" data-id="${product._id}" aria-label="Remove ${product.name}">Remove</button>
    </article>`
    )
    .join("");

  const subtotal = getCartTotal();
  const shipping = isEmpty ? 0 : CART_SHIPPING_FEE;
  document.getElementById("cart-subtotal").textContent = formatPrice(subtotal);
  document.getElementById("cart-shipping").textContent = formatPrice(shipping);
  document.getElementById("cart-total").textContent = formatPrice(subtotal + shipping);
}

// ========== Cart page: buttons ==========

function handleCartClick(event) {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;

  const id = btn.dataset.id;
  const item = getCart().find((i) => String(i.id) === String(id));
  if (!item) return;

  if (btn.dataset.action === "increase") updateQuantity(id, item.qty + 1);
  if (btn.dataset.action === "decrease") updateQuantity(id, item.qty - 1);
  if (btn.dataset.action === "remove") removeFromCart(id);

  renderCart();
}

function showCartMessage(text) {
  const msg = document.getElementById("cart-empty");
  msg.textContent = text;
  msg.hidden = false;
  document.getElementById("cart-layout").hidden = true;
  document.getElementById("cart-checkout").hidden = true;
}

document.addEventListener("DOMContentLoaded", async () => {
  const itemsBox = document.getElementById("cart-items");
  if (!itemsBox) return;
  itemsBox.addEventListener("click", handleCartClick);

  document.getElementById("cart-layout").hidden = true; 
  try {
    await loadCartProducts();
    if (cartProducts.length > 0) removeUnknownItems();
    renderCart();
  } catch (err) {
    showCartMessage("Could not load your cart. Please make sure the server is running and try again.");
  }
});

// ========== Checkout ==========

const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;

function setFieldError(fieldId, message) {
  document.getElementById(fieldId + "-error").textContent = message;
  document.getElementById(fieldId).classList.toggle("cart-input-invalid", Boolean(message));
}

function validateCheckoutForm() {
  const name = document.getElementById("cart-name").value.trim();
  const phone = document.getElementById("cart-phone").value.replace(/[\s-]/g, "");
  const address = document.getElementById("cart-address").value.trim();
  let isValid = true;

  if (name.length < 3) {
    setFieldError("cart-name", "Please enter your full name (at least 3 characters).");
    isValid = false;
  }
  if (!PHONE_PATTERN.test(phone)) {
    setFieldError("cart-phone", "Please enter a valid phone number (10-15 digits).");
    isValid = false;
  }
  if (address.length < 10) {
    setFieldError("cart-address", "Please enter your full address (at least 10 characters).");
    isValid = false;
  }
  return isValid;
}

function showCheckoutForm() {
  const section = document.getElementById("cart-checkout");
  section.hidden = false;
  section.scrollIntoView({ behavior: "smooth" });
  document.getElementById("cart-name").focus({ preventScroll: true });
}

function showCheckoutError(message) {
  document.getElementById("cart-form-error").textContent = message;
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const cart = getCart();
  showCheckoutError("");
  if (cart.length === 0) return;
  if (!validateCheckoutForm()) return;

  const order = {
    customerName: document.getElementById("cart-name").value.trim(),
    phone: document.getElementById("cart-phone").value.replace(/[\s-]/g, ""),
    address: document.getElementById("cart-address").value.trim(),
    paymentMethod: document.getElementById("cart-payment").value,
    items: cart.map((i) => ({ product: i.id, quantity: i.qty })),
  };

  const submitBtn = form.querySelector(".cart-place-order-btn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Placing order...";

  try {
    const res = await fetch(CART_API_BASE + "/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not place your order.");

    clearCart();
    form.reset();
    renderCart();

    document.getElementById("cart-checkout").hidden = true;
    document.getElementById("cart-empty").hidden = true;
    document.getElementById("cart-order-number").textContent = data.orderNumber;
    document.getElementById("cart-success").hidden = false;
  } catch (err) {
    showCheckoutError(
      err.name === "TypeError" ? "Could not reach the server. Please try again." : err.message
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Place Order";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("cart-checkout-form");
  if (!form) return;

  document.getElementById("cart-checkout-btn").addEventListener("click", showCheckoutForm);
  form.addEventListener("submit", handleCheckoutSubmit);

  form.querySelectorAll("input, textarea").forEach((field) => {
    field.addEventListener("input", () => setFieldError(field.id, ""));
  });
});