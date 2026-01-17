const router = require("express").Router();
const Vehicle = require("../models/Vehicle");
const { auth, requireRole } = require("../middlewares/auth");

// ✅ READ ALL (PUBLIC)
router.get("/", async (req, res) => {
  try {
    const list = await Vehicle.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// ✅ READ ONE (PUBLIC)
router.get("/:id", async (req, res) => {
  try {
    const v = await Vehicle.findById(req.params.id);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    res.json(v);
  } catch (e) {
    res.status(400).json({ message: "Invalid id" });
  }
});

// ✅ CREATE (ADMIN ONLY)
router.post("/", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const v = await Vehicle.create(req.body);
    res.json(v);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// ✅ UPDATE (ADMIN ONLY)
router.put("/:id", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const v = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    res.json(v);
  } catch (e) {
    res.status(400).json({ message: "Invalid id" });
  }
});

// ✅ DELETE (ADMIN ONLY)
router.delete("/:id", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const v = await Vehicle.findByIdAndDelete(req.params.id);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });
    res.json({ message: "deleted" });
  } catch (e) {
    res.status(400).json({ message: "Invalid id" });
  }
});

module.exports = router;
