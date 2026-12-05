
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  // =========================
  // WINTER COLLECTION
  // =========================
  {
    name: "Women's Beige Wool Sweater",
    brand: "H&M",
    category: "Women",
    description: "A warm and stylish knitted sweater for winter.",
    price: 999, oldPrice: 1499, rating: 4.8,
    badge: "WINTER PICK",
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80",
    stock: 18
  },
  {
    name: "Women's Puffer Jacket",
    brand: "Zara",
    category: "Women",
    description: "A cosy padded jacket for chilly days.",
    price: 1799, oldPrice: 2499, rating: 4.7,
    badge: "TRENDING",
    image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=600&q=80",
    stock: 12
  },
  {
    name: "Men's Winter Hoodie",
    brand: "Nike",
    category: "Men",
    description: "A comfortable everyday hoodie with a modern fit.",
    price: 1199, oldPrice: 1699, rating: 4.8,
    badge: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80",
    stock: 20
  },
  {
    name: "Men's Classic Winter Coat",
    brand: "H&M",
    category: "Men",
    description: "A smart winter coat for casual and formal outings.",
    price: 2299, oldPrice: 2999, rating: 4.7,
    badge: "WINTER PICK",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
    stock: 10
  },
  {
    name: "Unisex Knit Wool Scarf",
    brand: "Zara",
    category: "Accessories",
    description: "A soft knitted scarf for extra warmth.",
    price: 399, oldPrice: 599, rating: 4.5,
    badge: "WINTER ESSENTIAL",
    image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=600&q=80",
    stock: 25
  },
  {
    name: "Women's Winter Sweatshirt",
    brand: "Puma",
    category: "Women",
    description: "A relaxed-fit sweatshirt for everyday winter wear.",
    price: 899, oldPrice: 1299, rating: 4.6,
    badge: "POPULAR",
    image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=600&q=80",
    stock: 15
  },
  {
    name: "Men's Thermal Innerwear Set",
    brand: "Jockey",
    category: "Men",
    description: "A comfortable thermal set for cold weather.",
    price: 699, oldPrice: 999, rating: 4.5,
    badge: "WINTER ESSENTIAL",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80",
    stock: 22
  },
  {
    name: "Kids' Hooded Winter Jacket",
    brand: "H&M",
    category: "Kids",
    description: "A warm hooded jacket for little winter explorers.",
    price: 899, oldPrice: 1299, rating: 4.7,
    badge: "KIDS SPECIAL",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80",
    stock: 14
  },

  // =========================
  // FASHION & ACCESSORIES
  // =========================
  {
    name: "Nike Running Sneakers",
    brand: "Nike",
    category: "Men",
    description: "Lightweight sneakers for running and everyday use.",
    price: 2499, oldPrice: 3299, rating: 4.9,
    badge: "TOP RATED",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
    stock: 12
  },
  {
    name: "Adidas Sports Shoes",
    brand: "Adidas",
    category: "Men",
    description: "Comfortable sports shoes with a modern design.",
    price: 2199, oldPrice: 2899, rating: 4.8,
    badge: "POPULAR",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=600&q=80",
    stock: 16
  },
  {
    name: "Puma Women's Training Shoes",
    brand: "Puma",
    category: "Women",
    description: "Stylish training shoes for active days.",
    price: 1899, oldPrice: 2499, rating: 4.6,
    badge: "SPORTS DEAL",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80",
    stock: 13
  },
  {
    name: "Women's Everyday Backpack",
    brand: "Puma",
    category: "Accessories",
    description: "A practical backpack for college and travel.",
    price: 799, oldPrice: 1099, rating: 4.6,
    badge: "NEW",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
    stock: 18
  },

  // =========================
  // ELECTRONICS
  // =========================
  {
    name: "Samsung Galaxy Smartwatch",
    brand: "Samsung",
    category: "Electronics",
    description: "A modern smartwatch for everyday convenience.",
    price: 4999, oldPrice: 5999, rating: 4.8,
    badge: "TOP RATED",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
    stock: 9
  },
  {
    name: "Apple Wireless Earbuds",
    brand: "Apple",
    category: "Electronics",
    description: "Compact wireless earbuds for music and calls.",
    price: 8999, oldPrice: 9999, rating: 4.9,
    badge: "FEATURED",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80",
    stock: 8
  },
  {
    name: "Portable Bluetooth Speaker",
    brand: "JBL",
    category: "Electronics",
    description: "A portable speaker with rich everyday sound.",
    price: 1999, oldPrice: 2599, rating: 4.7,
    badge: "HOT DEAL",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80",
    stock: 14
  },
  {
    name: "Wireless Gaming Mouse",
    brand: "Logitech",
    category: "Electronics",
    description: "A responsive wireless mouse for work and gaming.",
    price: 1199, oldPrice: 1599, rating: 4.6,
    badge: "POPULAR",
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=600&q=80",
    stock: 17
  },
  {
    name: "Mechanical Gaming Keyboard",
    brand: "Logitech",
    category: "Electronics",
    description: "A mechanical keyboard for a better typing experience.",
    price: 2499, oldPrice: 3199, rating: 4.8,
    badge: "GAMING PICK",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80",
    stock: 10
  },

  // =========================
  // HOME & FURNITURE
  // =========================
  {
    name: "IKEA Modern Table Lamp",
    brand: "IKEA",
    category: "Furniture",
    description: "A minimal table lamp for a cosy home.",
    price: 1299, oldPrice: 1699, rating: 4.7,
    badge: "HOME PICK",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
    stock: 11
  },
  {
    name: "IKEA Modern Office Chair",
    brand: "IKEA",
    category: "Furniture",
    description: "A comfortable chair for your home workspace.",
    price: 4999, oldPrice: 5999, rating: 4.8,
    badge: "FEATURED",
    image: "https://images.unsplash.com/photo-1505843490701-5be5d0b5d4c9?auto=format&fit=crop&w=600&q=80",
    stock: 6
  },
  {
    name: "Decorative Cushion Set",
    brand: "IKEA",
    category: "Home & Living",
    description: "Soft decorative cushions for your living room.",
    price: 699, oldPrice: 999, rating: 4.5,
    badge: "HOME DEAL",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=600&q=80",
    stock: 20
  },
  {
    name: "Modern Ceramic Dinner Set",
    brand: "Home Centre",
    category: "Home & Living",
    description: "A stylish dinner set for everyday dining.",
    price: 1499, oldPrice: 1999, rating: 4.6,
    badge: "POPULAR",
    image: "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=600&q=80",
    stock: 9
  },

  // =========================
  // GROCERIES & DAILY NEEDS
  // =========================
  {
    name: "Premium Almonds Pack",
    brand: "Evergreen",
    category: "Groceries",
    description: "Crunchy almonds for your daily snack routine.",
    price: 349, oldPrice: 449, rating: 4.8,
    badge: "FRESH DEAL",
    image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80",
    stock: 30
  },
  {
    name: "Organic Coffee Beans",
    brand: "Evergreen",
    category: "Groceries",
    description: "Aromatic coffee beans for your morning cup.",
    price: 499, oldPrice: 599, rating: 4.7,
    badge: "POPULAR",
    image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80",
    stock: 25
  },
  {
    name: "Premium Breakfast Cereal",
    brand: "Evergreen",
    category: "Groceries",
    description: "A convenient breakfast option for busy mornings.",
    price: 249, oldPrice: 299, rating: 4.5,
    badge: "DAILY DEAL",
    image: "https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?auto=format&fit=crop&w=600&q=80",
    stock: 28
  }
];

async function seedDatabase() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from your .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    let added = 0;
    let skipped = 0;

    for (const product of products) {
      const exists = await Product.findOne({ name: product.name });

      if (exists) {
        skipped++;
        continue;
      }

      await Product.create(product);
      added++;
    }

    const total = await Product.countDocuments();

    console.log("--------------------------------");
    console.log("EVERGREEN DATABASE UPDATED");
    console.log(`${added} new products added.`);
    console.log(`${skipped} existing products skipped.`);
    console.log(`${total} total products in database.`);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Database seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
