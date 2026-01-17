const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true, unique: true },
    items: [
      {
        vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
        price: { type: Number, required: true }
      }
    ],
    total: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", CartSchema);
