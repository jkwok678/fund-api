import { Request, Response, Router } from "express";
import { Pool } from "pg";

const router = Router();

// GET /funds - List all funds
export const getFunds = async (pool: Pool, _req: Request, res: Response) => {
  try {
    const query = `
      SELECT f.id, f.name, f.vintage_year, f.target_size_usd, fs.name AS status, f.created_at
      FROM funds f
      JOIN fund_statuses fs ON f.fund_status_id = fs.id
      ORDER BY f.created_at DESC
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch funds" });
  }
};

// GET /funds/:id - Get a specific fund
export const getFund = async (pool: Pool, req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const query = `
      SELECT f.id, f.name, f.vintage_year, f.target_size_usd, fs.name AS status, f.created_at
      FROM funds f
      JOIN fund_statuses fs ON f.fund_status_id = fs.id
      WHERE f.id = $1
    `;
    const result = await pool.query(query, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Fund not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch fund" });
  }
};

// POST /funds - Create a new fund
export const createFund = async (pool: Pool, req: Request, res: Response) => {
  const { name, vintage_year, target_size_usd, status } = req.body;
  if (!name || !vintage_year || !target_size_usd || !status) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    // Get fund_status_id from status name
    const statusQuery = "SELECT id FROM fund_statuses WHERE name = $1";
    const statusResult = await pool.query(statusQuery, [status]);
    if (statusResult.rows.length === 0) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const fund_status_id = statusResult.rows[0].id;

    const insertQuery = `
      INSERT INTO funds (name, vintage_year, target_size_usd, fund_status_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, vintage_year, target_size_usd, created_at
    `;
    const insertResult = await pool.query(insertQuery, [
      name,
      vintage_year,
      target_size_usd,
      fund_status_id,
    ]);
    const newFund = insertResult.rows[0];
    newFund.status = status; // Add status to response
    res.status(201).json(newFund);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create fund" });
  }
};

// PUT /funds - Update an existing fund
export const updateFund = async (pool: Pool, req: Request, res: Response) => {
  const { id, name, vintage_year, target_size_usd, status } = req.body;
  if (!id || !name || !vintage_year || !target_size_usd || !status) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  try {
    // Get fund_status_id from status name
    const statusQuery = "SELECT id FROM fund_statuses WHERE name = $1";
    const statusResult = await pool.query(statusQuery, [status]);
    if (statusResult.rows.length === 0) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const fund_status_id = statusResult.rows[0].id;

    const updateQuery = `
      UPDATE funds
      SET name = $1, vintage_year = $2, target_size_usd = $3, fund_status_id = $4
      WHERE id = $5
      RETURNING id, name, vintage_year, target_size_usd, created_at
    `;
    const updateResult = await pool.query(updateQuery, [
      name,
      vintage_year,
      target_size_usd,
      fund_status_id,
      id,
    ]);
    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: "Fund not found" });
    }
    const updatedFund = updateResult.rows[0];
    updatedFund.status = status; // Add status to response
    res.json(updatedFund);
    console.log("Updated fund:", updatedFund);
    console.log(res.status);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update fund" });
  }
};

// GET /funds/:fund_id/investments - List all investments for a specific fund
export const getFundInvestments = async (
  pool: Pool,
  req: Request,
  res: Response
) => {
  const { fund_id } = req.params;
  try {
    // Check if fund exists
    const fundCheck = await pool.query("SELECT id FROM funds WHERE id = $1", [
      fund_id,
    ]);
    if (fundCheck.rows.length === 0) {
      return res.status(404).json({ error: "Fund not found" });
    }

    const query = `
      SELECT id, investor_id, fund_id, amount_usd, investment_date
      FROM investments
      WHERE fund_id = $1
      ORDER BY investment_date DESC
    `;
    const result = await pool.query(query, [fund_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch investments" });
  }
};

// POST /funds/:fund_id/investments - Create a new investment to a fund
export const createInvestment = async (
  pool: Pool,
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
    const fundCheck = await pool.query("SELECT id FROM funds WHERE id = $1", [
      fund_id,
    ]);
    if (fundCheck.rows.length === 0) {
      return res.status(404).json({ error: "Fund not found" });
    }

    // Check if investor exists
    const investorCheck = await pool.query(
      "SELECT id FROM investors WHERE id = $1",
      [investor_id]
    );
    if (investorCheck.rows.length === 0) {
      return res.status(400).json({ error: "Invalid investor_id" });
    }

    const insertQuery = `
      INSERT INTO investments (investor_id, fund_id, amount_usd, investment_date)
      VALUES ($1, $2, $3, $4)
      RETURNING id, investor_id, fund_id, amount_usd, investment_date
    `;
    const insertResult = await pool.query(insertQuery, [
      investor_id,
      fund_id,
      amount_usd,
      investment_date,
    ]);
    res.status(201).json(insertResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create investment" });
  }
};

export function createFundsRouter(pool: Pool) {
  // GET /funds - List all funds
  router.get("/", (req, res) => getFunds(pool, req, res));

  // GET /funds/:id - Get a specific fund
  router.get("/:id", (req, res) => getFund(pool, req, res));

  // POST /funds - Create a new fund
  router.post("/", (req, res) => createFund(pool, req, res));

  // PUT /funds - Update an existing fund
  router.put("/", (req, res) => updateFund(pool, req, res));

  // GET /funds/:fund_id/investments - List all investments for a specific fund
  router.get("/:fund_id/investments", (req, res) =>
    getFundInvestments(pool, req, res)
  );

  // POST /funds/:fund_id/investments - Create a new investment to a fund
  router.post("/:fund_id/investments", (req, res) =>
    createInvestment(pool, req, res)
  );

  return router;
}
