import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  INITIAL_EMPLOYEES,
  INITIAL_INVOICES,
  INITIAL_RECEIPTS,
  INITIAL_SALARY_RECEIPTS,
  INITIAL_TASKS,
  INITIAL_EMAIL_LOGS
} from './mockData';

// Local storage keys
const STORAGE_KEYS = {
  EMPLOYEES: 'intelloft_erp_employees',
  INVOICES: 'intelloft_erp_invoices',
  RECEIPTS: 'intelloft_erp_receipts',
  SALARY_RECEIPTS: 'intelloft_erp_salary_receipts',
  TASKS: 'intelloft_erp_tasks',
  EMAIL_LOGS: 'intelloft_erp_email_logs'
};

// UUID & Table Sanitization Helpers
const isValidUUID = (val) => {
  if (!val || typeof val !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);
};

const ensureUUID = (val) => {
  return isValidUUID(val) ? val : crypto.randomUUID();
};

const sanitizeUUID = (val) => {
  return isValidUUID(val) ? val : null;
};

const sanitizeForTable = (data, allowedCols) => {
  const result = {};
  for (const col of allowedCols) {
    if (data[col] !== undefined) {
      result[col] = data[col];
    }
  }
  return result;
};

// Allowed Supabase Postgres Columns per Table
const INVOICE_COLS = [
  'id', 'invoice_number', 'client_name', 'client_email', 'client_phone',
  'client_company', 'client_address', 'client_gst', 'invoice_date', 'due_date',
  'status', 'currency', 'items', 'subtotal', 'tax_total', 'discount_total',
  'grand_total', 'notes', 'payment_terms', 'bank_details', 'created_at', 'updated_at'
];

const SALARY_COLS = [
  'id', 'receipt_number', 'employee_id', 'employee_name', 'employee_code',
  'department', 'designation', 'pay_month', 'pay_period_start', 'pay_period_end',
  'basic_salary', 'hra', 'conveyance', 'special_allowance', 'gross_earnings',
  'tds_tax', 'pf_deduction', 'unpaid_leave_deduction', 'total_deductions',
  'net_salary', 'payment_date', 'payment_status', 'payment_mode', 'notes', 'created_at'
];

const RECEIPT_COLS = [
  'id', 'receipt_number', 'invoice_id', 'invoice_number', 'client_name',
  'client_email', 'amount', 'payment_date', 'payment_method', 'transaction_id',
  'notes', 'created_at'
];

const EMPLOYEE_COLS = [
  'id', 'employee_code', 'full_name', 'email', 'phone', 'department',
  'designation', 'employment_type', 'joining_date', 'status', 'base_salary',
  'bank_name', 'account_no', 'ifsc_code', 'pan_number', 'avatar_url',
  'notes', 'created_at', 'updated_at'
];

const TASK_COLS = [
  'id', 'title', 'description', 'assigned_to', 'assigned_name', 'department',
  'priority', 'status', 'start_date', 'due_date', 'estimated_hours',
  'created_at', 'updated_at'
];

const EMAIL_LOG_COLS = [
  'id', 'recipient_email', 'recipient_name', 'subject', 'document_type',
  'document_id', 'document_number', 'status', 'body_preview', 'sent_at'
];

// Local storage helpers
const getLocal = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(val);
  } catch (e) {
    console.error('LocalStorage error:', e);
    return fallback;
  }
};

const setLocal = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
};

// Decorate employee record with aadhaar_number, upi_id & portal_password parsed from notes if needed
const enrichEmployeeRecord = (emp) => {
  if (!emp) return emp;
  let aadhaar = emp.aadhaar_number || '';
  if (!aadhaar && typeof emp.notes === 'string') {
    const match = emp.notes.match(/\[Aadhaar:\s*([^\]]+)\]/);
    if (match) aadhaar = match[1].trim();
  }
  let upi = emp.upi_id || '';
  if (!upi && typeof emp.notes === 'string') {
    const match = emp.notes.match(/\[UPI:\s*([^\]]+)\]/);
    if (match) upi = match[1].trim();
  }
  let portalPassword = emp.portal_password || '';
  if (!portalPassword && typeof emp.notes === 'string') {
    const match = emp.notes.match(/\[PortalPwd:\s*([^\]]+)\]/);
    if (match) portalPassword = match[1].trim();
  }
  return {
    ...emp,
    aadhaar_number: aadhaar,
    upi_id: upi,
    portal_password: portalPassword || 'Intelloft@2026'
  };
};

