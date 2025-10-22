# Fund API

A RESTful API for managing funds, investors, and investments, built with Node.js, TypeScript, Express, and PostgreSQL.

## Prerequisites

- Node.js (v22 or later, I used the latest LTS version)
- Docker and Docker Compose
- npm

## Quick Start

1. **Clone the repository:**

   ```sh
   git clone <repository-url>
   cd fund-api
   ```

2. **Install dependencies:**

   ```sh
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory (or use the existing one):

   ```
   DATABASE_URL=postgresql://postgres:postgres@db:5432/funds_db
   PORT=3000
   ```

4. **Start the database and API:**

   ```sh
   docker-compose up -d
   ```

   This command starts PostgreSQL, creates the schema, and loads sample data automatically.

5. **Verify the API is running:**

   ```sh
   curl http://localhost:3000/health
   ```

   or use Postman

   You should see: `{"status":"ok","dbTime":"..."}`

6. **Run tests:**
   ```sh
   npm test
   ```

## API Endpoints

### Funds (4 endpoints)

- `GET /funds` - List all funds
- `GET /funds/:id` - Get a specific fund by ID
- `POST /funds` - Create a new fund
- `PUT /funds` - Update an existing fund

### Investors (2 endpoints)

- `GET /investors` - List all investors
- `POST /investors` - Create a new investor

### Investments (2 endpoints)

- `GET /funds/:fund_id/investments` - List investments for a fund
- `POST /funds/:fund_id/investments` - Create an investment to a fund

**For detailed API documentation with request/response examples, see:**

- [`documentation/funds.md`](documentation/funds.md) - Complete fund and investment endpoint specs
- [`documentation/investors.md`](documentation/investors.md) - Investor endpoint specs

## Sample Data

The database is automatically seeded with sample data:

- 3 investors (Individual, Institution, Family Office)
- 3 funds in different statuses (Fundraising, Investing, Closed)
- 3 investments linking investors to funds

See [`db/seed.sql`](db/seed.sql) for details.

## Development

### Running locally (without Docker)

If you prefer to run PostgreSQL separately:

```sh
# Start only the database
docker-compose up -d db

# Update DATABASE_URL in .env to point to localhost
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/funds_db

# Run the API locally
npm run dev
```

### Testing

```sh
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

Tests are integration tests that require the API to be running on `http://localhost:3000`.

### Reset Database

To reset the database and reload seed data:

```sh
docker-compose down
docker volume rm fund-api_pgdata
docker-compose up -d
```

## Design Decisions

### Database Design

- **Normalized lookup tables:** `investor_types` and `fund_statuses` ensure data consistency and make it easy to add new types/statuses
- **Foreign key constraints:** Enforce referential integrity at the database level
- **Cascade deletes:** Investments are deleted when a fund or investor is deleted
- **Restrict deletes:** Cannot delete investor types or fund statuses that are in use

### Architecture Choices

- **Prisma over raw SQL:** Type safety and better developer experience while maintaining full control
- **Zod for validation:** Runtime validation
- **Docker Compose:** Makes it trivial to run the entire stack locally with one command
- **Integration tests:** Test the full request/response cycle to ensure API contracts are correct

## Project Structure

```
fund-api/
├── db/
│   ├── schema.sql          # Database schema
│   └── seed.sql            # Sample data
├── documentation/
│   ├── funds.md            # Funds API documentation
│   └── investors.md        # Investors API documentation
├── prisma/
│   └── schema.prisma       # Prisma ORM schema
├── src/
│   ├── routes/
│   │   ├── funds.ts        # Fund endpoints
│   │   └── investors.ts    # Investor endpoints
│   ├── utils/
│   │   └── validation.ts   # Zod error formatting
│   └── server.ts           # Express app & server
├── test/
│   ├── fund.test.ts        # Fund integration tests
│   └── investors.test.ts   # Investor integration tests
├── docker-compose.yml      # Docker services
├── Dockerfile              # API container
└── README.md               # This file
```

## Notes

- The API runs on port 3000 by default (configurable via `PORT` env var)
- PostgreSQL runs on port 5432
- Dates use ISO 8601 format (YYYY-MM-DD)
- Email addresses must be unique across all investors
