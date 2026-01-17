const router = require("express").Router();
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Vehicle = require("../models/Vehicle");

// Create order from cart (without payment)
router.post("/create", async (req, res) => {
  const { clientId } = req.body;

  const cart = await Cart.findOne({ clientId });
  if (!cart || cart.items.length === 0) return res.status(400).json({ message: "Cart empty" });

  // reserve vehicles
  for (const it of cart.items) {
    await Vehicle.findByIdAndUpdate(it.vehicleId, { status: "RESERVED" });
  }

  const order = await Order.create({
    clientId,
    items: cart.items,
    amount: cart.total,
    status: "PENDING"
  });

  res.json(order);
});

// list orders of client
router.get("/client/:clientId", async (req, res) => {
  const orders = await Order.find({ clientId: req.params.clientId }).sort({ createdAt: -1 });
  res.json(orders);
});

module.exports = router;
