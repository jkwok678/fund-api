import { Router } from "express";
import { Pool } from "pg";

const router = Router();

export function createFundsRouter(pool: Pool) {
  router.get("/", async (_req, res) => {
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
  });

  router.post("/", async (req, res) => {
    const { name, vintage_year, target_size_usd, status } = req.body;
    if (!name || !vintage_year || !target_size_usd || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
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
      newFund.status = status;
      res.status(201).json(newFund);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create fund" });
    }
  });

  router.put("/", async (req, res) => {
    const { id, name, vintage_year, target_size_usd, status } = req.body;
    if (!id || !name || !vintage_year || !target_size_usd || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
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
      updatedFund.status = status;
      res.json(updatedFund);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update fund" });
    }
  });

  return router;
}
