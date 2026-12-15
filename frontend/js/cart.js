// =========================================
// cart.js - Cart logic, cart page rendering, Navbar badge
// =========================================

const CART_KEY = "cart";
const CART_SHIPPING_FEE = 60;

// ========== Data helpers ==========

function findProduct(id) {
  if (typeof products === "undefined") return null; 
  return products.find((p) => String(p.id) === String(id)) || null;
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
  document.getElementById("cart-empty").hidden = !isEmpty;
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
        <button type="button" class="cart-qty-btn" data-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">-</button>
        <span class="cart-qty-value">${qty}</span>
        <button type="button" class="cart-qty-btn" data-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
      </div>
      <p class="cart-item-subtotal">${formatPrice(product.price * qty)}</p>
      <button type="button" class="cart-remove-btn" data-action="remove" data-id="${product.id}" aria-label="Remove ${product.name}">Remove</button>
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

document.addEventListener("DOMContentLoaded", () => {
  const itemsBox = document.getElementById("cart-items");
  if (!itemsBox) return;
  itemsBox.addEventListener("click", handleCartClick);
  renderCart();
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

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (getCart().length === 0) return;
  if (!validateCheckoutForm()) return;

  const orderNumber = "ORD-" + Date.now().toString().slice(-6);
  clearCart();
  event.target.reset();
  renderCart();

  document.getElementById("cart-checkout").hidden = true;
  document.getElementById("cart-empty").hidden = true;
  document.getElementById("cart-order-number").textContent = orderNumber;
  document.getElementById("cart-success").hidden = false;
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