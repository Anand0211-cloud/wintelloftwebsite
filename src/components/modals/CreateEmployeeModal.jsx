import React, { useState } from 'react';
import { UserPlus, X, Check, TestTube, Key, Eye, EyeOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { dbService } from '../../services/dbService';
import { SAMPLE_DEMO_DATA } from '../../utils/demoHelper';

const CreateEmployeeModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  if (!isOpen) return null;

  const isEdit = Boolean(initialData?.id);

  const [isDemo, setIsDemo] = useState(
    Boolean(initialData?.notes?.includes('[DEMO]') || initialData?.employee_code?.startsWith('DEMO-'))
  );

  const [formData, setFormData] = useState({
    employee_code: initialData?.employee_code || `EMP-${Math.floor(100 + Math.random() * 900)}`,
    full_name: initialData?.full_name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    department: initialData?.department || 'Information & Technology',
    designation: initialData?.designation || '',
    employment_type: initialData?.employment_type || 'Full-time',
    joining_date: initialData?.joining_date || new Date().toISOString().split('T')[0],
    status: initialData?.status || 'Active',
    base_salary: initialData?.base_salary || 75000,
    bank_name: initialData?.bank_name || 'HDFC Bank',
    account_no: initialData?.account_no || '',
    ifsc_code: initialData?.ifsc_code || '',
    pan_number: initialData?.pan_number || '',
    aadhaar_number: initialData?.aadhaar_number || '',
    upi_id: initialData?.upi_id || '',
    portal_password: initialData?.portal_password || 'Intelloft@2026',
    notes: initialData?.notes || ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
    let pwd = 'Int-';
    for (let i = 0; i < 6; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, portal_password: pwd }));
  };

  const handleToggleDemo = (checked) => {
    setIsDemo(checked);
    if (checked && !formData.employee_code.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        employee_code: `DEMO-${prev.employee_code}`,
        notes: prev.notes.includes('[DEMO]') ? prev.notes : `[DEMO] ${prev.notes}`
      }));
    } else if (!checked && formData.employee_code.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        employee_code: prev.employee_code.replace('DEMO-', ''),
        notes: prev.notes.replace('[DEMO] ', '')
      }));
    }
  };

  const handleAutoFillDemo = () => {
    const sample = SAMPLE_DEMO_DATA.employee();
    setIsDemo(true);
    setFormData(sample);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email) return;

    setIsSubmitting(true);
    try {
      const finalCode = isDemo && !formData.employee_code.startsWith('DEMO-')
        ? `DEMO-${formData.employee_code}`
        : formData.employee_code;

      const finalNotes = isDemo && !formData.notes.includes('[DEMO]')
        ? `[DEMO] ${formData.notes}`
        : formData.notes;

      let saved;
      if (isEdit) {
        saved = await dbService.updateEmployee(initialData.id, {
          ...formData,
          employee_code: finalCode,
          notes: finalNotes,
          base_salary: Number(formData.base_salary)
        });
      } else {
        saved = await dbService.createEmployee({
          ...formData,
          employee_code: finalCode,
          notes: finalNotes,
          base_salary: Number(formData.base_salary)
        });
      }
      if (onSuccess) onSuccess(saved);
      onClose();
    } catch (err) {
      alert(`Error saving employee: ${err.message}`);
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
              <UserPlus size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                {isEdit ? 'Edit Employee Profile' : 'Add New Employee'}
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                {isEdit ? 'Update employee records, salary and banking details' : 'Register employee in Intelloft HR database'}
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {/* Demo Toggle Bar */}
          {!isEdit && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: isDemo ? 'rgba(234, 179, 8, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                border: isDemo ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '10px 14px',
                marginBottom: '18px'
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
                  <TestTube size={15} /> Set as Test / Demo Employee (Separate from actual staff)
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
          )}

          {/* Row 1: ID, Name, Email */}
          <div className="form-grid-3" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="erp-label">Employee Code *</label>
              <input
                type="text"
                required
                className="erp-input"
                value={formData.employee_code}
                onChange={(e) => setFormData({ ...formData, employee_code: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Anand Tageja"
                className="erp-input"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Company Email *</label>
              <input
                type="email"
                required
                placeholder="name@intelloft.com"
                className="erp-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          {/* Row 2: Phone, Department, Designation */}
          <div className="form-grid-3" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="erp-label">Contact Phone</label>
              <input
                type="text"
                placeholder="+91 98765 43210"
                className="erp-input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Department *</label>
              <select
                className="erp-input"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                <option value="Information & Technology">Information & Technology</option>
                <option value="Marketing & Multimedia">Marketing & Multimedia</option>
                <option value="UI/UX & Design">UI/UX & Design</option>
                <option value="HR & Accounts">HR & Accounts</option>
                <option value="Management & Operations">Management & Operations</option>
              </select>
            </div>
            <div className="form-group">
              <label className="erp-label">Designation / Role *</label>
              <input
                type="text"
                required
                placeholder="Senior Full Stack Engineer"
                className="erp-input"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              />
            </div>
          </div>

          {/* Row 3: Employment type, Joining date, Status, Monthly Salary */}
          <div className="form-grid-4" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="erp-label">Employment Type</label>
              <select
                className="erp-input"
                value={formData.employment_type}
                onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>
            <div className="form-group">
              <label className="erp-label">Joining Date</label>
              <input
                type="date"
                className="erp-input"
                value={formData.joining_date}
                onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Status</label>
              <select
                className="erp-input"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Resigned">Resigned</option>
              </select>
            </div>
            <div className="form-group">
              <label className="erp-label">Base Monthly Salary (₹) *</label>
              <input
                type="number"
                min="0"
                step="1000"
                required
                className="erp-input"
                value={formData.base_salary}
                onChange={(e) => setFormData({ ...formData, base_salary: e.target.value })}
              />
            </div>
          </div>

          {/* Banking Details Box */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '20px'
            }}
          >
            <h4 style={{ margin: '0 0 12px 0', fontSize: '13.5px', color: 'var(--color-accent)' }}>
              Payroll Banking & Statutory Identification (PAN / Aadhaar)
            </h4>
            
            {/* Banking Details */}
            <div className="form-grid-3" style={{ marginBottom: '12px' }}>
              <div className="form-group">
                <label className="erp-label">Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Bank, ICICI Bank"
                  className="erp-input"
                  value={formData.bank_name}
                  onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="erp-label">Bank Account Number</label>
                <input
                  type="text"
                  placeholder="50200012345678"
                  className="erp-input"
                  value={formData.account_no}
                  onChange={(e) => setFormData({ ...formData, account_no: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="erp-label">Bank IFSC Code</label>
                <input
                  type="text"
                  placeholder="HDFC0001248"
                  className="erp-input"
                  style={{ textTransform: 'uppercase' }}
                  value={formData.ifsc_code}
                  onChange={(e) => setFormData({ ...formData, ifsc_code: e.target.value.toUpperCase() })}
                />
              </div>
            </div>

            {/* PAN, Aadhaar & UPI */}
            <div className="form-grid-3">
              <div className="form-group">
                <label className="erp-label">PAN Card Number</label>
                <input
                  type="text"
                  maxLength="10"
                  placeholder="ABCDE1234F"
                  className="erp-input"
                  style={{ textTransform: 'uppercase', fontWeight: 600 }}
                  value={formData.pan_number}
                  onChange={(e) => setFormData({ ...formData, pan_number: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="form-group">
                <label className="erp-label">Aadhaar Card Number</label>
                <input
                  type="text"
                  maxLength="14"
                  placeholder="1234 5678 9012"
                  className="erp-input"
                  style={{ fontWeight: 600 }}
                  value={formData.aadhaar_number}
                  onChange={(e) => setFormData({ ...formData, aadhaar_number: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="erp-label">Google Pay / UPI ID (Optional)</label>
                <input
                  type="text"
                  placeholder="name@okaxis / 9876543210@upi"
                  className="erp-input"
                  value={formData.upi_id}
                  onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Employee Portal Access & Password Box */}
          <div
            style={{
              background: 'rgba(20, 158, 209, 0.05)',
              border: '1px solid rgba(20, 158, 209, 0.3)',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '20px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Key size={16} color="var(--color-accent)" />
                <h4 style={{ margin: 0, fontSize: '13.5px', color: 'var(--color-accent)', fontWeight: 700 }}>
                  Employee Portal Login Credentials
                </h4>
              </div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                Login ID: <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{formData.employee_code}</strong>
              </span>
            </div>

            <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              The employee will log into their personal Employee Dashboard using their <strong>Employee ID</strong> (or Email) and this password. They will only see their assigned tasks, salary slips, and personal profile.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="erp-label">Portal Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Set employee login password"
                    className="erp-input"
                    style={{ paddingRight: '40px', fontFamily: showPassword ? 'inherit' : 'monospace' }}
                    value={formData.portal_password}
                    onChange={(e) => setFormData({ ...formData, portal_password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      padding: 0
                    }}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-outline"
                onClick={generateRandomPassword}
                style={{ padding: '8px 14px', fontSize: '12px', height: '38px', whiteSpace: 'nowrap' }}
                title="Generate secure random password"
              >
                <RefreshCw size={13} /> Generate Password
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : <><Check size={14} /> {isEdit ? 'Update Employee' : (isDemo ? 'Save Demo Employee' : 'Add Employee')}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEmployeeModal;
