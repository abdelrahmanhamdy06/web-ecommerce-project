const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const Order = require("../models/Order");

const router = express.Router();

const SHIPPING_FEE = 60; // keep equal to CART_SHIPPING_FEE in frontend/js/cart.js
const MAX_QUANTITY_PER_ITEM = 20;

function isValidId(id) {
  // isValid alone accepts any 12-character string, so we also check for 24 hex characters
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id) && /^[0-9a-f]{24}$/i.test(id);
}

function generateOrderNumber() {
  const time = Date.now().toString().slice(-6);
  const random = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ORD-${time}-${random}`;
}

// GET /api/orders -> all orders, newest first
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Could not load orders." });
  }
});

// POST /api/orders -> create an order
// Body: { customerName, phone, address, paymentMethod, items: [{ product: "<product _id>", quantity }] }
// Prices and the total are NOT taken from the client: the server reads prices from the products collection.
router.post("/", async (req, res) => {
  try {
    const { customerName, phone, address, paymentMethod, items } = req.body || {};

    // 400: missing or wrong-type data
    const textFields = [customerName, phone, address];
    if (textFields.some((value) => typeof value !== "string" || !value.trim())) {
      return res.status(400).json({ error: "customerName, phone and address are required." });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item." });
    }

    // Validate every item and merge duplicates of the same product
    const quantities = new Map();
    for (const item of items) {
      if (!item || !isValidId(item.product)) {
        return res.status(400).json({ error: "Invalid product id in items." });
      }
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
        return res
          .status(400)
          .json({ error: `Quantity must be a whole number between 1 and ${MAX_QUANTITY_PER_ITEM}.` });
      }
      quantities.set(item.product, (quantities.get(item.product) || 0) + quantity);
    }

    // Read the real name and price of each product from the database.
    // The Product model is registered by the products routes (Member 2), so the server
    // can start even before that file is merged.
    const Product = mongoose.models.Product;
    if (!Product) {
      return res.status(500).json({ error: "Products are not available on the server yet." });
    }
    const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
    if (products.length !== quantities.size) {
      return res.status(400).json({ error: "One or more products do not exist." });
    }

    const orderItems = products.map((product) => ({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: quantities.get(String(product._id)),
    }));
    const subtotal = orderItems.reduce((sum, line) => sum + line.price * line.quantity, 0);

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customerName,
      phone: phone.replace(/[\s-]/g, ""),
      address,
      paymentMethod,
      items: orderItems,
      shipping: SHIPPING_FEE,
      total: subtotal + SHIPPING_FEE,
    });

    res.status(201).json(order);
  } catch (err) {
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors)[0].message;
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: "Could not create the order." });
  }
});

module.exports = router;