// =========================================
// auth.js - Login / Register, session, Navbar login state (Member 6)
//
// Loaded on EVERY page. On pages without the auth form it only renders
// the Navbar login state, so the Navbar behaves the same everywhere.
//
// localStorage keys:
//   "neferu-users"   -> array of accounts { name, email, salt, passwordHash, createdAt }
//   "neferu-session" -> the signed-in user { name, email, startedAt }
// =========================================

(function () {
  "use strict";

  const USERS_KEY = "neferu-users";
  const SESSION_KEY = "neferu-session";

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const SYMBOL_PATTERN = /[^A-Za-z0-9]/;

  const PASSWORD_RULES = [
    { label: "at least 8 characters", test: (p) => p.length >= 8 },
    { label: "an uppercase letter", test: (p) => /[A-Z]/.test(p) },
    { label: "a lowercase letter", test: (p) => /[a-z]/.test(p) },
    { label: "a number", test: (p) => /[0-9]/.test(p) },
  ];

  const STRENGTH_LABELS = { weak: "Weak", fair: "Fair", good: "Good", strong: "Strong" };

  const HASH_UNAVAILABLE =
    "Secure password storage is unavailable here. Open the site from http://localhost or https://.";

  let currentMode = "login";

  // ========== Storage ==========

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getUsers() {
    const users = readJSON(USERS_KEY, []);
    return Array.isArray(users) ? users : [];
  }

  function getSession() {
    const session = readJSON(SESSION_KEY, null);
    return session && session.email ? session : null;
  }

  function startSession(user) {
    writeJSON(SESSION_KEY, {
      name: user.name,
      email: user.email,
      startedAt: new Date().toISOString(),
    });
  }

  function endSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ========== Crypto helpers ==========

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function randomSalt() {
    return toHex(crypto.getRandomValues(new Uint8Array(16)));
  }

  // Salted SHA-256. Passwords are never stored as plain text.
  async function hashPassword(salt, password) {
    const data = new TextEncoder().encode(salt + password);
    return toHex(await crypto.subtle.digest("SHA-256", data));
  }

  function canHash() {
    return Boolean(window.crypto && window.crypto.subtle);
  }

  // ========== Small helpers ==========

  function normalizeEmail(value) {
    return value.trim().toLowerCase();
  }

  function isAuthPage() {
    return Boolean(document.getElementById("loginForm"));
  }

  // Links must work from both the root (index.html) and from pages/
  function authPageHref() {
    return /\/pages\//.test(window.location.pathname) ? "auth.html" : "pages/auth.html";
  }

  // Styles for the navbar login pieces. global.css does not have them yet,
  // and this keeps them working on every page without editing global.css.
  function injectNavStyles() {
    if (document.getElementById("auth-nav-styles")) return;

    const style = document.createElement("style");
    style.id = "auth-nav-styles";
    style.textContent = `
      #authNavLink { display: flex; align-items: center; }
      .auth-nav-user {
        max-width: 160px;
        margin-right: 10px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 6px 12px;
        border: 1px solid currentColor;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 600;
      }
      .auth-nav-logout {
        padding: 6px 14px;
        border: 0;
        border-radius: 6px;
        background-color: var(--accent-color, #ffa600);
        color: #1d1d1d;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      }
      .auth-nav-logout:hover { opacity: 0.9; }
      @media (max-width: 768px) {
        .auth-nav-user { max-width: 96px; font-size: 13px; padding: 5px 8px; margin-right: 6px; }
        .auth-nav-logout { padding: 5px 10px; font-size: 13px; }
      }
    `;
    document.head.appendChild(style);
  }

  // ========== Navbar login state (every page) ==========

  // Some Phase 1 pages still have <a id="authNavLink">. Swap it for a container
  // so the navbar can hold a Login link, or a name and a Logout button.
  function getNavSlot() {
    const slot = document.getElementById("authNavLink");
    if (!slot || slot.tagName !== "A") return slot;

    const container = document.createElement("div");
    container.id = "authNavLink";
    slot.replaceWith(container);
    return container;
  }

  function renderNavAuth() {
    const slot = getNavSlot();
    if (!slot) return;

    const session = getSession();
    slot.textContent = "";

    if (session) {
      const user = document.createElement("span");
      user.className = "auth-nav-user";
      user.textContent = session.name || session.email;
      user.title = session.email;

      const logout = document.createElement("button");
      logout.type = "button";
      logout.className = "auth-nav-logout";
      logout.dataset.logout = "";
      logout.textContent = "Logout";

      slot.append(user, logout);
    } else {
      const login = document.createElement("a");
      login.className = "nav-auth-link";
      login.href = authPageHref();
      login.textContent = "Login";
      slot.appendChild(login);
    }
  }

  function refreshAuthUI() {
    renderNavAuth();
    if (isAuthPage()) refreshAuthPage();
  }

  // ========== Form helpers ==========

  // Each input has a matching error paragraph: <input id="x"> -> <p id="xError">
  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(inputId + "Error");

    if (errorEl) errorEl.textContent = message;
    if (input) {
      input.classList.toggle("auth-input-invalid", Boolean(message));
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function setFormError(form, message) {
    const el = form.querySelector(".auth-form-error");
    if (el) el.textContent = message;
  }

  function clearForm(form) {
    form.querySelectorAll(".auth-error").forEach((el) => (el.textContent = ""));
    form.querySelectorAll(".auth-input-invalid").forEach((el) => {
      el.classList.remove("auth-input-invalid");
      el.removeAttribute("aria-invalid");
    });
    setFormError(form, "");
  }

  function setBusy(button, busy) {
    if (!button) return;
    if (!button.dataset.label) button.dataset.label = button.textContent;
    button.disabled = busy;
    button.textContent = busy ? "Please wait..." : button.dataset.label;
  }

  function togglePassword(button) {
    const input = document.getElementById(button.dataset.target);
    if (!input) return;

    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    button.textContent = showing ? "Show" : "Hide";
    button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    button.setAttribute("aria-pressed", String(!showing));
  }

  // ========== Validation ==========

  function emailError(email) {
    if (!email) return "Please enter your email address.";
    if (!EMAIL_PATTERN.test(email)) return "Please enter a valid email, like name@example.com.";
    return "";
  }

  function passwordError(password) {
    if (!password) return "Please create a password.";
    const missing = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.label);
    return missing.length ? "Password needs " + missing.join(", ") + "." : "";
  }

  function confirmError(password, confirm) {
    if (!confirm) return "Please confirm your password.";
    return confirm === password ? "" : "Passwords do not match.";
  }

  // 0 to 5: one point per rule, plus one for a symbol
  function getPasswordScore(password) {
    if (!password) return 0;
    const rulesMet = PASSWORD_RULES.filter((rule) => rule.test(password)).length;
    return rulesMet + (SYMBOL_PATTERN.test(password) ? 1 : 0);
  }

  function updateStrength() {
    const password = document.getElementById("registerPassword").value;
    const score = getPasswordScore(password);

    let level = "";
    if (password) {
      if (score <= 2) level = "weak";
      else if (score === 3) level = "fair";
      else if (score === 4) level = "good";
      else level = "strong";
    }

    document.getElementById("registerStrength").dataset.level = level;
    document.getElementById("registerStrengthFill").style.width = (score / 5) * 100 + "%";
    document.getElementById("registerStrengthLabel").textContent = STRENGTH_LABELS[level] || "";
  }

  function checkPasswordMatch() {
    const confirm = document.getElementById("registerConfirm").value;
    if (!confirm) return;

    const password = document.getElementById("registerPassword").value;
    setFieldError("registerConfirm", confirmError(password, confirm));
  }

  // ========== Auth page: Login / Register modes ==========

  function setMode(mode) {
    currentMode = mode;
    const isLogin = mode === "login";

    document.getElementById("loginForm").hidden = !isLogin;
    document.getElementById("registerForm").hidden = isLogin;

    document.querySelectorAll(".auth-tab").forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    document.getElementById("authTitle").textContent = isLogin ? "Welcome back" : "Create your account";
    document.getElementById("authSubtitle").textContent = isLogin
      ? "Sign in to continue shopping with Neferu."
      : "Join Neferu in a few seconds.";

    // Old messages should not follow the user to the other form
    clearForm(document.getElementById("loginForm"));
    clearForm(document.getElementById("registerForm"));
  }

  function refreshAuthPage() {
    const session = getSession();
    document.getElementById("authForms").hidden = Boolean(session);
    document.getElementById("authSession").hidden = !session;
    // The signed-in view shows a list of orders, so it needs more room than the forms
    document.querySelector(".auth-card").classList.toggle("is-wide", Boolean(session));

    if (!session) {
      document.getElementById("authOrders").hidden = true;
      setMode(currentMode);
      return;
    }

    document.getElementById("authTitle").textContent = "Your account";
    document.getElementById("authSubtitle").textContent = "You are signed in.";
    document.getElementById("authSessionName").textContent = session.name || "";
    document.getElementById("authSessionEmail").textContent = session.email;

    loadRecentOrders(session);
  }

  // ========== Auth page: Recent Orders (signed-in view) ==========

  const ORDERS_API = "/api/orders";
  const RECENT_ORDERS_LIMIT = 5;
  const PAYMENT_LABELS = { cod: "Cash on delivery", card: "Card payment" };
  let ordersRequestId = 0;

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Names match loosely: extra spaces or letter case do not matter
  function normalizeName(name) {
    return String(name || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function formatPrice(amount) {
    return Number(amount || 0).toLocaleString("en-US") + " EGP";
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function setOrdersStatus(message) {
    const status = document.getElementById("authOrdersStatus");
    status.textContent = message;
    status.hidden = !message;
  }

  function buildOrderCard(order) {
    const card = createEl("li", "auth-order");

    const head = createEl("div", "auth-order-head");
    head.append(
      createEl("span", "auth-order-number", order.orderNumber),
      createEl("span", "auth-order-date", formatDate(order.createdAt))
    );

    const items = createEl("ul", "auth-order-items");
    (order.items || []).forEach((item) => {
      const line = createEl("li");
      line.append(
        createEl("span", "", item.name + " × " + item.quantity),
        createEl("span", "auth-order-item-price", formatPrice(item.price * item.quantity))
      );
      items.appendChild(line);
    });

    const foot = createEl("div", "auth-order-foot");
    foot.append(
      createEl("span", "", PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod),
      createEl("strong", "", "Total " + formatPrice(order.total))
    );

    card.append(head, items, createEl("p", "auth-order-address", order.address), foot);
    return card;
  }

  // Orders that carry customerEmail (once the backend saves it) match by email, which is exact.
  // Older orders have only customerName, so they fall back to the name.
  function belongsToAccount(order, session) {
    if (order.customerEmail) {
      return normalizeEmail(order.customerEmail) === normalizeEmail(session.email);
    }
    return normalizeName(order.customerName) === normalizeName(session.name);
  }

  // Loads every order from the API, then keeps the ones that belong to this account
  async function loadRecentOrders(session) {
    const requestId = ++ordersRequestId;
    const section = document.getElementById("authOrders");
    const list = document.getElementById("authOrdersList");

    section.hidden = false;
    list.hidden = true;
    list.textContent = "";
    setOrdersStatus("Loading your orders...");

    try {
      // "no-store" makes sure we read the server's data, not a cached copy
      const res = await fetch(ORDERS_API, { cache: "no-store" });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      if (requestId !== ordersRequestId) return; // a newer request has started

      const orders = Array.isArray(data) ? data : data.orders || [];
      const mine = orders
        .filter((order) => belongsToAccount(order, session))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      if (mine.length === 0) {
        setOrdersStatus("No orders yet. Orders placed under your account name at checkout will appear here.");
        return;
      }

      const recent = mine.slice(0, RECENT_ORDERS_LIMIT);
      setOrdersStatus(
        mine.length > recent.length ? `Showing your latest ${recent.length} of ${mine.length} orders.` : ""
      );
      recent.forEach((order) => list.appendChild(buildOrderCard(order)));
      list.hidden = false;
    } catch (err) {
      if (requestId !== ordersRequestId) return;
      setOrdersStatus("Could not load your orders. Make sure the server is running.");
    }
  }

  // ========== Auth page: Login ==========

  async function handleLogin(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearForm(form);

    const email = normalizeEmail(document.getElementById("loginEmail").value);
    const password = document.getElementById("loginPassword").value;

    setFieldError("loginEmail", emailError(email));
    setFieldError("loginPassword", password ? "" : "Please enter your password.");

    const firstInvalid = form.querySelector(".auth-input-invalid");
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    if (!canHash()) {
      setFormError(form, HASH_UNAVAILABLE);
      return;
    }

    const button = form.querySelector(".auth-submit");
    setBusy(button, true);

    try {
      const user = getUsers().find((u) => u.email === email);
      const matches = user && (await hashPassword(user.salt, password)) === user.passwordHash;

      // Same message for "no such email" and "wrong password" on purpose
      if (!matches) {
        setFormError(form, "Incorrect email or password.");
        return;
      }

      startSession(user);
      window.location.href = "../index.html";
    } catch (err) {
      setFormError(form, "Something went wrong. Please try again.");
    } finally {
      setBusy(button, false);
    }
  }

  // ========== Auth page: Register ==========

  async function handleRegister(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearForm(form);

    const name = document.getElementById("registerName").value.trim().replace(/\s+/g, " ");
    const email = normalizeEmail(document.getElementById("registerEmail").value);
    const password = document.getElementById("registerPassword").value;
    const confirm = document.getElementById("registerConfirm").value;

    setFieldError(
      "registerName",
      name.length >= 3 ? "" : "Please enter your full name (at least 3 characters)."
    );
    setFieldError("registerEmail", emailError(email));
    setFieldError("registerPassword", passwordError(password));
    setFieldError("registerConfirm", confirmError(password, confirm));

    const firstInvalid = form.querySelector(".auth-input-invalid");
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    if (!canHash()) {
      setFormError(form, HASH_UNAVAILABLE);
      return;
    }

    const button = form.querySelector(".auth-submit");
    setBusy(button, true);

    try {
      const users = getUsers();

      if (users.some((u) => u.email === email)) {
        setFieldError("registerEmail", "An account with this email already exists. Try logging in.");
        document.getElementById("registerEmail").focus();
        return;
      }

      const salt = randomSalt();
      const user = {
        name,
        email,
        salt,
        passwordHash: await hashPassword(salt, password),
        createdAt: new Date().toISOString(),
      };

      writeJSON(USERS_KEY, [...users, user]);
      startSession(user);
      window.location.href = "../index.html";
    } catch (err) {
      setFormError(form, "Something went wrong. Please try again.");
    } finally {
      setBusy(button, false);
    }
  }

  // ========== Auth page: wiring ==========

  function initAuthPage() {
    currentMode = window.location.hash === "#register" ? "register" : "login";

    // Tabs and "switch form" links
    document.querySelectorAll("[data-mode]").forEach((el) => {
      el.addEventListener("click", () => setMode(el.dataset.mode));
    });

    document.querySelectorAll(".auth-toggle-pass").forEach((btn) => {
      btn.addEventListener("click", () => togglePassword(btn));
    });

    // Typing in a field clears its error (and the form-level error)
    document.querySelectorAll(".auth-form input").forEach((input) => {
      input.addEventListener("input", () => {
        setFieldError(input.id, "");
        setFormError(input.form, "");
      });
    });

    const registerPassword = document.getElementById("registerPassword");
    registerPassword.addEventListener("input", () => {
      updateStrength();
      checkPasswordMatch();
    });
    document.getElementById("registerConfirm").addEventListener("blur", checkPasswordMatch);

    document.getElementById("loginForm").addEventListener("submit", handleLogin);
    document.getElementById("registerForm").addEventListener("submit", handleRegister);

    document.getElementById("authOrdersRefresh").addEventListener("click", () => {
      const session = getSession();
      if (session) loadRecentOrders(session);
    });

    refreshAuthPage();
  }

  // ========== Global: logout buttons (navbar and session panel) ==========

  function handleGlobalClick(event) {
    const logoutBtn = event.target.closest("[data-logout]");
    if (!logoutBtn) return;

    endSession();
    refreshAuthUI();
  }

  // ========== Init ==========

  function init() {
    injectNavStyles();
    renderNavAuth();

    if (isAuthPage()) initAuthPage();

    document.addEventListener("click", handleGlobalClick);

    // Keeps other open tabs in sync when someone logs in or out
    window.addEventListener("storage", (event) => {
      if (event.key === SESSION_KEY) refreshAuthUI();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();