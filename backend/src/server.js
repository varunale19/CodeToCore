require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const seed = require("./seed");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const dsaRoutes = require("./routes/dsaRoutes");
const examRoutes = require("./routes/examRoutes");
const publicRoutes = require("./routes/publicRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/dsa", dsaRoutes);
app.use("/api/exam", examRoutes);
app.use("/api/public", publicRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/dsa_core_portal";

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    await seed();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
