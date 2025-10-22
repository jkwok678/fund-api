import { PrismaClient } from "@prisma/client";
import { Request, Response, Router } from "express";
import { z } from "zod";
import { formatZodError, hasMissingFields } from "../utils/validation";

const router = Router();

// Zod schemas
const fundStatusEnum = z.enum(["Fundraising", "Investing", "Closed"]);

const createFundSchema = z.object({
  name: z.string().min(1, "name is required"),
  vintage_year: z.number().int("vintage_year must be an integer"),
  target_size_usd: z.number().positive("target_size_usd must be positive"),
  status: fundStatusEnum,
});

const updateFundSchema = createFundSchema.extend({
  id: z.string().uuid("id must be a UUID"),
});

const createInvestmentSchema = z.object({
  investor_id: z.string().uuid("investor_id must be a UUID"),
  amount_usd: z.number().positive("amount_usd must be positive"),
  investment_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "investment_date must be YYYY-MM-DD"),
});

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
  const parsed = createFundSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = formatZodError(parsed.error);
    const hasMissing = hasMissingFields(parsed.error);
    return res.status(400).json({
      error: hasMissing ? "Missing required fields" : "Validation failed",
      details,
    });
  }
  const { name, vintage_year, target_size_usd, status } = parsed.data;
  try {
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
  const parsed = updateFundSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = formatZodError(parsed.error);
    const hasMissing = hasMissingFields(parsed.error);
    return res.status(400).json({
      error: hasMissing ? "Missing required fields" : "Validation failed",
      details,
    });
  }
  const { id, name, vintage_year, target_size_usd, status } = parsed.data;
  try {
    const existing = await prisma.fund.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Fund not found" });
    }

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
  const parsed = createInvestmentSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = formatZodError(parsed.error);
    const hasMissing = hasMissingFields(parsed.error);
    return res.status(400).json({
      error: hasMissing ? "Missing required fields" : "Validation failed",
      details,
    });
  }
  const { investor_id, amount_usd, investment_date } = parsed.data;
  try {
    const fund = await prisma.fund.findUnique({
      where: { id: fund_id },
    });
    if (!fund) {
      return res.status(404).json({ error: "Fund not found" });
    }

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
