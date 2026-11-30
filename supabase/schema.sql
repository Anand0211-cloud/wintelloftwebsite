-- ====================================================================
-- INTELLOFT ERP - SUPABASE DATABASE SCHEMA
-- Run this script in your Supabase SQL Editor (SQL Editor -> New Query -> Run)
-- ====================================================================

-- 1. Create employees table
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    department TEXT NOT NULL,
    designation TEXT NOT NULL,
    employment_type TEXT DEFAULT 'Full-time', -- Full-time, Part-time, Contract, Intern
    joining_date DATE DEFAULT CURRENT_DATE,
    status TEXT DEFAULT 'Active', -- Active, On Leave, Resigned
    base_salary NUMERIC(12, 2) DEFAULT 0,
    bank_name TEXT,
    account_no TEXT,
    ifsc_code TEXT,
    pan_number TEXT,
    avatar_url TEXT,
    portal_password TEXT DEFAULT 'Intelloft@2026', -- Login password for Employee Dashboard
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create invoices (bills) table
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number TEXT UNIQUE NOT NULL,
    client_name TEXT NOT NULL,
    client_email TEXT,
    client_phone TEXT,
    client_company TEXT,
    client_address TEXT,
    client_gst TEXT,
    invoice_date DATE DEFAULT CURRENT_DATE,
    due_date DATE DEFAULT (CURRENT_DATE + INTERVAL '15 days'),
    status TEXT DEFAULT 'pending', -- draft, pending, paid, overdue, cancelled
    currency TEXT DEFAULT 'INR', -- INR, USD, EUR, GBP
    items JSONB NOT NULL DEFAULT '[]'::jsonb, -- array of { id, description, qty, unit_price, tax_percent, amount }
    subtotal NUMERIC(12, 2) DEFAULT 0,
    tax_total NUMERIC(12, 2) DEFAULT 0,
    discount_total NUMERIC(12, 2) DEFAULT 0,
    grand_total NUMERIC(12, 2) DEFAULT 0,
    notes TEXT,
    payment_terms TEXT DEFAULT 'Payment due within 15 days of invoice date.',
    bank_details JSONB DEFAULT '{
      "bank_name": "HDFC Bank",
      "account_name": "Intelloft Consultancy Services",
      "account_no": "50200084729103",
      "ifsc_code": "HDFC0001248",
      "upi_id": "intelloft@hdfcbank"
    }'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create payment receipts table
CREATE TABLE IF NOT EXISTS receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number TEXT UNIQUE NOT NULL,
    invoice_id UUID REFERENCES invoices(id) ON DELETE SET NULL,
    invoice_number TEXT,
    client_name TEXT NOT NULL,
    client_email TEXT,
    amount NUMERIC(12, 2) NOT NULL,
    payment_date DATE DEFAULT CURRENT_DATE,
    payment_method TEXT DEFAULT 'Bank Transfer', -- Bank Transfer, UPI, Credit Card, Cash, Cheque
    transaction_id TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Create salary receipts (payslips) table
CREATE TABLE IF NOT EXISTS salary_receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number TEXT UNIQUE NOT NULL,
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    employee_name TEXT NOT NULL,
    employee_code TEXT,
    department TEXT,
    designation TEXT,
    pay_month TEXT NOT NULL, -- e.g. "October 2026"
    pay_period_start DATE,
    pay_period_end DATE,
    basic_salary NUMERIC(12, 2) DEFAULT 0,
    hra NUMERIC(12, 2) DEFAULT 0,
    conveyance NUMERIC(12, 2) DEFAULT 0,
    special_allowance NUMERIC(12, 2) DEFAULT 0,
    gross_earnings NUMERIC(12, 2) DEFAULT 0,
    tds_tax NUMERIC(12, 2) DEFAULT 0,
    pf_deduction NUMERIC(12, 2) DEFAULT 0,
    unpaid_leave_deduction NUMERIC(12, 2) DEFAULT 0,
    total_deductions NUMERIC(12, 2) DEFAULT 0,
    net_salary NUMERIC(12, 2) DEFAULT 0,
    payment_date DATE DEFAULT CURRENT_DATE,
    payment_status TEXT DEFAULT 'Paid', -- Paid, Pending
    payment_mode TEXT DEFAULT 'Direct Bank Transfer',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Create tasks table (daily, weekly, monthly views)
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    assigned_to UUID REFERENCES employees(id) ON DELETE SET NULL,
    assigned_name TEXT,
    department TEXT,
    priority TEXT DEFAULT 'medium', -- low, medium, high, urgent
    status TEXT DEFAULT 'todo', -- todo, in_progress, review, completed
    start_date DATE DEFAULT CURRENT_DATE,
    due_date DATE DEFAULT CURRENT_DATE,
    estimated_hours NUMERIC(5, 1) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Create email_logs table for dispatched emails
CREATE TABLE IF NOT EXISTS email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_email TEXT NOT NULL,
    recipient_name TEXT,
    subject TEXT NOT NULL,
    document_type TEXT NOT NULL, -- invoice, receipt, salary
    document_id UUID,
    document_number TEXT,
    status TEXT DEFAULT 'sent', -- sent, failed, simulated
    body_preview TEXT,
    sent_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Allow public access with Supabase anon key for your ERP application