// Decorate salary record with tax_name, tax_percent, pan_number, and aadhaar parsed from notes
const enrichSalaryRecord = (sal) => {
  if (!sal) return sal;
  let taxName = sal.tax_name || 'Tax';
  let taxPercent = sal.tax_percent !== undefined ? sal.tax_percent : 10;
  let panNumber = sal.pan_number || '';
  let aadhaarNumber = sal.aadhaar_number || '';

  if (typeof sal.notes === 'string') {
    const taxMatch = sal.notes.match(/\[Tax:\s*([^(]+?)(?:\s*\((\d+(?:\.\d+)?)\%\))?\]/);
    if (taxMatch) {
      taxName = taxMatch[1].trim();
      if (taxMatch[2] !== undefined) taxPercent = Number(taxMatch[2]);
    }
    const panMatch = sal.notes.match(/\[PAN:\s*([^\]]+)\]/);
    if (panMatch) {
      panNumber = panMatch[1].trim();
    }
    const aadhMatch = sal.notes.match(/\[Aadhaar:\s*([^\]]+)\]/);
    if (aadhMatch) {
      aadhaarNumber = aadhMatch[1].trim();
    }
  }

  return {
    ...sal,
    tax_name: taxName,
    tax_percent: taxPercent,
    pan_number: panNumber,
    aadhaar_number: aadhaarNumber
  };
};

