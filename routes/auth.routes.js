const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Client = require("../models/Client");

// =======================
// ✅ REGISTER (PUBLIC)
// crée User + crée Client automatiquement
// =======================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing fields (name, email, password)" });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already used" });

    const hashed = await bcrypt.hash(password, 10);

    // ✅ Create USER (auth)
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: "USER" // 🔒 sécurité
    });

    // ✅ Create CLIENT (business) linked to user
    // split name -> firstName / lastName
    const parts = name.trim().split(" ").filter(Boolean);
    const firstName = parts[0] || name;
    const lastName = parts.slice(1).join(" ") || "";

    await Client.create({
      user: user._id,
      firstName,
      lastName,
      phone: phone || ""
    });

    return res.json({ message: "Registered", id: user._id });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

// =======================
// ✅ LOGIN (PUBLIC)
// =======================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Missing fields (email, password)" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

module.exports = router;
