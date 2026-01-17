const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true },
    items: [
      {
        vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
        price: { type: Number, required: true }
      }
    ],
    amount: { type: Number, required: true },
    status: { type: String, default: "PENDING" } // PENDING/PAID/CANCELLED
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
