import { PrismaClient } from "@prisma/client";
import { Request, Response, Router } from "express";
import { z } from "zod";
import { formatZodError, hasMissingFields } from "../utils/validation";

const router = Router();

// Zod schema and helpers
const investorTypeEnum = z.enum(["Individual", "Institution", "Family Office"]);
const createInvestorSchema = z.object({
  name: z.string().min(1, "name is required"),
  investor_type: investorTypeEnum,
  email: z.string().email("email must be a valid email"),
});

export function createInvestorsRouter(prisma: PrismaClient) {
  // GET /investors - List all investors
  router.get("/", (req, res) => getInvestors(prisma, req, res));

  // POST /investors - Create a new investor
  router.post("/", (req, res) => createInvestor(prisma, req, res));

  return router;
}

// GET /investors - handler
export const getInvestors = async (
  prisma: PrismaClient,
  _req: Request,
  res: Response
) => {
  try {
    const investors = await prisma.investor.findMany({
      include: {
        investor_type: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });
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
};

// POST /investors - handler
export const createInvestor = async (
  prisma: PrismaClient,
  req: Request,
  res: Response
) => {
  const parsed = createInvestorSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = formatZodError(parsed.error);
    const hasMissing = hasMissingFields(parsed.error);
    return res.status(400).json({
      error: hasMissing ? "Missing required fields" : "Validation failed",
      details,
    });
  }
  const { name, investor_type, email } = parsed.data;
  try {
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
};