// Decorate invoice record with tax_name and tax_percent
const enrichInvoiceRecord = (inv) => {
  if (!inv) return inv;
  let taxName = inv.tax_name;
  let taxPercent = inv.tax_percent;

  if (!taxName && Array.isArray(inv.items) && inv.items.length > 0) {
    taxName = inv.items[0].tax_name;
    taxPercent = inv.items[0].tax_percent;
  }

  if (!taxName && typeof inv.notes === 'string') {
    const match = inv.notes.match(/\[Tax:\s*([^(]+?)(?:\s*\((\d+(?:\.\d+)?)\%\))?\]/);
    if (match) {
      taxName = match[1].trim();
      if (match[2] !== undefined) taxPercent = Number(match[2]);
    }
  }

  return {
    ...inv,
    tax_name: taxName || 'GST',
    tax_percent: taxPercent !== undefined ? taxPercent : 18
  };
};

export const dbService = {
  isSupabaseLive: () => isSupabaseConfigured(),

  // ==========================================
  // EMPLOYEES
  // ==========================================
  getEmployees: async () => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data.map(enrichEmployeeRecord);
      console.warn('Supabase getEmployees fell back to local:', error);
    }
    return getLocal(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES).map(enrichEmployeeRecord);
  },

  createEmployee: async (employee) => {
    const empId = ensureUUID(employee.id);
    const now = new Date().toISOString();

    let notesWithMeta = employee.notes || '';
    if (employee.aadhaar_number && !notesWithMeta.includes('[Aadhaar:')) {
      notesWithMeta = `[Aadhaar: ${employee.aadhaar_number}] ${notesWithMeta}`.trim();
    }
    if (employee.upi_id && !notesWithMeta.includes('[UPI:')) {
      notesWithMeta = `[UPI: ${employee.upi_id}] ${notesWithMeta}`.trim();
    }
    const pwd = employee.portal_password || 'Intelloft@2026';
    if (!notesWithMeta.includes('[PortalPwd:')) {
      notesWithMeta = `[PortalPwd: ${pwd}] ${notesWithMeta}`.trim();
    }

    const payload = sanitizeForTable({ ...employee, notes: notesWithMeta }, EMPLOYEE_COLS);
    payload.id = empId;
    payload.created_at = payload.created_at || now;
    payload.updated_at = now;
    payload.base_salary = Number(payload.base_salary || 0);

    let savedItem = enrichEmployeeRecord({ ...employee, ...payload, portal_password: pwd });

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('employees').insert(payload).select().single();
      if (!error && data) {
        savedItem = enrichEmployeeRecord({ ...employee, ...data, portal_password: pwd });
      } else {
        console.error('Supabase createEmployee error:', error);
      }
    }

    const current = getLocal(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
    setLocal(STORAGE_KEYS.EMPLOYEES, [savedItem, ...current.filter((e) => e.id !== savedItem.id)]);
    return savedItem;
  },

  updateEmployee: async (id, updates) => {
    let notesWithMeta = updates.notes !== undefined ? updates.notes : '';
    if (updates.aadhaar_number && !notesWithMeta.includes('[Aadhaar:')) {
      notesWithMeta = `[Aadhaar: ${updates.aadhaar_number}] ${notesWithMeta}`.trim();
    }
    if (updates.upi_id && !notesWithMeta.includes('[UPI:')) {
      notesWithMeta = `[UPI: ${updates.upi_id}] ${notesWithMeta}`.trim();
    }
    if (updates.portal_password) {
      if (notesWithMeta.includes('[PortalPwd:')) {
        notesWithMeta = notesWithMeta.replace(/\[PortalPwd:\s*[^\]]+\]/, `[PortalPwd: ${updates.portal_password}]`);
      } else {
        notesWithMeta = `[PortalPwd: ${updates.portal_password}] ${notesWithMeta}`.trim();
      }
    }

    const payload = sanitizeForTable({ ...updates, ...(notesWithMeta ? { notes: notesWithMeta } : {}) }, EMPLOYEE_COLS);
    payload.updated_at = new Date().toISOString();
    if (payload.base_salary !== undefined) payload.base_salary = Number(payload.base_salary);

    let savedItem = enrichEmployeeRecord({ ...updates, id, notes: notesWithMeta });

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('employees')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) savedItem = enrichEmployeeRecord({ ...updates, ...data });
      else console.error('Supabase updateEmployee error:', error);
    }

    const current = getLocal(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
    const updated = current.map((emp) => (emp.id === id ? { ...emp, ...savedItem } : emp));
    setLocal(STORAGE_KEYS.EMPLOYEES, updated);
    return savedItem;
  },

  updateEmployeePassword: async (employeeId, newPassword) => {
    return dbService.updateEmployee(employeeId, { portal_password: newPassword });
  },

  deleteEmployee: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('employees').delete().eq('id', id);
      if (error) console.error('Supabase deleteEmployee error:', error);
    }
    const current = getLocal(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
    setLocal(STORAGE_KEYS.EMPLOYEES, current.filter((emp) => emp.id !== id));
    return true;
  },

  // ==========================================
  // INVOICES (BILLS)
  // ==========================================
  getInvoices: async () => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .order('invoice_date', { ascending: false });
      if (!error && data) return data.map(enrichInvoiceRecord);
      console.warn('Supabase getInvoices fell back to local:', error);
    }
    return getLocal(STORAGE_KEYS.INVOICES, INITIAL_INVOICES).map(enrichInvoiceRecord);
  },

  getInvoiceById: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('invoices').select('*').eq('id', id).single();
      if (!error && data) return enrichInvoiceRecord(data);
    }
    const current = getLocal(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    const found = current.find((inv) => inv.id === id || inv.invoice_number === id);
    return found ? enrichInvoiceRecord(found) : null;
  },

  createInvoice: async (invoice) => {
    const invoiceId = ensureUUID(invoice.id);
    const now = new Date().toISOString();

    // Embed tax info into items and notes so it persists in Postgres without schema errors
    const taxName = invoice.tax_name || 'GST';
    const taxPercent = invoice.tax_percent !== undefined ? invoice.tax_percent : 18;
    const formattedItems = (invoice.items || []).map((it) => ({
      ...it,
      tax_name: taxName,
      tax_percent: it.tax_percent !== undefined ? it.tax_percent : taxPercent
    }));

    let notesWithTax = invoice.notes || '';
    if (!notesWithTax.includes('[Tax:')) {
      notesWithTax = `[Tax: ${taxName} (${taxPercent}%)] ${notesWithTax}`.trim();
    }

    const payload = sanitizeForTable(
      {
        ...invoice,
        items: formattedItems,
        notes: notesWithTax
      },
      INVOICE_COLS
    );

    payload.id = invoiceId;
    payload.created_at = payload.created_at || now;
    payload.updated_at = now;
    payload.subtotal = Number(payload.subtotal || 0);
    payload.tax_total = Number(payload.tax_total || 0);
    payload.discount_total = Number(payload.discount_total || 0);
    payload.grand_total = Number(payload.grand_total || 0);

    let savedItem = enrichInvoiceRecord({ ...invoice, ...payload });

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('invoices').insert(payload).select().single();
      if (!error && data) {
        savedItem = enrichInvoiceRecord({ ...invoice, ...data });
      } else {
        console.error('Supabase createInvoice error:', error);
      }
    }

    const current = getLocal(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    setLocal(STORAGE_KEYS.INVOICES, [savedItem, ...current.filter((i) => i.id !== savedItem.id)]);
    return savedItem;
  },

  updateInvoice: async (id, updates) => {
    const payload = sanitizeForTable(updates, INVOICE_COLS);
    payload.updated_at = new Date().toISOString();

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('invoices')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return enrichInvoiceRecord(data);
      console.error('Supabase updateInvoice error:', error);
    }

    const current = getLocal(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    const updated = current.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv));
    setLocal(STORAGE_KEYS.INVOICES, updated);
    return enrichInvoiceRecord(updated.find((i) => i.id === id));
  },

  deleteInvoice: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('invoices').delete().eq('id', id);
      if (error) console.error('Supabase deleteInvoice error:', error);
    }
    const current = getLocal(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
    setLocal(STORAGE_KEYS.INVOICES, current.filter((inv) => inv.id !== id));
    return true;
  },

  // ==========================================
  // RECEIPTS (PAYMENT RECEIPTS)
  // ==========================================
  getReceipts: async () => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('receipts')
        .select('*')
        .order('payment_date', { ascending: false });
      if (!error && data) return data;
      console.warn('Supabase getReceipts fell back to local:', error);
    }
    return getLocal(STORAGE_KEYS.RECEIPTS, INITIAL_RECEIPTS);
  },

  getReceiptById: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('receipts').select('*').eq('id', id).single();
      if (!error && data) return data;
    }
    const current = getLocal(STORAGE_KEYS.RECEIPTS, INITIAL_RECEIPTS);
    return current.find((r) => r.id === id || r.receipt_number === id) || null;
  },

  createReceipt: async (receipt) => {
    const receiptId = ensureUUID(receipt.id);
    const now = new Date().toISOString();

    const payload = sanitizeForTable(receipt, RECEIPT_COLS);
    payload.id = receiptId;
    payload.created_at = payload.created_at || now;
    payload.invoice_id = sanitizeUUID(payload.invoice_id);
    payload.amount = Number(payload.amount || 0);

    let savedItem = { ...receipt, ...payload };

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('receipts').insert(payload).select().single();
      if (!error && data) {
        savedItem = { ...receipt, ...data };
      } else {
        console.error('Supabase createReceipt error:', error);
      }
    }

    const current = getLocal(STORAGE_KEYS.RECEIPTS, INITIAL_RECEIPTS);
    setLocal(STORAGE_KEYS.RECEIPTS, [savedItem, ...current.filter((r) => r.id !== savedItem.id)]);

    if (payload.invoice_id) {
      try {
        await dbService.updateInvoice(payload.invoice_id, { status: 'paid' });
      } catch (err) {
        console.error('Auto-marking invoice as paid error:', err);
      }
    }

    return savedItem;
  },

  deleteReceipt: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('receipts').delete().eq('id', id);
      if (error) console.error('Supabase deleteReceipt error:', error);
    }
    const current = getLocal(STORAGE_KEYS.RECEIPTS, INITIAL_RECEIPTS);
    setLocal(STORAGE_KEYS.RECEIPTS, current.filter((r) => r.id !== id));
    return true;
  },

  // ==========================================
  // SALARY RECEIPTS (PAYSLIPS)
  // ==========================================
  getSalaryReceipts: async () => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('salary_receipts')
        .select('*')
        .order('payment_date', { ascending: false });
      if (!error && data) return data.map(enrichSalaryRecord);
      console.warn('Supabase getSalaryReceipts fell back to local:', error);
    }
    return getLocal(STORAGE_KEYS.SALARY_RECEIPTS, INITIAL_SALARY_RECEIPTS).map(enrichSalaryRecord);
  },

  getSalaryReceiptById: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('salary_receipts').select('*').eq('id', id).single();
      if (!error && data) return enrichSalaryRecord(data);
    }
    const current = getLocal(STORAGE_KEYS.SALARY_RECEIPTS, INITIAL_SALARY_RECEIPTS);
    const found = current.find((s) => s.id === id || s.receipt_number === id);
    return found ? enrichSalaryRecord(found) : null;
  },

  createSalaryReceipt: async (salaryReceipt) => {
    const salaryId = ensureUUID(salaryReceipt.id);
    const now = new Date().toISOString();

    const taxName = salaryReceipt.tax_name || 'Tax (TDS)';
    const taxPercent = salaryReceipt.tax_percent !== undefined ? salaryReceipt.tax_percent : 10;
    const panNumber = salaryReceipt.pan_number || '';
    const aadhaarNumber = salaryReceipt.aadhaar_number || '';

    let notesWithTax = salaryReceipt.notes || '';
    if (!notesWithTax.includes('[Tax:')) {
      notesWithTax = `[Tax: ${taxName} (${taxPercent}%)] ${notesWithTax}`.trim();
    }
    if (panNumber && !notesWithTax.includes('[PAN:')) {
      notesWithTax = `[PAN: ${panNumber}] ${notesWithTax}`.trim();
    }
    if (aadhaarNumber && !notesWithTax.includes('[Aadhaar:')) {
      notesWithTax = `[Aadhaar: ${aadhaarNumber}] ${notesWithTax}`.trim();
    }

    const payload = sanitizeForTable(
      {
        ...salaryReceipt,
        notes: notesWithTax
      },
      SALARY_COLS
    );

    payload.id = salaryId;
    payload.created_at = payload.created_at || now;
    payload.employee_id = sanitizeUUID(payload.employee_id);
    payload.basic_salary = Number(payload.basic_salary || 0);
    payload.hra = Number(payload.hra || 0);
    payload.conveyance = Number(payload.conveyance || 0);
    payload.special_allowance = Number(payload.special_allowance || 0);
    payload.gross_earnings = Number(payload.gross_earnings || payload.basic_salary || 0);
    payload.tds_tax = Number(payload.tds_tax || 0);
    payload.pf_deduction = Number(payload.pf_deduction || 0);
    payload.unpaid_leave_deduction = Number(payload.unpaid_leave_deduction || 0);
    payload.total_deductions = Number(payload.total_deductions || payload.tds_tax || 0);
    payload.net_salary = Number(payload.net_salary || (payload.gross_earnings - payload.total_deductions));

    let savedItem = enrichSalaryRecord({ ...salaryReceipt, ...payload });

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('salary_receipts').insert(payload).select().single();
      if (!error && data) {
        savedItem = enrichSalaryRecord({ ...salaryReceipt, ...data });
      } else {
        console.error('Supabase createSalaryReceipt error:', error);
      }
    }

    const current = getLocal(STORAGE_KEYS.SALARY_RECEIPTS, INITIAL_SALARY_RECEIPTS);
    setLocal(STORAGE_KEYS.SALARY_RECEIPTS, [savedItem, ...current.filter((s) => s.id !== savedItem.id)]);
    return savedItem;
  },

  deleteSalaryReceipt: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('salary_receipts').delete().eq('id', id);
      if (error) console.error('Supabase deleteSalaryReceipt error:', error);
    }
    const current = getLocal(STORAGE_KEYS.SALARY_RECEIPTS, INITIAL_SALARY_RECEIPTS);
    setLocal(STORAGE_KEYS.SALARY_RECEIPTS, current.filter((s) => s.id !== id));
    return true;
  },

  // ==========================================
  // TASKS
  // ==========================================
  getTasks: async () => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true });
      if (!error && data) return data;
      console.warn('Supabase getTasks fell back to local:', error);
    }
    return getLocal(STORAGE_KEYS.TASKS, INITIAL_TASKS);
  },

  createTask: async (task) => {
    const taskId = ensureUUID(task.id);
    const now = new Date().toISOString();

    const payload = sanitizeForTable(task, TASK_COLS);
    payload.id = taskId;
    payload.created_at = payload.created_at || now;
    payload.updated_at = now;
    payload.assigned_to = sanitizeUUID(payload.assigned_to);
    payload.estimated_hours = Number(payload.estimated_hours || 0);

    let savedItem = { ...task, ...payload };

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('tasks').insert(payload).select().single();
      if (!error && data) {
        savedItem = { ...task, ...data };
      } else {
        console.error('Supabase createTask error:', error);
      }
    }

    const current = getLocal(STORAGE_KEYS.TASKS, INITIAL_TASKS);
    setLocal(STORAGE_KEYS.TASKS, [savedItem, ...current.filter((t) => t.id !== savedItem.id)]);
    return savedItem;
  },

  updateTask: async (id, updates) => {
    const payload = sanitizeForTable(updates, TASK_COLS);
    payload.updated_at = new Date().toISOString();
    if (payload.assigned_to !== undefined) payload.assigned_to = sanitizeUUID(payload.assigned_to);
    if (payload.estimated_hours !== undefined) payload.estimated_hours = Number(payload.estimated_hours);

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('tasks')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data;
      console.error('Supabase updateTask error:', error);
    }

    const current = getLocal(STORAGE_KEYS.TASKS, INITIAL_TASKS);
    const updated = current.map((t) => (t.id === id ? { ...t, ...updates } : t));
    setLocal(STORAGE_KEYS.TASKS, updated);
    return updated.find((t) => t.id === id);
  },

  deleteTask: async (id) => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) console.error('Supabase deleteTask error:', error);
    }
    const current = getLocal(STORAGE_KEYS.TASKS, INITIAL_TASKS);
    setLocal(STORAGE_KEYS.TASKS, current.filter((t) => t.id !== id));
    return true;
  },

  // ==========================================
  // EMAIL LOGS & OUTBOX
  // ==========================================
  getEmailLogs: async () => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('email_logs')
        .select('*')
        .order('sent_at', { ascending: false });
      if (!error && data) return data;
      console.warn('Supabase getEmailLogs fell back to local:', error);
    }
    return getLocal(STORAGE_KEYS.EMAIL_LOGS, INITIAL_EMAIL_LOGS);
  },

  logEmail: async (emailEntry) => {
    const logId = ensureUUID(emailEntry.id);
    const now = new Date().toISOString();

    const payload = sanitizeForTable(emailEntry, EMAIL_LOG_COLS);
    payload.id = logId;
    payload.sent_at = payload.sent_at || now;
    payload.document_id = sanitizeUUID(payload.document_id);

    let savedItem = { ...emailEntry, ...payload };

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('email_logs').insert(payload).select().single();
      if (!error && data) {
        savedItem = { ...emailEntry, ...data };
      } else {
        console.error('Supabase logEmail error:', error);
      }
    }

    const current = getLocal(STORAGE_KEYS.EMAIL_LOGS, INITIAL_EMAIL_LOGS);
    setLocal(STORAGE_KEYS.EMAIL_LOGS, [savedItem, ...current.filter((l) => l.id !== savedItem.id)]);
    return savedItem;
  },

  // Purge demo records for a table
  deleteDemoRecords: async (tableKey) => {
    // 1. In Supabase
    if (isSupabaseConfigured() && supabase) {
      try {
        if (tableKey === 'invoices') {
          await supabase.from('invoices').delete().ilike('invoice_number', 'DEMO-%');
        } else if (tableKey === 'receipts') {
          await supabase.from('receipts').delete().ilike('receipt_number', 'DEMO-%');
        } else if (tableKey === 'salary_receipts') {
          await supabase.from('salary_receipts').delete().ilike('receipt_number', 'DEMO-%');
        } else if (tableKey === 'employees') {
          await supabase.from('employees').delete().ilike('employee_code', 'DEMO-%');
        } else if (tableKey === 'tasks') {
          await supabase.from('tasks').delete().ilike('title', '[Demo]%');
        }
      } catch (err) {
        console.warn('Error purging demo records from Supabase:', err);
      }
    }

    // 2. In LocalStorage
    const storageMap = {
      invoices: STORAGE_KEYS.INVOICES,
      receipts: STORAGE_KEYS.RECEIPTS,
      salary_receipts: STORAGE_KEYS.SALARY_RECEIPTS,
      employees: STORAGE_KEYS.EMPLOYEES,
      tasks: STORAGE_KEYS.TASKS
    };

    const sKey = storageMap[tableKey];
    if (sKey) {
      const items = getLocal(sKey, []);
      const kept = items.filter(
        (it) =>
          !it.is_demo &&
          !it.notes?.includes('[DEMO]') &&
          !it.description?.includes('[DEMO]') &&
          !it.invoice_number?.startsWith('DEMO-') &&
          !it.receipt_number?.startsWith('DEMO-') &&
          !it.employee_code?.startsWith('DEMO-') &&
          !it.title?.startsWith('[Demo]')
      );
      setLocal(sKey, kept);
    }
    return true;
  },

  // Reset to clean slate
  clearAllData: () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    return true;
  },

  // Official Stamp URL hosted on Supabase Storage
  getStampUrl: () => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://effoilnvihypdzvcunoe.supabase.co';
    return `${supabaseUrl}/storage/v1/object/public/company-assets/partner_stamp.png`;
  }
};

export const getSupabaseStampUrl = () => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://effoilnvihypdzvcunoe.supabase.co';
  return `${supabaseUrl}/storage/v1/object/public/company-assets/partner_stamp.png`;
};
