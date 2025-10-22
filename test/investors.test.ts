describe("Investors API Tests", () => {
  const BASE_URL = "http://localhost:3000";

  beforeAll(async () => {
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

  test("GET /investors - should return all investors", async () => {
    const response = await fetch(`${BASE_URL}/investors`);
    const investors = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(investors)).toBe(true);
    expect(investors.length).toBeGreaterThan(0);
    expect(investors[0]).toHaveProperty("id");
    expect(investors[0]).toHaveProperty("name");
    expect(investors[0]).toHaveProperty("investor_type");
    expect(investors[0]).toHaveProperty("email");
  });

  test("POST /investors - should create a new investor", async () => {
    const timestamp = Date.now();
    const newInvestor = {
      name: `Test Investor ${timestamp}`,
      investor_type: "Institution",
      email: `test${timestamp}@investor.com`,
    };
    const response = await fetch(`${BASE_URL}/investors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newInvestor),
    });
    const createdInvestor = await response.json();

    expect(response.status).toBe(201);
    expect(createdInvestor).toHaveProperty("id");
    expect(createdInvestor.name).toBe(newInvestor.name);
    expect(createdInvestor.investor_type).toBe(newInvestor.investor_type);
    expect(createdInvestor.email).toBe(newInvestor.email);
  });

  test("POST /investors - should return 400 for missing fields", async () => {
    const response = await fetch(`${BASE_URL}/investors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Incomplete Investor" }),
    });
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Missing required fields");
    expect(Array.isArray(result.details)).toBe(true);
    const paths = result.details.map((d: any) => d.path);
    expect(paths).toEqual(expect.arrayContaining(["investor_type", "email"]));
  });

  test("POST /investors - should return 400 for invalid investor_type", async () => {
    const response = await fetch(`${BASE_URL}/investors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Invalid Type Investor",
        investor_type: "InvalidType",
        email: "invalid@investor.com",
      }),
    });
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("Validation failed");
    expect(Array.isArray(result.details)).toBe(true);
    const paths2 = result.details.map((d: any) => d.path);
    expect(paths2).toContain("investor_type");
  });
});
