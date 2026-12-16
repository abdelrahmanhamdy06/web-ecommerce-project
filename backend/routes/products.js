
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const VALID_GENDERS = ["Women", "Men"];
const VALID_CATEGORIES = ["Pants", "Blazers", "Bags"];

// Validate MongoDB ObjectId
function isValidId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

// Validate product data
function validateProduct(data) {
  const {
    name,
    price,
    gender,
    category,
    color,
    image,
  } = data;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof color !== "string" ||
    !color.trim() ||
    typeof image !== "string" ||
    !image.trim()
  ) {
    return "Name, color, and image are required.";
  }

  if (
    price === undefined ||
    price === null ||
    price === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    return "Price must be a valid non-negative number.";
  }

  if (!VALID_GENDERS.includes(gender)) {
    return "Gender must be Women or Men.";
  }

  if (!VALID_CATEGORIES.includes(category)) {
    return "Category must be Pants, Blazers, or Bags.";
  }

  return null;
}

// GET /api/products - Get all products (supports ?category=, ?gender=, ?color=)
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.gender) filter.gender = req.query.gender;
    if (req.query.color) filter.color = req.query.color;

    const products = await Product.find(filter).sort({ _id: 1 });
    res.json(products);
  } catch (err) {
    console.error("Error loading products:", err);
    res.status(500).json({ error: "Could not load products." });
  }
});

// GET /api/products/:id - Get one product
router.get("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json(product);
  } catch (err) {
    console.error("Error loading product:", err);
    res.status(500).json({ error: "Could not load product." });
  }
});

// POST /api/products - Add new product
router.post("/", async (req, res) => {
  try {
    const validationError = validateProduct(req.body);

    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const newProduct = await Product.create({
      name: req.body.name.trim(),
      price: Number(req.body.price),
      gender: req.body.gender,
      category: req.body.category,
      color: req.body.color.trim(),
      image: req.body.image.trim(),
      description: String(req.body.description || "").trim(),
    });

    res.status(201).json({
      message: "Product added successfully.",
      product: newProduct,
    });
  } catch (err) {
    console.error("Error adding product:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }

    res.status(500).json({ error: "Could not add product." });
  }
});

// PUT /api/products/:id - Update product
router.put("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const validationError = validateProduct(req.body);

    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name.trim(),
        price: Number(req.body.price),
        gender: req.body.gender,
        category: req.body.category,
        color: req.body.color.trim(),
        image: req.body.image.trim(),
        description: String(req.body.description || "").trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedProduct) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json({
      message: "Product updated successfully.",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("Error updating product:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }

    res.status(500).json({ error: "Could not update product." });
  }
});

// DELETE /api/products/:id - Delete product
router.delete("/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json({
      message: "Product deleted successfully.",
      product: deletedProduct,
    });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ error: "Could not delete product." });
  }
});

module.exports = router;