-- ====================================================================

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon / authenticated keys
CREATE POLICY "Allow all on employees" ON employees FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on invoices" ON invoices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on receipts" ON receipts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on salary_receipts" ON salary_receipts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on tasks" ON tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on email_logs" ON email_logs FOR ALL USING (true) WITH CHECK (true);

-- ====================================================================
-- REALISTIC SEED DATA (For initial testing and instant preview)
-- ====================================================================

-- Insert Sample Employees
INSERT INTO employees (id, employee_code, full_name, email, phone, department, designation, employment_type, joining_date, status, base_salary, bank_name, account_no, ifsc_code, pan_number)
VALUES 
('11111111-1111-1111-1111-111111111111', 'EMP-001', 'Anand Tageja', 'anand@intelloft.com', '+91 98765 43210', 'Information & Technology', 'Lead System Architect', 'Full-time', '2023-01-15', 'Active', 125000.00, 'HDFC Bank', '50200012345678', 'HDFC0001248', 'ABCDE1234F'),
('22222222-2222-2222-2222-222222222222', 'EMP-002', 'Aarav Sharma', 'aarav@intelloft.com', '+91 98111 22334', 'Information & Technology', 'Senior Full Stack Developer', 'Full-time', '2023-06-01', 'Active', 95000.00, 'ICICI Bank', '001201509988', 'ICIC0000012', 'FGHIJ5678K'),
('33333333-3333-3333-3333-333333333333', 'EMP-003', 'Priya Kapoor', 'priya@intelloft.com', '+91 98222 33445', 'Marketing & Multimedia', 'Head of Digital Marketing', 'Full-time', '2023-08-15', 'Active', 85000.00, 'Axis Bank', '9190100456789', 'UTIB0000123', 'KLMNO9012P'),
('44444444-4444-4444-4444-444444444444', 'EMP-004', 'Rohan Mehta', 'rohan@intelloft.com', '+91 98333 44556', 'UI/UX & Design', 'Lead Product Designer', 'Full-time', '2024-02-01', 'Active', 80000.00, 'Kotak Mahindra', '7891234567', 'KKBK0000456', 'PQRST3456U'),
('55555555-5555-5555-5555-555555555555', 'EMP-005', 'Sneha Verma', 'sneha@intelloft.com', '+91 98444 55667', 'HR & Accounts', 'HR & Operations Manager', 'Full-time', '2024-04-10', 'Active', 70000.00, 'State Bank of India', '30987654321', 'SBIN0001234', 'UVWXY7890Z')
ON CONFLICT (id) DO NOTHING;

-- Insert Sample Invoices (Bills)
INSERT INTO invoices (id, invoice_number, client_name, client_email, client_phone, client_company, client_address, client_gst, invoice_date, due_date, status, currency, items, subtotal, tax_total, discount_total, grand_total, notes)
VALUES
('aaaa1111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'INV-2026-0001', 'Marcus Vance', 'marcus@econeoshield.com', '+1 (555) 234-5678', 'ECO NEO Shield Ltd', '742 Evergreen Terrace, London, UK', 'GB123456789', CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '5 days', 'paid', 'INR',
 '[
   {"id": "item-1", "description": "Custom Enterprise ERP Development - Milestone 1", "qty": 1, "unit_price": 180000, "tax_percent": 18, "amount": 180000},
   {"id": "item-2", "description": "AI Automated Workflow Integration & API Setup", "qty": 1, "unit_price": 45000, "tax_percent": 18, "amount": 45000}
 ]'::jsonb, 225000.00, 40500.00, 0.00, 265500.00, 'Milestone 1 completed successfully and approved.'),

('bbbb2222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'INV-2026-0002', 'Elena Rostova', 'elena@solarstadt-ulm.de', '+49 170 1234567', 'Solarstadt Ulm GmbH', 'Bahnhofstrasse 14, 89073 Ulm, Germany', 'DE987654321', CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE + INTERVAL '10 days', 'pending', 'INR',
 '[
   {"id": "item-1", "description": "High-Performance Next.js Web Platform Revamp", "qty": 1, "unit_price": 150000, "tax_percent": 18, "amount": 150000},
   {"id": "item-2", "description": "Quarterly SEO & Growth Marketing Campaign", "qty": 1, "unit_price": 50000, "tax_percent": 18, "amount": 50000}
 ]'::jsonb, 200000.00, 36000.00, 10000.00, 226000.00, 'Payment terms net 15 days.'),

('cccc3333-cccc-cccc-cccc-cccccccccccc', 'INV-2026-0003', 'Rajesh Singhania', 'rajesh@sakaindia.com', '+91 99887 76655', 'Saka India Industries', 'Phase 8 Industrial Area, Mohali, Punjab', '03AABCS1429B1Z2', CURRENT_DATE - INTERVAL '20 days', CURRENT_DATE - INTERVAL '5 days', 'overdue', 'INR',
 '[
   {"id": "item-1", "description": "E-Commerce Multi-Vendor Portal Development", "qty": 1, "unit_price": 95000, "tax_percent": 18, "amount": 95000}
 ]'::jsonb, 95000.00, 17100.00, 0.00, 112100.00, 'First reminder sent. Please expedite payment.')
