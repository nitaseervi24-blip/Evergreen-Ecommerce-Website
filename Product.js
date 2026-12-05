
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    brand: {
      type: String,
      default: "Evergreen"
    },
    category: {
      type: String,
      required: true
    },
    subcategory: {
      type: String,
      default: ""
    },
    description: {
      type: String,
      default: ""
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    oldPrice: {
      type: Number,
      default: 0
    },
    image: {
      type: String,
      default: ""
    },
    rating: {
      type: Number,
      default: 0
    },
    badge: {
      type: String,
      default: "NEW"
    },
    stock: {
      type: Number,
      default: 10,
      min: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
