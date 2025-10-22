# Investors API Documentation

This document outlines the RESTful API endpoints for managing investors.

## Endpoints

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

## Notes

- Investor types: "Individual", "Institution", "Family Office".
- Use UUIDs for IDs as returned by POST responses.
