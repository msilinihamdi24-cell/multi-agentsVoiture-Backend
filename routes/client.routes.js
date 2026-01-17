const router = require("express").Router();
const Client = require("../models/Client");

// CREATE
router.post("/", async (req, res) => {
  const c = await Client.create(req.body);
  res.json(c);
});

// READ ALL
router.get("/", async (req, res) => {
  const list = await Client.find().sort({ createdAt: -1 });
  res.json(list);
});

// READ ONE
router.get("/:id", async (req, res) => {
  const c = await Client.findById(req.params.id);
  res.json(c);
});

// UPDATE
router.put("/:id", async (req, res) => {
  const c = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(c);
});

// DELETE
router.delete("/:id", async (req, res) => {
  await Client.findByIdAndDelete(req.params.id);
  res.json({ message: "deleted" });
});

module.exports = router;
