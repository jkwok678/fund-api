import dotenv from "dotenv";
import express from "express";
import { Pool } from "pg";
import { createFundsRouter } from "./routes/funds";
import { createInvestorsRouter } from "./routes/investors"; // Add this import

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// create a connection pool to PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// middleware to parse JSON
app.use(express.json());

// health check route
app.get("/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      status: "ok",
      dbTime: result.rows[0].now,
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ status: "error", message: "Database not reachable" });
  }
});

// Add funds routes
app.use("/funds", createFundsRouter(pool));

// Add investors routes
app.use("/investors", createInvestorsRouter(pool));

// start server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
