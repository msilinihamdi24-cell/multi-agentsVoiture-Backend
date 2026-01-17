const mongoose = require("mongoose");

const VehicleSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    mileage: { type: Number, required: true },
    price: { type: Number, required: true },

    // ✅ nouveaux champs
    etatMecanique: {
      type: String,
      enum: ["EXCELLENT", "BON", "MOYEN", "MAUVAIS"],
      default: "BON"
    },

    photos: [{ type: String }],     // ex: ["/uploads/a.jpg", "/uploads/b.png"]
    documents: [{ type: String }]   // ex: ["/uploads/carte_grise.pdf"]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vehicle", VehicleSchema);
