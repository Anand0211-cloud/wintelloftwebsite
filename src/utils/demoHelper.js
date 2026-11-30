/**
 * Utilities & Sample Data for Demo / Test Mode
 */

export const isDemoRecord = (item) => {
  if (!item) return false;
  if (item.is_demo === true) return true;
  if (typeof item.notes === 'string' && item.notes.includes('[DEMO]')) return true;
  if (typeof item.description === 'string' && item.description.includes('[DEMO]')) return true;
  if (typeof item.invoice_number === 'string' && item.invoice_number.startsWith('DEMO-')) return true;
  if (typeof item.receipt_number === 'string' && item.receipt_number.startsWith('DEMO-')) return true;
  if (typeof item.employee_code === 'string' && item.employee_code.startsWith('DEMO-')) return true;
  return false;
};

export const stripDemoTag = (text) => {
  if (!text) return '';
  return text.replace(/\[DEMO\]\s*/g, '').trim();
};

export const SAMPLE_DEMO_DATA = {
  invoice: () => ({
    invoice_number: `DEMO-INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    client_name: 'Acme Global Innovations (Demo Client)',
    client_company: 'Acme Technologies Ltd',
    client_email: 'finance@acmedemo.com',
    client_phone: '+91 98888 77777',
    client_address: 'Level 4, Cyber City Phase 2, Gurugram',
    client_gst: 'AAACA1234A',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    status: 'pending',
    currency: 'INR',
    tax_name: 'No Tax',
    tax_percent: 0,
    notes: 'Payment amount is mutually agreed between both parties. Please remit payment via bank transfer.',
    payment_terms: 'Demo payment terms: Net 15 days.',
    items: [
      { id: 'item-demo-1', description: 'Enterprise Web Application UI/UX Redesign', qty: 1, unit_price: 85000, tax_percent: 0 },
      { id: 'item-demo-2', description: 'Custom API Gateway & Cloud Synchronization', qty: 1, unit_price: 45000, tax_percent: 0 }
    ]
  }),

  receipt: (invoice = null) => ({
    receipt_number: `DEMO-REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    invoice_id: invoice?.id || '',
    invoice_number: invoice?.invoice_number || 'DEMO-INV-REF',
    client_name: invoice?.client_name || 'Acme Global Innovations (Demo Client)',
    client_email: invoice?.client_email || 'finance@acmedemo.com',
    amount: invoice?.grand_total || 153400,
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'Bank Transfer',
    transaction_id: `DEMO-TXN-${Math.floor(100000000 + Math.random() * 900000000)}`,
    notes: '[DEMO] Sample payment receipt for workflow testing.'
  }),

  employee: () => {
    const names = [
      { name: 'Vikram Malhotra', role: 'Senior React Developer', dept: 'Information & Technology', sal: 90000 },
      { name: 'Aanya Sen', role: 'Growth Marketing Strategist', dept: 'Marketing & Multimedia', sal: 75000 },
      { name: 'Kabir Oberoi', role: 'UI/UX Visual Designer', dept: 'UI/UX & Design', sal: 70000 }
    ];
    const pick = names[Math.floor(Math.random() * names.length)];
    const code = `DEMO-EMP-${Math.floor(100 + Math.random() * 900)}`;

    return {
      employee_code: code,
      full_name: `${pick.name} (Demo)`,
      email: `${pick.name.toLowerCase().replace(' ', '.')}@demointelloft.com`,
      phone: '+91 99999 11111',
      department: pick.dept,
      designation: pick.role,
      employment_type: 'Full-time',
      joining_date: new Date().toISOString().split('T')[0],
      status: 'Active',
      base_salary: pick.sal,
      bank_name: 'HDFC Bank (Demo)',
      account_no: '50200099887766',
      ifsc_code: 'HDFC0001248',
      pan_number: 'DEMOP1234Z',
      aadhaar_number: '9876 5432 1098',
      upi_id: `${pick.name.toLowerCase().replace(' ', '')}@okaxis`,
      portal_password: 'Demo@123',
      notes: '[DEMO] Test employee profile for payroll and task demonstration.'
    };
  },

  salary: (employee = null) => {
    const comp = employee?.base_salary || 80000;
    const taxAmt = Math.round(comp * 0.1);

    return {
      receipt_number: `DEMO-PAY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      employee_id: employee?.id || '',
      employee_name: employee?.full_name || 'Vikram Malhotra (Demo)',
      employee_code: employee?.employee_code || 'DEMO-EMP-001',
      department: employee?.department || 'Information & Technology',
      designation: employee?.designation || 'Senior React Developer',
      pan_number: employee?.pan_number || 'DEMOP1234Z',
      aadhaar_number: employee?.aadhaar_number || '9876 5432 1098',
      pay_month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      basic_salary: comp,
      hra: 0,
      conveyance: 0,
      special_allowance: 0,
      gross_earnings: comp,
      tax_name: 'TDS',
      tax_percent: 10,
      tds_tax: taxAmt,
      pf_name: '',
      pf_deduction: 0,
      unpaid_leave_deduction: 0,
      total_deductions: taxAmt,
      net_salary: comp - taxAmt,
      payment_date: new Date().toISOString().split('T')[0],
      payment_status: 'Paid',
      payment_mode: 'Google Pay / UPI (ID: demo.developer@okaxis)',
      notes: '[DEMO] Sample monthly compensation and tax payslip.'
    };
  },

  task: (employee = null) => ({
    title: '[Demo] Conduct Quarterly Security & Database Audit',
    description: '[DEMO] Sample operational task to test calendar, weekly and daily scheduling workflows.',
    assigned_to: employee?.id || '',
    assigned_name: employee?.full_name || 'Vikram Malhotra (Demo)',
    department: employee?.department || 'Information & Technology',
    priority: 'high',
    status: 'in_progress',
    start_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    estimated_hours: 4.5
  })
};

