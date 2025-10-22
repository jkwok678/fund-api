import { PrismaClient } from "@prisma/client";
import { Request, Response, Router } from "express";

const router = Router();

// GET /funds - List all funds
export const getFunds = async (
  prisma: PrismaClient,
  _req: Request,
  res: Response
) => {
  try {
    const funds = await prisma.fund.findMany({
      include: {
        fund_status: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });
    // Transform to match the expected response format
    const transformedFunds = funds.map((fund) => ({
      id: fund.id,
      name: fund.name,
      vintage_year: fund.vintage_year,
      target_size_usd: fund.target_size_usd,
      status: fund.fund_status.name,
      created_at: fund.created_at,
    }));
    res.json(transformedFunds);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch funds" });
  }
};

// GET /funds/:id - Get a specific fund
export const getFund = async (
  prisma: PrismaClient,
  req: Request,
  res: Response
) => {
  const { id } = req.params;
  try {
    const fund = await prisma.fund.findUnique({
      where: { id },
      include: {
        fund_status: true,
      },
    });
    if (!fund) {
      return res.status(404).json({ error: "Fund not found" });
    }
    // Transform to match the expected response format
    const transformedFund = {
      id: fund.id,
      name: fund.name,
      vintage_year: fund.vintage_year,
      target_size_usd: fund.target_size_usd,
      status: fund.fund_status.name,
      created_at: fund.created_at,
    };
    res.json(transformedFund);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch fund" });
  }
};

// POST /funds - Create a new fund
export const createFund = async (
  prisma: PrismaClient,
  req: Request,
  res: Response
) => {
  const { name, vintage_year, target_size_usd, status } = req.body;
  if (!name || !vintage_year || !target_size_usd || !status) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    // Find the fund status
    const fundStatus = await prisma.fundStatus.findUnique({
      where: { name: status },
    });
    if (!fundStatus) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const newFund = await prisma.fund.create({
      data: {
        name,
        vintage_year,
        target_size_usd,
        fund_status_id: fundStatus.id,
      },
      include: {
        fund_status: true,
      },
    });

    // Transform to match the expected response format
    const transformedFund = {
      id: newFund.id,
      name: newFund.name,
      vintage_year: newFund.vintage_year,
      target_size_usd: newFund.target_size_usd,
      status: newFund.fund_status.name,
      created_at: newFund.created_at,
    };
    res.status(201).json(transformedFund);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create fund" });
  }
};

// PUT /funds - Update an existing fund
export const updateFund = async (
  prisma: PrismaClient,
  req: Request,
  res: Response
) => {
  const { id, name, vintage_year, target_size_usd, status } = req.body;
  if (!id || !name || !vintage_year || !target_size_usd || !status) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    // Ensure fund exists first
    const existing = await prisma.fund.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Fund not found" });
    }

    // Find the fund status
    const fundStatus = await prisma.fundStatus.findUnique({
      where: { name: status },
    });
    if (!fundStatus) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const updatedFund = await prisma.fund.update({
      where: { id },
      data: {
        name,
        vintage_year,
        target_size_usd,
        fund_status_id: fundStatus.id,
      },
      include: {
        fund_status: true,
      },
    });

    // Transform to match the expected response format
    const transformedFund = {
      id: updatedFund.id,
      name: updatedFund.name,
      vintage_year: updatedFund.vintage_year,
      target_size_usd: updatedFund.target_size_usd,
      status: updatedFund.fund_status.name,
      created_at: updatedFund.created_at,
    };
    res.json(transformedFund);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update fund" });
  }
};

// GET /funds/:fund_id/investments - List all investments for a specific fund
export const getFundInvestments = async (
  prisma: PrismaClient,
  req: Request,
  res: Response
) => {
  const { fund_id } = req.params;
  try {
    // Check if fund exists
    const fund = await prisma.fund.findUnique({
      where: { id: fund_id },
    });
    if (!fund) {
      return res.status(404).json({ error: "Fund not found" });
    }

    const investments = await prisma.investment.findMany({
      where: { fund_id },
      orderBy: {
        investment_date: "desc",
      },
    });
    res.json(investments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch investments" });
  }
};

// POST /funds/:fund_id/investments - Create a new investment to a fund
export const createInvestment = async (
  prisma: PrismaClient,
  req: Request,
  res: Response
) => {
  const { fund_id } = req.params;
  const { investor_id, amount_usd, investment_date } = req.body;
  if (!investor_id || !amount_usd || !investment_date) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    // Check if fund exists
    const fund = await prisma.fund.findUnique({
      where: { id: fund_id },
    });
    if (!fund) {
      return res.status(404).json({ error: "Fund not found" });
    }

    // Check if investor exists
    const investor = await prisma.investor.findUnique({
      where: { id: investor_id },
    });
    if (!investor) {
      return res.status(400).json({ error: "Invalid investor_id" });
    }

    const newInvestment = await prisma.investment.create({
      data: {
        investor_id,
        fund_id,
        amount_usd,
        investment_date: new Date(investment_date),
      },
    });
    res.status(201).json(newInvestment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create investment" });
  }
};

export function createFundsRouter(prisma: PrismaClient) {
  // GET /funds - List all funds
  router.get("/", (req, res) => getFunds(prisma, req, res));

  // GET /funds/:id - Get a specific fund
  router.get("/:id", (req, res) => getFund(prisma, req, res));

  // POST /funds - Create a new fund
  router.post("/", (req, res) => createFund(prisma, req, res));

  // PUT /funds - Update an existing fund
  router.put("/", (req, res) => updateFund(prisma, req, res));

  // GET /funds/:fund_id/investments - List all investments for a specific fund
  router.get("/:fund_id/investments", (req, res) =>
    getFundInvestments(prisma, req, res)
  );

  // POST /funds/:fund_id/investments - Create a new investment to a fund
  router.post("/:fund_id/investments", (req, res) =>
    createInvestment(prisma, req, res)
  );

  return router;
}
