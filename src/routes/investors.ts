import { PrismaClient } from "@prisma/client";
import { Router } from "express";

const router = Router();

export function createInvestorsRouter(prisma: PrismaClient) {
  // GET /investors - List all investors
  router.get("/", async (_req, res) => {
    try {
      const investors = await prisma.investor.findMany({
        include: {
          investor_type: true,
        },
        orderBy: {
          created_at: "desc",
        },
      });
      // Transform to match the expected response format
      const transformedInvestors = investors.map((investor) => ({
        id: investor.id,
        name: investor.name,
        investor_type: investor.investor_type.name,
        email: investor.email,
        created_at: investor.created_at,
      }));
      res.json(transformedInvestors);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch investors" });
    }
  });

  // POST /investors - Create a new investor
  router.post("/", async (req, res) => {
    const { name, investor_type, email } = req.body;
    if (!name || !investor_type || !email) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
      // Find the investor type
      const investorType = await prisma.investorType.findUnique({
        where: { name: investor_type },
      });
      if (!investorType) {
        return res.status(400).json({ error: "Invalid investor_type" });
      }

      const newInvestor = await prisma.investor.create({
        data: {
          name,
          investor_type_id: investorType.id,
          email,
        },
        include: {
          investor_type: true,
        },
      });

      // Transform to match the expected response format
      const transformedInvestor = {
        id: newInvestor.id,
        name: newInvestor.name,
        investor_type: newInvestor.investor_type.name,
        email: newInvestor.email,
        created_at: newInvestor.created_at,
      };
      res.status(201).json(transformedInvestor);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create investor" });
    }
  });

  return router;
}
