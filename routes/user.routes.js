const router = require("express").Router();
const User = require("../models/User");
const { auth, requireRole } = require("../middlewares/auth");

// =======================
// 👤 USER : voir son profil
// =======================
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// =======================
// 👑 ADMIN : voir tous les users
// =======================
router.get("/", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// =======================
// 👑 ADMIN : voir user par ID
// =======================
router.get("/:id", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(400).json({ message: "Invalid user id" });
  }
});

// =======================
// 👑 ADMIN : changer le rôle
// =======================
router.put("/:id/role", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const { role } = req.body;
    if (!["USER", "ADMIN"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (e) {
    res.status(400).json({ message: "Invalid user id" });
  }
});

// =======================
// 👑 ADMIN : supprimer user
// =======================
router.delete("/:id", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted" });
  } catch (e) {
    res.status(400).json({ message: "Invalid user id" });
  }
});

module.exports = router;
