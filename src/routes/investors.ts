import { Router } from "express";
import { Pool } from "pg";

const router = Router();

export function createInvestorsRouter(pool: Pool) {
  // GET /investors - List all investors
  router.get("/", async (_req, res) => {
    try {
      const query = `
        SELECT i.id, i.name, it.name AS investor_type, i.email, i.created_at
        FROM investors i
        JOIN investor_types it ON i.investor_type_id = it.id
        ORDER BY i.created_at DESC
      `;
      const result = await pool.query(query);
      res.json(result.rows);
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
      const typeQuery = "SELECT id FROM investor_types WHERE name = $1";
      const typeResult = await pool.query(typeQuery, [investor_type]);
      if (typeResult.rows.length === 0) {
        return res.status(400).json({ error: "Invalid investor_type" });
      }
      const investor_type_id = typeResult.rows[0].id;

      const insertQuery = `
        INSERT INTO investors (name, investor_type_id, email)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, created_at
      `;
      const insertResult = await pool.query(insertQuery, [
        name,
        investor_type_id,
        email,
      ]);
      const newInvestor = insertResult.rows[0];
      newInvestor.investor_type = investor_type;
      res.status(201).json(newInvestor);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create investor" });
    }
  });

  return router;
}
