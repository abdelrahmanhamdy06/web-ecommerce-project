
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/neferu";

const products = [
  // WOMEN - PANTS
  {
    name: "Women's Ivory Pants",
    gender: "Women",
    category: "Pants",
    color: "Ivory",
    price: 750,
    image: "assets/images/women/women-pants-ivory.jpg",
  },
  {
    name: "Women's Navy Pants",
    gender: "Women",
    category: "Pants",
    color: "Navy",
    price: 750,
    image: "assets/images/women/women-pants-navy.jpg",
  },
  {
    name: "Women's Black Pants",
    gender: "Women",
    category: "Pants",
    color: "Black",
    price: 750,
    image: "assets/images/women/women-pants-black.jpg",
  },
  {
    name: "Women's Grey Pants",
    gender: "Women",
    category: "Pants",
    color: "Grey",
    price: 750,
    image: "assets/images/women/women-pants-grey.jpg",
  },

  // WOMEN - BLAZERS
  {
    name: "Women's Brown Blazer",
    gender: "Women",
    category: "Blazers",
    color: "Brown",
    price: 1250,
    image: "assets/images/women/women-blazer-brown.jpg",
  },
  {
    name: "Women's White Blazer",
    gender: "Women",
    category: "Blazers",
    color: "White",
    price: 1250,
    image: "assets/images/women/women-blazer-white.jpg",
  },
  {
    name: "Women's Black Blazer",
    gender: "Women",
    category: "Blazers",
    color: "Black",
    price: 1250,
    image: "assets/images/women/women-blazer-black.jpg",
  },
  {
    name: "Women's Navy Blazer",
    gender: "Women",
    category: "Blazers",
    color: "Navy",
    price: 1250,
    image: "assets/images/women/women-blazer-navy.jpg",
  },

  // WOMEN - BAGS
  {
    name: "Women's Brown Bag",
    gender: "Women",
    category: "Bags",
    color: "Brown",
    price: 950,
    image: "assets/images/women/women-bag-brown.jpg",
  },
  {
    name: "Women's Black Bag",
    gender: "Women",
    category: "Bags",
    color: "Black",
    price: 950,
    image: "assets/images/women/women-bag-black.jpg",
  },

  // MEN - PANTS
  {
    name: "Men's Black Pants",
    gender: "Men",
    category: "Pants",
    color: "Black",
    price: 850,
    image: "assets/images/men/men-pants-black.jpg",
  },
  {
    name: "Men's Ivory Pants",
    gender: "Men",
    category: "Pants",
    color: "Ivory",
    price: 850,
    image: "assets/images/men/men-pants-ivory.jpg",
  },
  {
    name: "Men's Grey Pants",
    gender: "Men",
    category: "Pants",
    color: "Grey",
    price: 850,
    image: "assets/images/men/men-pants-grey.jpg",
  },
  {
    name: "Men's Brown Pants",
    gender: "Men",
    category: "Pants",
    color: "Brown",
    price: 850,
    image: "assets/images/men/men-pants-brown.jpg",
  },

  // MEN - BLAZERS
  {
    name: "Men's Black Blazer",
    gender: "Men",
    category: "Blazers",
    color: "Black",
    price: 1450,
    image: "assets/images/men/men-blazer-black.jpg",
  },
  {
    name: "Men's Grey Blazer",
    gender: "Men",
    category: "Blazers",
    color: "Grey",
    price: 1450,
    image: "assets/images/men/men-blazer-grey.jpg",
  },
  {
    name: "Men's Brown Blazer",
    gender: "Men",
    category: "Blazers",
    color: "Brown",
    price: 1450,
    image: "assets/images/men/men-blazer-brown.jpg",
  },
  {
    name: "Men's Ivory Blazer",
    gender: "Men",
    category: "Blazers",
    color: "Ivory",
    price: 1450,
    image: "assets/images/men/men-blazer-ivory.jpg",
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    await Product.deleteMany({});
    console.log("Old products removed");

    const insertedProducts = await Product.insertMany(products);

    console.log(`${insertedProducts.length} products inserted successfully`);
  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
}

seedProducts();
