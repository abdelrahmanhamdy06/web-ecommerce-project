const CART_KEY = "cart";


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

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = getCartCount();
}

document.addEventListener("DOMContentLoaded", updateCartBadge);