ON CONFLICT (id) DO NOTHING;

-- Insert Sample Receipts
INSERT INTO receipts (id, receipt_number, invoice_id, invoice_number, client_name, client_email, amount, payment_date, payment_method, transaction_id, notes)
VALUES
('dddd1111-dddd-dddd-dddd-dddddddddddd', 'REC-2026-0001', 'aaaa1111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'INV-2026-0001', 'Marcus Vance (ECO NEO Shield)', 'marcus@econeoshield.com', 265500.00, CURRENT_DATE - INTERVAL '2 days', 'Bank Transfer', 'TXN-HDFC-994827103', 'Received full payment against Invoice INV-2026-0001. Thank you for your business!')
ON CONFLICT (id) DO NOTHING;

-- Insert Sample Salary Receipts (Payslips)
INSERT INTO salary_receipts (id, receipt_number, employee_id, employee_name, employee_code, department, designation, pay_month, pay_period_start, pay_period_end, basic_salary, hra, conveyance, special_allowance, gross_earnings, tds_tax, pf_deduction, unpaid_leave_deduction, total_deductions, net_salary, payment_date, payment_status, payment_mode, notes)
VALUES
('eeee1111-eeee-eeee-eeee-eeeeeeeeeeee', 'PAY-2026-0001', '11111111-1111-1111-1111-111111111111', 'Anand Tageja', 'EMP-001', 'Information & Technology', 'Lead System Architect', 'October 2026', '2026-10-01', '2026-10-31', 65000.00, 30000.00, 10000.00, 20000.00, 125000.00, 8000.00, 3600.00, 0.00, 11600.00, 113400.00, CURRENT_DATE, 'Paid', 'Direct Bank Transfer', 'Performance incentive included.'),
('eeee2222-eeee-eeee-eeee-eeeeeeeeeeee', 'PAY-2026-0002', '22222222-2222-2222-2222-222222222222', 'Aarav Sharma', 'EMP-002', 'Information & Technology', 'Senior Full Stack Developer', 'October 2026', '2026-10-01', '2026-10-31', 50000.00, 25000.00, 8000.00, 12000.00, 95000.00, 5000.00, 2800.00, 0.00, 7800.00, 87200.00, CURRENT_DATE, 'Paid', 'Direct Bank Transfer', 'Monthly salary processed.')
ON CONFLICT (id) DO NOTHING;

-- Insert Sample Tasks (Daily, Weekly, Monthly)
INSERT INTO tasks (id, title, description, assigned_to, assigned_name, department, priority, status, start_date, due_date, estimated_hours)
VALUES
('ffff1111-ffff-ffff-ffff-ffffffffffff', 'Deploy Supabase Database & Auth Edge Functions', 'Configure live Supabase connection with tables for billing, employees, and tasks.', '11111111-1111-1111-1111-111111111111', 'Anand Tageja', 'Information & Technology', 'urgent', 'in_progress', CURRENT_DATE, CURRENT_DATE, 4.0),
('ffff2222-ffff-ffff-ffff-ffffffffffff', 'Review Client Invoice INV-2026-0002 with Elena', 'Confirm deliverables for Next.js platform milestone and follow up on payment.', '33333333-3333-3333-3333-333333333333', 'Priya Kapoor', 'Marketing & Multimedia', 'high', 'todo', CURRENT_DATE, CURRENT_DATE + INTERVAL '2 days', 2.5),
('ffff3333-ffff-ffff-ffff-ffffffffffff', 'Design Executive PDF Templates for Payslips & Invoices', 'Ensure watermarked Intelloft styling, QR code, and print-ready A4 CSS.', '44444444-4444-4444-4444-444444444444', 'Rohan Mehta', 'UI/UX & Design', 'high', 'completed', CURRENT_DATE - INTERVAL '3 days', CURRENT_DATE - INTERVAL '1 day', 6.0),
('ffff4444-ffff-ffff-ffff-ffffffffffff', 'Prepare Month-End Financial Audit & Salary Records', 'Compile all payment receipts and salary payslips for October 2026 payroll.', '55555555-5555-5555-5555-555555555555', 'Sneha Verma', 'HR & Accounts', 'medium', 'in_progress', CURRENT_DATE - INTERVAL '1 day', CURRENT_DATE + INTERVAL '4 days', 8.0),
('ffff5555-ffff-ffff-ffff-ffffffffffff', 'Client Demo: E-Commerce Multi-Vendor Portal', 'Present updated dashboard and order management module to Saka India team.', '22222222-2222-2222-2222-222222222222', 'Aarav Sharma', 'Information & Technology', 'medium', 'todo', CURRENT_DATE + INTERVAL '3 days', CURRENT_DATE + INTERVAL '5 days', 3.0)
ON CONFLICT (id) DO NOTHING;

