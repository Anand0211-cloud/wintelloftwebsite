import React, { useState, useEffect } from 'react';
import { DollarSign, X, Check, Percent, TestTube, Calendar, CreditCard, Smartphone, Banknote, Building2, Lock } from 'lucide-react';
import { dbService } from '../../services/dbService';
import { SAMPLE_DEMO_DATA } from '../../utils/demoHelper';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

const CreateSalaryModal = ({ isOpen, onClose, onSuccess, initialEmployee = null }) => {
  if (!isOpen) return null;

  const now = new Date();
  const currentMonthName = now.toLocaleDateString('en-US', { month: 'long' });
  const currentYearNum = now.getFullYear();

  const defaultReceiptNumber = `PAY-${currentYearNum}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [employees, setEmployees] = useState([]);
  const [isDemo, setIsDemo] = useState(false);
  const [formData, setFormData] = useState({
    receipt_number: defaultReceiptNumber,
    employee_id: initialEmployee?.id || '',
    employee_name: initialEmployee?.full_name || '',
    employee_code: initialEmployee?.employee_code || '',
    department: initialEmployee?.department || '',
    designation: initialEmployee?.designation || '',
    pan_number: initialEmployee?.pan_number || '',
    aadhaar_number: initialEmployee?.aadhaar_number || '',
    pay_month: `${currentMonthName} ${currentYearNum}`,
    pay_period_start: new Date(Date.UTC(currentYearNum, now.getMonth(), 1)).toISOString().split('T')[0],
    pay_period_end: new Date(Date.UTC(currentYearNum, now.getMonth() + 1, 0)).toISOString().split('T')[0],
    basic_salary: initialEmployee?.base_salary ? Number(initialEmployee.base_salary) : 75000, // Compensation
    tax_name: 'TDS',
    tax_percent: 10,
    tds_tax: initialEmployee?.base_salary ? Math.round(Number(initialEmployee.base_salary) * 0.1) : 7500,
    payment_method_type: initialEmployee?.account_no ? 'bank' : 'gpay', // 'bank', 'gpay', 'cash', 'other_bank'
    upi_id: initialEmployee?.upi_id || '',
    bank_name: initialEmployee?.bank_name || 'HDFC Bank',
    account_no: initialEmployee?.account_no || '',
    ifsc_code: initialEmployee?.ifsc_code || '',
    custom_bank_details: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_status: 'Paid',
    payment_mode: 'Direct Bank Transfer',
    notes: 'Monthly compensation processed after tax deduction.'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dbService.getEmployees().then((list) => {
      setEmployees(list || []);
      if (initialEmployee && list) {
        handleEmployeeSelect(initialEmployee.id, list);
      } else if (!initialEmployee && list && list.length > 0) {
        handleEmployeeSelect(list[0].id, list);
      }
    });
  }, [initialEmployee]);

  const compensation = Number(formData.basic_salary || 0);
  const taxDeduction = Number(formData.tds_tax || 0);
  const netSalary = Math.max(0, compensation - taxDeduction);

  // Compute quick month shortcuts
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const currDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const quickMonths = [
    {
      label: 'Last Month',
      monthName: prevDate.toLocaleDateString('en-US', { month: 'long' }),
      year: prevDate.getFullYear(),
      value: `${prevDate.toLocaleDateString('en-US', { month: 'long' })} ${prevDate.getFullYear()}`
    },
    {
      label: 'This Month',
      monthName: currDate.toLocaleDateString('en-US', { month: 'long' }),
      year: currDate.getFullYear(),
      value: `${currDate.toLocaleDateString('en-US', { month: 'long' })} ${currDate.getFullYear()}`
    },
    {
      label: 'Next Month',
      monthName: nextDate.toLocaleDateString('en-US', { month: 'long' }),
      year: nextDate.getFullYear(),
      value: `${nextDate.toLocaleDateString('en-US', { month: 'long' })} ${nextDate.getFullYear()}`
    }
  ];

  // Parse currently selected month and year from pay_month string if possible
  const parsedParts = (formData.pay_month || '').split(' ');
  const currentSelectedMonth = MONTHS.includes(parsedParts[0]) ? parsedParts[0] : currentMonthName;
  const currentSelectedYear = YEARS.includes(Number(parsedParts[1])) ? Number(parsedParts[1]) : currentYearNum;

  const handleMonthYearChange = (monthName, yearNum) => {
    const monthIdx = MONTHS.indexOf(monthName);
    const y = Number(yearNum);
    const startDate = new Date(Date.UTC(y, monthIdx, 1)).toISOString().split('T')[0];
    const endDate = new Date(Date.UTC(y, monthIdx + 1, 0)).toISOString().split('T')[0];
    const periodStr = `${monthName} ${y}`;

    setFormData((prev) => ({
      ...prev,
      pay_month: periodStr,
      pay_period_start: startDate,
      pay_period_end: endDate
    }));
  };

  const handleEmployeeSelect = (empId, list = employees) => {
    const emp = list.find((e) => e.id === empId);
    if (emp) {
      const comp = Number(emp.base_salary || 50000);
      const taxRate = Number(formData.tax_percent || 10);
      const taxAmt = Math.round((comp * taxRate) / 100);

      const accMasked = emp.account_no ? (emp.account_no.length > 4 ? `••••${emp.account_no.slice(-4)}` : emp.account_no) : '';
      const bankSummary = emp.bank_name ? `Bank Transfer (${emp.bank_name}${accMasked ? ` - A/C: ${accMasked}` : ''}${emp.ifsc_code ? `, IFSC: ${emp.ifsc_code}` : ''})` : 'Direct Bank Transfer';

      setFormData((prev) => ({
        ...prev,
        employee_id: emp.id,
        employee_name: emp.full_name,
        employee_code: emp.employee_code,
        department: emp.department,
        designation: emp.designation,
        pan_number: emp.pan_number || '',
        aadhaar_number: emp.aadhaar_number || '',
        bank_name: emp.bank_name || 'HDFC Bank',
        account_no: emp.account_no || '',
        ifsc_code: emp.ifsc_code || '',
        upi_id: emp.upi_id || '',
        basic_salary: comp,
        tds_tax: taxAmt,
        payment_method_type: emp.account_no ? 'bank' : (emp.upi_id ? 'gpay' : prev.payment_method_type),
        payment_mode: bankSummary
      }));
    }
  };

  const handleCompensationChange = (val) => {
    const comp = Number(val || 0);
    const taxAmt = Math.round((comp * Number(formData.tax_percent || 0)) / 100);
    setFormData((prev) => ({
      ...prev,
      basic_salary: val,
      tds_tax: taxAmt
    }));
  };

  const applyTaxPreset = (taxName, percent) => {
    const taxAmt = Math.round((compensation * percent) / 100);
    setFormData((prev) => ({
      ...prev,
      tax_name: taxName,
      tax_percent: percent,
      tds_tax: taxAmt
    }));
  };

  const handleTaxPercentChange = (percent) => {
    const p = Number(percent);
    const taxAmt = Math.round((compensation * p) / 100);
    setFormData((prev) => ({
      ...prev,
      tax_percent: p,
      tds_tax: taxAmt
    }));
  };

  const handleToggleDemo = (checked) => {
    setIsDemo(checked);
    if (checked && !formData.receipt_number.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        receipt_number: `DEMO-${prev.receipt_number}`,
        notes: prev.notes.includes('[DEMO]') ? prev.notes : `[DEMO] ${prev.notes}`
      }));
    } else if (!checked && formData.receipt_number.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        receipt_number: prev.receipt_number.replace('DEMO-', ''),
        notes: prev.notes.replace('[DEMO] ', '')
      }));
    }
  };

  const handleAutoFillDemo = () => {
    const sample = SAMPLE_DEMO_DATA.salary(initialEmployee);
    setIsDemo(true);
    setFormData((prev) => ({
      ...prev,
      ...sample,
      pan_number: 'DEMOP1234Z',
      aadhaar_number: '9876 5432 1098',
      payment_method_type: 'gpay',
      upi_id: 'demo.developer@okaxis',
      payment_mode: 'Google Pay / UPI (ID: demo.developer@okaxis)'
    }));
  };

  const getComputedPaymentMode = () => {
    if (formData.payment_method_type === 'gpay') {
      const id = formData.upi_id ? formData.upi_id.trim() : '';
      return id ? `Google Pay / UPI (ID: ${id})` : 'Google Pay / UPI';
    }
    if (formData.payment_method_type === 'cash') {
      return 'Cash Payment';
    }
    if (formData.payment_method_type === 'other_bank') {
      return formData.custom_bank_details ? `Bank Transfer (${formData.custom_bank_details.trim()})` : 'Bank Transfer (Other Details)';
    }
    if (formData.payment_method_type === 'bank') {
      const accMasked = formData.account_no ? (formData.account_no.length > 4 ? `••••${formData.account_no.slice(-4)}` : formData.account_no) : '';
      const parts = [];
      if (formData.bank_name) parts.push(formData.bank_name);
      if (accMasked) parts.push(`A/C: ${accMasked}`);
      if (formData.ifsc_code) parts.push(`IFSC: ${formData.ifsc_code}`);
      return parts.length > 0 ? `Direct Bank Transfer (${parts.join(', ')})` : 'Direct Bank Transfer';
    }
    return formData.payment_mode || 'Direct Bank Transfer';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employee_name || !formData.pay_month) return;

    setIsSubmitting(true);
    try {
      const finalPaymentMode = getComputedPaymentMode();

      const finalRecNumber = isDemo && !formData.receipt_number.startsWith('DEMO-')
        ? `DEMO-${formData.receipt_number}`
        : formData.receipt_number;

      const finalNotes = isDemo && !formData.notes.includes('[DEMO]')
        ? `[DEMO] ${formData.notes}`
        : formData.notes;

      const created = await dbService.createSalaryReceipt({
        ...formData,
        receipt_number: finalRecNumber,
        notes: finalNotes,
        basic_salary: compensation,
        hra: 0,
        conveyance: 0,
        special_allowance: 0,
        gross_earnings: compensation,
        tds_tax: taxDeduction,
        tax_name: formData.tax_name || 'Tax',
        tax_percent: Number(formData.tax_percent || 0),
        pf_deduction: 0,
        unpaid_leave_deduction: 0,
        total_deductions: taxDeduction,
        net_salary: netSalary,
        payment_mode: finalPaymentMode,
        pan_number: formData.pan_number,
        aadhaar_number: formData.aadhaar_number
      });

      if (onSuccess) onSuccess(created);
      onClose();
    } catch (err) {
      alert(`Error saving salary slip: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="icon-badge">
              <DollarSign size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Generate Salary Slip / Receipt</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Direct compensation and statutory tax calculation (no complex allowances or PF)
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {/* Demo Toggle Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: isDemo ? 'rgba(234, 179, 8, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              border: isDemo ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid var(--border-color)',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '18px',
              transition: 'all 0.2s'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: isDemo ? '#eab308' : 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={isDemo}
                onChange={(e) => handleToggleDemo(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#eab308', cursor: 'pointer' }}
              />
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TestTube size={15} /> Set as Test / Demo Payslip (Kept separate from official payroll)
              </span>
            </label>

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '3px 8px', fontSize: '11px', borderColor: '#eab308', color: '#eab308' }}
              onClick={handleAutoFillDemo}
            >
              ⚡ Auto-Fill Demo
            </button>
          </div>

          {/* Row 1: Employee Select, Payslip Number & Pay Period */}
          <div className="form-grid-3" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="erp-label">Select Employee *</label>
              <select
                className="erp-input"
                value={formData.employee_id}
                onChange={(e) => handleEmployeeSelect(e.target.value)}
              >
                {employees.length === 0 ? (
                  <option value="">No employees found (Add in Employees page first)</option>
                ) : (
                  employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.employee_code}) - {emp.department}
                    </option>
                  ))
                )}
              </select>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                {formData.employee_code ? `ID: ${formData.employee_code} · ${formData.department || ''}` : 'Select team member'}
              </div>
            </div>

            <div className="form-group">
              <label className="erp-label">Payslip Number *</label>
              <input
                type="text"
                required
                className="erp-input"
                value={formData.receipt_number}
                onChange={(e) => setFormData({ ...formData, receipt_number: e.target.value })}
              />
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                Official voucher reference
              </div>
            </div>

            <div className="form-group">
              <label className="erp-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Calendar size={13} color="var(--color-accent)" /> Pay Period *
                </span>
                <span style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 600 }}>
                  {formData.pay_month}
                </span>
              </label>

              {/* Single unified Month & Year Select */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '8px' }}>
                <select
                  className="erp-input"
                  value={currentSelectedMonth}
                  onChange={(e) => handleMonthYearChange(e.target.value, currentSelectedYear)}
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <select
                  className="erp-input"
                  value={currentSelectedYear}
                  onChange={(e) => handleMonthYearChange(currentSelectedMonth, e.target.value)}
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              {/* Quick Preset Buttons */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '6px' }}>
                <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)' }}>Presets:</span>
                {quickMonths.map((qm) => (
                  <button
                    key={qm.value}
                    type="button"
                    style={{
                      background: formData.pay_month === qm.value ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.05)',
                      color: formData.pay_month === qm.value ? '#fff' : 'var(--text-secondary)',
                      border: formData.pay_month === qm.value ? '1px solid var(--color-accent)' : '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '2px 7px',
                      fontSize: '10.5px',
                      fontWeight: 500,
                      cursor: 'pointer'
                    }}
                    onClick={() => handleMonthYearChange(qm.monthName, qm.year)}
                  >
                    {qm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: Employee Statutory Identification (Fetched from Employee Profile - Non-editable) */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '18px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: 700, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Lock size={12} color="var(--color-accent)" /> Statutory Identification (Fetched from Employee Profile)
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Locked · Modifiable in Employee HR
              </span>
            </div>

            <div className="form-grid-3">
              <div>
                <label className="erp-label" style={{ fontSize: '11px', marginBottom: '4px' }}>PAN Card Number</label>
                <div
                  className="erp-input"
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    borderColor: formData.pan_number ? 'rgba(20, 158, 209, 0.3)' : 'var(--border-color)',
                    color: formData.pan_number ? 'var(--color-accent)' : '#94a3b8',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'default',
                    userSelect: 'none'
                  }}
                >
                  {formData.pan_number || '— (Not Added in HR)'}
                </div>
              </div>

              <div>
                <label className="erp-label" style={{ fontSize: '11px', marginBottom: '4px' }}>Aadhaar Card Number</label>
                <div
                  className="erp-input"
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    borderColor: 'var(--border-color)',
                    color: formData.aadhaar_number ? 'var(--text-primary)' : '#94a3b8',
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'default',
                    userSelect: 'none'
                  }}
                >
                  {formData.aadhaar_number || '— (Not Added in HR)'}
                </div>
              </div>

              <div>
                <label className="erp-label" style={{ fontSize: '11px', marginBottom: '4px' }}>Designation & Department</label>
                <div
                  className="erp-input"
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-secondary)',
                    fontSize: '12.5px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'default',
                    userSelect: 'none'
                  }}
                  title={`${formData.designation || 'Staff'} · ${formData.department || 'Intelloft'}`}
                >
                  {formData.designation || 'Staff'} · {formData.department || 'Intelloft'}
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Clean Compensation & Tax Dual Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            {/* Compensation Box */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ margin: '0 0 14px 0', fontSize: '14px', fontWeight: 700, color: 'var(--color-accent)' }}>
                  Employee Compensation (₹)
                </h4>
                
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label className="erp-label">Monthly Compensation / Base Pay (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="erp-input"
                    style={{ fontSize: '16px', fontWeight: 700 }}
                    value={formData.basic_salary}
                    onChange={(e) => handleCompensationChange(e.target.value)}
                  />
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    Direct monthly compensation without complex allowances.
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Total Compensation:</span>
                <span style={{ fontSize: '17px', fontWeight: 800, color: 'var(--color-accent)' }}>
                  ₹{compensation.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Tax Deduction Box */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#f87171' }}>
                    Tax Deduction (₹)
                  </h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Quick Presets</span>
                </div>
                
                {/* Quick Presets in Dedicated Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '14px' }}>
                  {[
                    { name: 'TDS', rate: 10, label: 'TDS (10%)' },
                    { name: 'GST', rate: 18, label: 'GST (18%)' },
                    { name: 'Income Tax', rate: 10, label: 'Income Tax' },
                    { name: 'No Tax', rate: 0, label: '0%' }
                  ].map((p) => {
                    const isSelected = formData.tax_name === p.name && Number(formData.tax_percent) === Number(p.rate);
                    return (
                      <button
                        key={p.label}
                        type="button"
                        style={{
                          background: isSelected ? 'rgba(248, 113, 113, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                          border: isSelected ? '1.5px solid #f87171' : '1px solid var(--border-color)',
                          color: isSelected ? '#f87171' : 'var(--text-secondary)',
                          padding: '6px 4px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.15s ease'
                        }}
                        onClick={() => applyTaxPreset(p.name, p.rate)}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tax Name & % Rate */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '10px', marginBottom: '10px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="erp-label">Tax Name / Label</label>
                    <input
                      type="text"
                      placeholder="e.g. TDS, Income Tax"
                      className="erp-input"
                      value={formData.tax_name}
                      onChange={(e) => setFormData({ ...formData, tax_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="erp-label">Tax Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      className="erp-input"
                      value={formData.tax_percent}
                      onChange={(e) => handleTaxPercentChange(e.target.value)}
                    />
                  </div>
                </div>

                {/* Computed Tax Amount */}
                <div className="form-group" style={{ marginBottom: 0, marginTop: '10px' }}>
                  <label className="erp-label">
                    Tax Withholding Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="erp-input"
                    value={formData.tds_tax}
                    onChange={(e) => setFormData({ ...formData, tds_tax: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#f87171' }}>Total Tax:</span>
                <span style={{ fontSize: '17px', fontWeight: 800, color: '#f87171' }}>
                  -₹{taxDeduction.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Net Salary Highlight */}
          <div
            style={{
              background: 'rgba(20, 158, 209, 0.08)',
              border: '1px solid rgba(20, 158, 209, 0.25)',
              padding: '16px 20px',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}
          >
            <div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Net In-Hand Salary</span>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Compensation (₹{compensation.toLocaleString('en-IN')}) minus {formData.tax_name || 'Tax'} (₹{taxDeduction.toLocaleString('en-IN')})
              </div>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--color-accent)' }}>
              ₹{netSalary.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Disbursement & Payment Method Selector */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '18px',
              marginBottom: '20px'
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CreditCard size={15} color="var(--color-accent)" /> Payment Method (Printed on Payslip)
              </h4>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Select how this salary is disbursed. The chosen method and its reference details will appear on the payslip.
              </div>
            </div>

            {/* 4 Method Selector Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginBottom: '16px' }}>
              {[
                { id: 'bank', label: 'Bank Details', icon: Building2, desc: 'Direct NEFT / RTGS' },
                { id: 'gpay', label: 'Google Pay / UPI', icon: Smartphone, desc: 'UPI ID / Mobile' },
                { id: 'cash', label: 'Cash Payment', icon: Banknote, desc: 'Cash Voucher' },
                { id: 'other_bank', label: 'Other Bank Details', icon: CreditCard, desc: 'Custom Bank Info' }
              ].map((m) => {
                const Icon = m.icon;
                const active = formData.payment_method_type === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    style={{
                      background: active ? 'rgba(20, 158, 209, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                      border: active ? '1.5px solid var(--color-accent)' : '1px solid var(--border-color)',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      transition: 'all 0.15s ease'
                    }}
                    onClick={() => setFormData({ ...formData, payment_method_type: m.id })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: active ? 'var(--color-accent)' : 'var(--text-primary)', fontWeight: 600, fontSize: '12.5px' }}>
                      <Icon size={14} />
                      {m.label}
                    </div>
                    <div style={{ fontSize: '10.5px', color: active ? 'var(--color-accent)' : 'var(--text-secondary)' }}>
                      {m.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Contextual Input Fields */}
            {formData.payment_method_type === 'gpay' && (
              <div style={{ background: 'rgba(20, 158, 209, 0.04)', border: '1px dashed rgba(20, 158, 209, 0.3)', borderRadius: '6px', padding: '14px', marginBottom: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="erp-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Smartphone size={13} color="var(--color-accent)" />
                    Google Pay / UPI ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. employee@okaxis or 9837732229@upi"
                    className="erp-input"
                    value={formData.upi_id || ''}
                    onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                  />
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Enter employee's Google Pay ID, PhonePe ID, or UPI VPA to be printed on payslip.
                  </div>
                </div>
              </div>
            )}

            {formData.payment_method_type === 'bank' && (
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed var(--border-color)', borderRadius: '6px', padding: '14px', marginBottom: '16px' }}>
                <div className="form-grid-3" style={{ marginBottom: 0 }}>
                  <div className="form-group">
                    <label className="erp-label">Bank Name</label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC Bank, ICICI Bank"
                      className="erp-input"
                      value={formData.bank_name || ''}
                      onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="erp-label">Account Number</label>
                    <input
                      type="text"
                      placeholder="50200012345678"
                      className="erp-input"
                      value={formData.account_no || ''}
                      onChange={(e) => setFormData({ ...formData, account_no: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="erp-label">IFSC Code</label>
                    <input
                      type="text"
                      placeholder="HDFC0001248"
                      className="erp-input"
                      style={{ textTransform: 'uppercase' }}
                      value={formData.ifsc_code || ''}
                      onChange={(e) => setFormData({ ...formData, ifsc_code: e.target.value.toUpperCase() })}
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.payment_method_type === 'cash' && (
              <div style={{ background: 'rgba(34, 197, 94, 0.05)', border: '1px dashed rgba(34, 197, 94, 0.3)', borderRadius: '6px', padding: '12px 14px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Banknote size={16} color="#4ade80" />
                <span style={{ fontSize: '12px', color: '#86efac' }}>
                  Cash payment will be marked as disbursed against physical salary voucher.
                </span>
              </div>
            )}

            {formData.payment_method_type === 'other_bank' && (
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed var(--border-color)', borderRadius: '6px', padding: '14px', marginBottom: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="erp-label">Custom Bank / Payment Transfer Details</label>
                  <input
                    type="text"
                    placeholder="e.g. State Bank of India - A/C: 012900018281, IFSC: PUNB0012900"
                    className="erp-input"
                    value={formData.custom_bank_details || ''}
                    onChange={(e) => setFormData({ ...formData, custom_bank_details: e.target.value })}
                  />
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Enter any alternative bank account, branch or payment instructions to print on the payslip.
                  </div>
                </div>
              </div>
            )}

            {/* Payment Date & Status */}
            <div className="form-grid-2" style={{ marginBottom: '14px' }}>
              <div className="form-group">
                <label className="erp-label">Payment Date</label>
                <input
                  type="date"
                  className="erp-input"
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="erp-label">Payment Status</label>
                <select
                  className="erp-input"
                  value={formData.payment_status}
                  onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            {/* Live Payslip Print Preview Banner */}
            <div
              style={{
                background: 'rgba(20, 158, 209, 0.08)',
                border: '1px solid rgba(20, 158, 209, 0.25)',
                borderRadius: '6px',
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                  Payslip Payment Method:
                </span>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--color-accent)' }}>
                  {getComputedPaymentMode()}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                PAN: <strong style={{ fontFamily: 'monospace', color: formData.pan_number ? 'var(--text-primary)' : '#94a3b8' }}>{formData.pan_number || 'Not Set'}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : <><Check size={14} /> {isDemo ? 'Save Demo Payslip' : 'Generate Payslip'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSalaryModal;
