# Fund API

A RESTful API for managing funds, investors, and investments, built with Node.js, TypeScript, Express, and PostgreSQL.

## Prerequisites

- Node.js (v22 or later, I used the latest LTS version)
- Docker and Docker Compose
- npm

## Setup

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
   Create a [`.env`](.env) file in the root directory:

   ```
   DATABASE_URL=postgresql://postgres:postgres@db:5432/funds_db
   PORT=3000
   ```

4. **Start the database and API:**
   ```sh
   docker-compose up -d
   ```
   This starts PostgreSQL and loads the schema/seed data.

## API Endpoints

### Funds

- `GET /funds` - List all funds
- `POST /funds` - Create a new fund
- `PUT /funds` - Update an existing fund

### Investors

- `GET /investors` - List all investors
- `POST /investors` - Create a new investor

### Investments

- `GET /funds/{fund_id}/investments` - List investments for a fund
- `POST /funds/{fund_id}/investments` - Create an investment

See code comments or Postman for detailed request/response formats.

## Reset everything

```
docker-compose down
docker volume rm fund-api_pgdata
docker-compose up -d
```

## Thoughts

- Initially used pure sql but using prisma now
