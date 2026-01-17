require("dotenv").config();
const express = require("express");
const connectDB = require("./db");

const vehicleRoutes = require("./routes/vehicle.routes");
const clientRoutes = require("./routes/client.routes");

const app = express();
app.use(express.json());

const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const uploadRoutes = require("./routes/upload.routes");
app.use("/api/upload", uploadRoutes);

const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");

app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);



app.get("/", (req, res) => res.send("✅ API OK"));

app.use("/api/vehicles", vehicleRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));



const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log("✅ Server on http://localhost:" + PORT));
});
