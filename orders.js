
const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

const router = express.Router();

function requireLogin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      message: "Please log in before continuing."
    });
  }
  next();
}

async function requireAdmin(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      return res.status(401).json({
        message: "Please log in first."
      });
    }

    const user = await User.findById(req.session.userId).select("role");

    if (!user || user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required."
      });
    }

    next();
  } catch (error) {
    console.error("Admin verification error:", error.message);
    res.status(500).json({
      message: "Could not verify admin access."
    });
  }
}

// Place order
router.post("/", requireLogin, async (req, res) => {
  const {
    fullName, email, phone, address, city, pincode,
    items, paymentMethod
  } = req.body;

  if (
    !fullName?.trim() ||
    !email?.trim() ||
    !/^\d{10}$/.test(phone || "") ||
    !address?.trim() ||
    !city?.trim() ||
    !/^\d{6}$/.test(pincode || "")
  ) {
    return res.status(400).json({
      message: "Please provide valid customer and delivery details."
    });
  }

  if (paymentMethod !== "cod") {
    return res.status(400).json({
      message: "Only Cash on Delivery is available."
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty."
    });
  }

  const quantities = new Map();

  for (const item of items) {
    if (
      !mongoose.isValidObjectId(item.productId) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      return res.status(400).json({
        message: "Invalid cart item."
      });
    }

    const id = String(item.productId);
    quantities.set(id, (quantities.get(id) || 0) + item.quantity);
  }

  for (const quantity of quantities.values()) {
    if (quantity > 99) {
      return res.status(400).json({
        message: "Maximum quantity per product is 99."
      });
    }
  }

  const stockChanges = [];
  let orderCreated = false;

  try {
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(401).json({
        message: "User account not found. Please log in again."
      });
    }

    if (user.cart.length !== quantities.size) {
      return res.status(400).json({
        message: "Your cart has changed. Please refresh checkout."
      });
    }

    for (const [productId, quantity] of quantities) {
      const cartItem = user.cart.find(
        item => String(item.product) === productId
      );

      if (!cartItem || cartItem.quantity !== quantity) {
        return res.status(400).json({
          message: "Your cart has changed. Please refresh checkout."
        });
      }
    }

    const products = await Product.find({
      _id: { $in: [...quantities.keys()] }
    });

    if (products.length !== quantities.size) {
      return res.status(400).json({
        message: "One or more products are no longer available."
      });
    }

    const orderItems = [];

    for (const product of products) {
      const quantity = quantities.get(String(product._id));

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          stock: { $gte: quantity }
        },
        {
          $inc: { stock: -quantity }
        },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error(
          `${product.name} does not have enough stock.`
        );
      }

      stockChanges.push({
        productId: product._id,
        quantity
      });

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity
      });
    }

    const total = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.session.userId,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone,
        address: address.trim(),
        city: city.trim(),
        pincode
      },
      items: orderItems,
      total,
      paymentMethod: "cod"
    });

    orderCreated = true;

    user.cart = [];
    await user.save();

    return res.status(201).json({
      message: "Order placed successfully!",
      orderId: order._id,
      total: order.total,
      status: order.status
    });

  } catch (error) {
    console.error("Order creation error:", error.message);

    if (!orderCreated) {
      for (const change of stockChanges) {
        try {
          await Product.updateOne(
            { _id: change.productId },
            { $inc: { stock: change.quantity } }
          );
        } catch (rollbackError) {
          console.error(
            "Stock restoration error:",
            rollbackError.message
          );
        }
      }
    }

    const isClientError =
      error.message.includes("not have enough stock") ||
      error.message.includes("no longer available");

    return res.status(isClientError ? 400 : 500).json({
      message: isClientError
        ? error.message
        : "Could not place your order. Please try again."
    });
  }
});

// Customer order history - fetch actual product images
router.get("/history", requireLogin, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.session.userId
    })
      .populate("items.product", "name image brand")
      .sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {
    console.error("Order history error:", error.message);

    res.status(500).json({
      message: "Could not retrieve your order history."
    });
  }
});

// Admin: view all orders
router.get("/admin/all", requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {
    console.error("Admin orders error:", error.message);

    res.status(500).json({
      message: "Could not retrieve orders."
    });
  }
});

// Admin: update order status
router.patch("/admin/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedTransitions = {
      Placed: ["Processing", "Cancelled"],
      Processing: ["Shipped", "Cancelled"],
      Shipped: ["Delivered"],
      Delivered: [],
      Cancelled: []
    };

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    if (!Object.keys(allowedTransitions).includes(status)) {
      return res.status(400).json({
        message: "Invalid order status."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.status === status) {
      return res.json({
        message: "Order already has this status.",
        order
      });
    }

    if (!allowedTransitions[order.status].includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${order.status} to ${status}.`
      });
    }

    order.status = status;
    await order.save();

    // Credit 5% cashback only after delivery
    if (status === "Delivered") {
      const cashback = Math.round(order.total * 0.05 * 100) / 100;

      if (cashback > 0) {
        const walletUpdate = await User.updateOne(
          {
            _id: order.user,
            "walletTransactions.order": { $ne: order._id }
          },
          {
            $inc: { walletBalance: cashback },
            $push: {
              walletTransactions: {
                type: "cashback",
                amount: cashback,
                description: `5% cashback for order ${order._id}`,
                order: order._id,
                creditedAt: new Date()
              }
            }
          }
        );

        if (walletUpdate.modifiedCount === 0) {
          const existingUser = await User.findOne({
            _id: order.user,
            "walletTransactions.order": order._id
          });

          if (!existingUser) {
            return res.status(500).json({
              message: "Order delivered, but cashback could not be credited. Please retry."
            });
          }
        }

        order.cashbackAmount = cashback;
        order.cashbackCredited = true;
        await order.save();
      }
    }

    res.json({
      message: status === "Delivered"
        ? "Order delivered and cashback processed."
        : `Order status updated to ${status}.`,
      order
    });

  } catch (error) {
    console.error("Order status update error:", error.message);

    res.status(500).json({
      message: "Could not update order status."
    });
  }
});

module.exports = router;
