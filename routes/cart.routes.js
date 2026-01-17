const router = require("express").Router();
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Vehicle = require("../models/Vehicle");

// Add to cart (simple)
router.post("/add", async (req, res) => {
  const { clientId, vehicleId } = req.body;

  if (!mongoose.isValidObjectId(clientId) || !mongoose.isValidObjectId(vehicleId)) {
    return res.status(400).json({
      message: "Invalid clientId or vehicleId (must be Mongo ObjectId)"
    });
  }

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
  if (vehicle.status !== "AVAILABLE") return res.status(400).json({ message: "Vehicle not available" });

  let cart = await Cart.findOne({ clientId });

  if (!cart) {
    cart = await Cart.create({
      clientId,
      items: [{ vehicleId, price: vehicle.price }],
      total: vehicle.price
    });
  } else {
    cart.items.push({ vehicleId, price: vehicle.price });
    cart.total = cart.items.reduce((s, it) => s + it.price, 0);
    await cart.save();
  }

  res.json(cart);
});

// Get cart
router.get("/:clientId", async (req, res) => {
  const cart = await Cart.findOne({ clientId: req.params.clientId }).populate("items.vehicleId");
  res.json(cart || { items: [], total: 0 });
});

// Clear cart
router.delete("/:clientId", async (req, res) => {
  await Cart.deleteOne({ clientId: req.params.clientId });
  res.json({ message: "cart cleared" });
});

module.exports = router;
