CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE investor_types (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

INSERT INTO investor_types (name)
VALUES ('Individual'), ('Institution'), ('Family Office');

CREATE TABLE fund_statuses (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

INSERT INTO fund_statuses (name)
VALUES ('Fundraising'), ('Investing'), ('Closed');

CREATE TABLE investors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    investor_type_id INT NOT NULL REFERENCES investor_types(id) ON DELETE RESTRICT,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE funds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    vintage_year INT NOT NULL,
    target_size_usd DECIMAL(18,2),
    fund_status_id INT NOT NULL REFERENCES fund_statuses(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE investments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    investor_id UUID NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
    fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE CASCADE,
    amount_usd DECIMAL(18,2) NOT NULL,
    investment_date DATE NOT NULL
);
