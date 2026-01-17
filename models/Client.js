const mongoose = require("mongoose");

const ClientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, sparse: true },

    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Client", ClientSchema);
