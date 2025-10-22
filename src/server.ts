import dotenv from "dotenv";
import express from "express";
import { PrismaClient } from "@prisma/client";
import { createFundsRouter } from "./routes/funds";
import { createInvestorsRouter } from "./routes/investors";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Initialize Prisma Client
const prisma = new PrismaClient();

// middleware to parse JSON
app.use(express.json());

// health check route
app.get("/health", async (_req, res) => {
  try {
    // Test database connection with Prisma
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "ok",
      dbTime: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ status: "error", message: "Database not reachable" });
  }
});

// Add funds routes
app.use("/funds", createFundsRouter(prisma));

// Add investors routes
app.use("/investors", createInvestorsRouter(prisma));

// start server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
