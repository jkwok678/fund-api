# Fund API Documentation

This document outlines the RESTful API endpoints for managing funds, investors, and investments.

## Endpoints

### Funds

#### GET /funds

List all funds.

**Response (200 OK):**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Titanbay Growth Fund I",
    "vintage_year": 2024,
    "target_size_usd": 250000000.0,
    "status": "Fundraising",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

#### GET /funds/{id}

Get a specific fund by ID.

**Path Parameters:**

- `id` (string, UUID): The ID of the fund

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Titanbay Growth Fund I",
  "vintage_year": 2024,
  "target_size_usd": 250000000.0,
  "status": "Fundraising",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Error Response (404 Not Found):**

```json
{
  "error": "Fund not found"
}
```

#### POST /funds

Create a new fund.

**Request Body:**

```json
{
  "name": "Titanbay Growth Fund II",
  "vintage_year": 2025,
  "target_size_usd": 500000000.0,
  "status": "Fundraising"
}
```

**Response (201 Created):**

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Titanbay Growth Fund II",
  "vintage_year": 2025,
  "target_size_usd": 500000000.0,
  "status": "Fundraising",
  "created_at": "2024-09-22T14:20:00Z"
}
```

**Error Responses:**

- 400: Missing required fields or invalid status
- 500: Database error

#### PUT /funds

Update an existing fund.

**Request Body:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Titanbay Growth Fund I",
  "vintage_year": 2024,
  "target_size_usd": 300000000.0,
  "status": "Investing"
}
```

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Titanbay Growth Fund I",
  "vintage_year": 2024,
  "target_size_usd": 300000000.0,
  "status": "Investing",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Error Responses:**

- 400: Missing required fields or invalid status
- 404: Fund not found
- 500: Database error

### Investors

#### GET /investors

List all investors.

**Response (200 OK):**

```json
[
  {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "name": "Goldman Sachs Asset Management",
    "investor_type": "Institution",
    "email": "investments@gsam.com",
    "created_at": "2024-02-10T09:15:00Z"
  }
]
```

#### POST /investors

Create a new investor.

**Request Body:**

```json
{
  "name": "CalPERS",
  "investor_type": "Institution",
  "email": "privateequity@calpers.ca.gov"
}
```

**Response (201 Created):**

```json
{
  "id": "880e8400-e29b-41d4-a716-446655440003",
  "name": "CalPERS",
  "investor_type": "Institution",
  "email": "privateequity@calpers.ca.gov",
  "created_at": "2024-09-22T15:45:00Z"
}
```

**Error Responses:**

- 400: Missing required fields or invalid investor_type
- 500: Database error

### Investments

#### GET /funds/{fund_id}/investments

List all investments for a specific fund.

**Path Parameters:**

- `fund_id` (string, UUID): The ID of the fund

**Response (200 OK):**

```json
[
  {
    "id": "990e8400-e29b-41d4-a716-446655440004",
    "investor_id": "770e8400-e29b-41d4-a716-446655440002",
    "fund_id": "550e8400-e29b-41d4-a716-446655440000",
    "amount_usd": 50000000.0,
    "investment_date": "2024-03-15"
  }
]
```

**Error Responses:**

- 404: Fund not found
- 500: Database error

#### POST /funds/{fund_id}/investments

Create a new investment to a fund.

**Path Parameters:**

- `fund_id` (string, UUID): The ID of the fund

**Request Body:**

```json
{
  "investor_id": "880e8400-e29b-41d4-a716-446655440003",
  "amount_usd": 75000000.0,
  "investment_date": "2024-09-22"
}
```

**Response (201 Created):**

```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440005",
  "investor_id": "880e8400-e29b-41d4-a716-446655440003",
  "fund_id": "550e8400-e29b-41d4-a716-446655440000",
  "amount_usd": 75000000.0,
  "investment_date": "2024-09-22"
}
```

**Error Responses:**

- 400: Missing required fields, fund not found, or invalid investor_id
- 500: Database error

## Health Check

#### GET /health

Check database connectivity.

**Response (200 OK):**

```json
{
  "status": "ok",
  "dbTime": "2024-10-22T12:00:00.000Z"
}
```

**Error Response (500):**

```json
{
  "status": "error",
  "message": "Database not reachable"
}
```

## Notes

- All dates are in ISO 8601 format.
- Status values for funds: "Fundraising", "Investing", "Closed".
- Investor types: "Individual", "Institution", "Family Office".
- Use UUIDs for IDs as returned by POST responses.
