INSERT INTO investors (name, investor_type_id, email)
VALUES
  ('Alice Johnson', 1, 'alice@example.com'),
  ('Global Capital Partners', 2, 'info@gcp.com'),
  ('The Bennett Family Office', 3, 'contact@bennettfam.com');

INSERT INTO funds (name, vintage_year, target_size_usd, fund_status_id)
VALUES
  ('Titan Growth Fund I', 2020, 50000000, 2),     -- Investing
  ('Titan Tech Opportunities Fund', 2021, 75000000, 1), -- Fundraising
  ('Legacy Real Estate Fund', 2019, 100000000, 3); -- Closed

INSERT INTO investments (investor_id, fund_id, amount_usd, investment_date)
VALUES
  ((SELECT id FROM investors WHERE name = 'Alice Johnson'),
   (SELECT id FROM funds WHERE name = 'Titan Growth Fund I'),
   250000.00, '2023-03-01'),

  ((SELECT id FROM investors WHERE name = 'Global Capital Partners'),
   (SELECT id FROM funds WHERE name = 'Titan Tech Opportunities Fund'),
   1000000.00, '2023-07-15'),

  ((SELECT id FROM investors WHERE name = 'The Bennett Family Office'),
   (SELECT id FROM funds WHERE name = 'Legacy Real Estate Fund'),
   500000.00, '2022-11-20');
