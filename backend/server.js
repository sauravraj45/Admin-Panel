const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Initialize database connection
require("./db");

// Middleware
app.use(express.json());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

// Admin API routes
app.use("/api/admin", require("./adminRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "APNA Store Admin API is running.",
  });
});

// Railway / Render provides PORT automatically
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`APNA Store Admin API running on port ${PORT}`);
});