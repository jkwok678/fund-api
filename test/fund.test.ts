describe("Funds API Tests", () => {
  let createdFundId: string | null = null;
  let investorId: string | null = null;
  const BASE_URL = "http://localhost:3000";
  const nonExistentFundId = "550e8400-e29b-41d4-a716-446655440000"; // Valid UUID that doesn't exist
  const nonExistentInvestorId = "660e8400-e29b-41d4-a716-446655440000"; // Valid UUID that doesn't exist

  beforeAll(async () => {
    const response = await fetch(`${BASE_URL}/investors`);
    const investors = await response.json();
    if (investors.length > 0) {
      investorId = investors[0].id;
    }
    // Check if server is online
    try {
      const healthResponse = await fetch(`${BASE_URL}/health`);
      if (!healthResponse.ok) {
        throw new Error(`Server health check failed: ${healthResponse.status}`);
      }
    } catch (error) {
      throw new Error(`Server is not reachable at ${BASE_URL}: ${error}`);
    }
  });

  test("GET /funds - should return all funds", async () => {
    const response = await fetch(`${BASE_URL}/funds`);
    const funds = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(funds)).toBe(true);
    expect(funds.length).toBeGreaterThan(0);
    expect(funds[0]).toHaveProperty("id");
    expect(funds[0]).toHaveProperty("name");
    expect(funds[0]).toHaveProperty("status");
  });

  test("POST /funds - should create a new fund", async () => {
    const timestamp = Date.now();
    const newFund = {
      name: `Test Fund ${timestamp}`,
      vintage_year: 2024,
      target_size_usd: 5000000,
      status: "Fundraising",
    };
    const response = await fetch(`${BASE_URL}/funds`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newFund),
    });
    const createdFund = await response.json();

    expect(response.status).toBe(201);
    expect(createdFund).toHaveProperty("id");
    expect(createdFund.name).toBe(newFund.name);
    expect(createdFund.status).toBe(newFund.status);
    createdFundId = createdFund.id;
  });
  test("GET /funds/:id - should return a specific fund", async () => {
    if (!createdFundId) throw new Error("No fund created");
    const response = await fetch(`${BASE_URL}/funds/${createdFundId}`);
    const fund = await response.json();

    expect(response.status).toBe(200);
    expect(fund).toHaveProperty("id", createdFundId);
    expect(fund).toHaveProperty("name");
    expect(fund).toHaveProperty("status");
  });

  test("GET /funds/:id - should return 404 if fund not found", async () => {
    const response = await fetch(`${BASE_URL}/funds/${nonExistentFundId}`);
    const result = await response.json();

    expect(response.status).toBe(404);
    expect(result.error).toBe("Fund not found");
  });
  test("PUT /funds - should update an existing fund", async () => {
    if (!createdFundId) throw new Error("No fund created");
    const updatedFund = {
      id: createdFundId,
      name: "Updated Test Fund",
      vintage_year: 2025,
      target_size_usd: 6000000,
      status: "Investing",
    };
    const response = await fetch(`${BASE_URL}/funds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedFund),
    });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.name).toBe(updatedFund.name);
    expect(result.status).toBe(updatedFund.status);
  });

  test("GET /funds/:fund_id/investments - should return investments for a fund", async () => {
    if (!createdFundId) throw new Error("No fund created");
    const response = await fetch(
      `${BASE_URL}/funds/${createdFundId}/investments`
    );
    const investments = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(investments)).toBe(true);
  });

  test("POST /funds/:fund_id/investments - should create a new investment", async () => {
    if (!createdFundId || !investorId) {
      console.error("Skipping investment test: no fund or investor");
      return;
    }
    const newInvestment = {
      investor_id: investorId,
      amount_usd: 100000,
      investment_date: "2024-01-01",
    };
    const response = await fetch(
      `${BASE_URL}/funds/${createdFundId}/investments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInvestment),
      }
    );
    const createdInvestment = await response.json();
    expect(response.status).toBe(201);
    expect(createdInvestment).toHaveProperty("id");
    expect(createdInvestment.fund_id).toBe(createdFundId);
    expect(createdInvestment.investor_id).toBe(investorId);
  });

  test("POST /funds - should return 400 for missing fields", async () => {
    const response = await fetch(`${BASE_URL}/funds`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Incomplete Fund" }),
    });
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Missing required fields");
    expect(Array.isArray(result.details)).toBe(true);
    const paths = result.details.map((d: any) => d.path);
    expect(paths).toEqual(
      expect.arrayContaining(["vintage_year", "target_size_usd", "status"])
    );
  });

  test("PUT /funds - should return 404 if fund not found", async () => {
    const updatedFund = {
      id: nonExistentFundId,
      name: "Non-existent Fund",
      vintage_year: 2025,
      target_size_usd: 6000000,
      status: "Investing",
    };
    const response = await fetch(`${BASE_URL}/funds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedFund),
    });
    const result = await response.json();
    expect(response.status).toBe(404);
    expect(result.error).toBe("Fund not found");
  });

  test("PUT /funds - should return 400 for missing fields", async () => {
    const response = await fetch(`${BASE_URL}/funds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "some-id", name: "Incomplete Update" }),
    });
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Missing required fields");
    expect(Array.isArray(result.details)).toBe(true);
    const paths = result.details.map((d: any) => d.path);
    expect(paths).toEqual(
      expect.arrayContaining([
        "id",
        "vintage_year",
        "target_size_usd",
        "status",
      ])
    );
  });

  test("PUT /funds - should return 400 for invalid status", async () => {
    if (!createdFundId) throw new Error("No fund created");
    const response = await fetch(`${BASE_URL}/funds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: createdFundId,
        name: "Invalid Status Update",
        vintage_year: 2025,
        target_size_usd: 6000000,
        status: "InvalidStatus",
      }),
    });
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Validation failed");
    expect(Array.isArray(result.details)).toBe(true);
    const statusPaths = result.details.map((d: any) => d.path);
    expect(statusPaths).toContain("status");
  });

  test("GET /funds/:fund_id/investments - should return 404 if fund not found", async () => {
    const response = await fetch(
      `${BASE_URL}/funds/${nonExistentFundId}/investments`
    );
    const result = await response.json();
    expect(response.status).toBe(404);
    expect(result.error).toBe("Fund not found");
  });

  test("POST /funds/:fund_id/investments - should return 404 if fund not found", async () => {
    const newInvestment = {
      investor_id: investorId || "some-investor",
      amount_usd: 100000,
      investment_date: "2024-01-01",
    };
    const response = await fetch(
      `${BASE_URL}/funds/${nonExistentFundId}/investments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInvestment),
      }
    );
    const result = await response.json();
    expect(response.status).toBe(404);
    expect(result.error).toBe("Fund not found");
  });

  test("POST /funds/:fund_id/investments - should return 400 for invalid investor_id", async () => {
    if (!createdFundId) throw new Error("No fund created");
    const newInvestment = {
      investor_id: nonExistentInvestorId,
      amount_usd: 100000,
      investment_date: "2024-01-01",
    };
    const response = await fetch(
      `${BASE_URL}/funds/${createdFundId}/investments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInvestment),
      }
    );
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Invalid investor_id");
  });

  test("POST /funds/:fund_id/investments - should return 400 for missing fields", async () => {
    if (!createdFundId) throw new Error("No fund created");
    const response = await fetch(
      `${BASE_URL}/funds/${createdFundId}/investments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ investor_id: investorId || "some-id" }),
      }
    );
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Missing required fields");
  });
});
