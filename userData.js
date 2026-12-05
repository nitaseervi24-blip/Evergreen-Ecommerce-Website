
const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

const router = express.Router();

// Check login
async function requireLogin(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({
        message: "Please log in first."
      });
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(401).json({
        message: "User not found. Please log in again."
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ message: "Authentication failed." });
  }
}

// GET CART
router.get("/cart", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("cart.product");

    res.json(user.cart.filter(item => item.product));
  } catch (error) {
    res.status(500).json({ message: "Could not load cart." });
  }
});

// ADD TO CART
router.post("/cart", requireLogin, async (req, res) => {
  try {
    const { productId } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product." });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    if (product.stock < 1) {
      return res.status(400).json({ message: "Product is out of stock." });
    }

    const user = req.user;
    const existingItem = user.cart.find(
      item => item.product.toString() === productId
    );

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        return res.status(400).json({
          message: "You cannot add more than the available stock."
        });
      }

      existingItem.quantity += 1;
    } else {
      user.cart.push({ product: productId, quantity: 1 });
    }

    await user.save();

    res.json({ message: "Product added to cart." });
  } catch (error) {
    res.status(500).json({ message: "Could not update cart." });
  }
});

// UPDATE CART QUANTITY
router.patch("/cart/:productId", requireLogin, async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.isValidObjectId(productId) ||
        !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Invalid product or quantity." });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: "Requested quantity exceeds available stock."
      });
    }

    const item = req.user.cart.find(
      item => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ message: "Cart item not found." });
    }

    item.quantity = quantity;
    await req.user.save();

    res.json({ message: "Cart quantity updated." });
  } catch (error) {
    res.status(500).json({ message: "Could not update quantity." });
  }
});

// REMOVE FROM CART
router.delete("/cart/:productId", requireLogin, async (req, res) => {
  try {
    req.user.cart = req.user.cart.filter(
      item => item.product.toString() !== req.params.productId
    );

    await req.user.save();

    res.json({ message: "Product removed from cart." });
  } catch (error) {
    res.status(500).json({ message: "Could not remove product." });
  }
});

// GET WISHLIST
router.get("/wishlist", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("wishlist");

    res.json(user.wishlist.filter(product => product));
  } catch (error) {
    res.status(500).json({ message: "Could not load wishlist." });
  }
});

// ADD TO WISHLIST
router.post("/wishlist", requireLogin, async (req, res) => {
  try {
    const { productId } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product." });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    if (!req.user.wishlist.some(
      id => id.toString() === productId
    )) {
      req.user.wishlist.push(productId);
      await req.user.save();
    }

    res.json({ message: "Product added to wishlist." });
  } catch (error) {
    res.status(500).json({ message: "Could not update wishlist." });
  }
});

// REMOVE FROM WISHLIST
router.delete("/wishlist/:productId", requireLogin, async (req, res) => {
  try {
    req.user.wishlist = req.user.wishlist.filter(
      id => id.toString() !== req.params.productId
    );

    await req.user.save();

    res.json({ message: "Product removed from wishlist." });
  } catch (error) {
    res.status(500).json({ message: "Could not remove wishlist item." });
  }
});

module.exports = router;
