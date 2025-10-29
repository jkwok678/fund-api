import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import express from "express";
import { createFundsRouter } from "./routes/funds";
import { createInvestorsRouter } from "./routes/investors";
import { createAnalyticsRouter } from "./routes/analytics";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const prisma = new PrismaClient();

app.use(express.json());

// health check route
app.get("/health", async (_req, res) => {
  try {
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

app.use("/funds", createFundsRouter(prisma));

app.use("/investors", createInvestorsRouter(prisma));

app.use("/funds", createAnalyticsRouter(prisma));

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
