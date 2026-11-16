import React from 'react';
import { numberToWords } from '../../utils/pdfGenerator';
import { getSupabaseStampUrl } from '../../services/dbService';
import lightLogo from '../../assets/logo-light.png';
import './templates.css';

const SalaryTemplate = ({ salary, id = 'salary-document' }) => {
  if (!salary) return null;

  const stampUrl = getSupabaseStampUrl();

  const formatMoney = (val) => {
    return `₹${Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const compensation = Number(salary.basic_salary) || Number(salary.gross_earnings) || 0;
  const taxDeduction = Number(salary.tds_tax) || Number(salary.total_deductions) || 0;
  const netSalary = Number(salary.net_salary) || (compensation - taxDeduction);

  const taxLabel = salary.tax_name || 'Tax';
  const taxRateStr = salary.tax_percent ? ` (${salary.tax_percent}%)` : '';

  return (
    <div className="document-template-card" id={id}>
      <div className="doc-watermark">PAYSLIP</div>

      {/* Header with Official Company Logo & Contact Details */}
      <div className="doc-header">
        <div>
          <img
            src={lightLogo}
            alt="Intelloft"
            style={{ height: '36px', width: 'auto', marginBottom: '8px', objectFit: 'contain' }}
          />
          <div className="doc-company-info">
            <p style={{ margin: '2px 0', fontWeight: 500 }}>63-B Sector 51-A, Chandigarh, 160047, India</p>
            <p style={{ margin: '2px 0' }}>
              Email: <strong>info@intelloft.in</strong> | Mobile: <strong>+91 8837732229</strong>
            </p>
            <p style={{ margin: '2px 0' }}>Website: https://intelloft.in | Employer PAN: AAMFI4726P</p>
          </div>
        </div>

        <div className="doc-type-badge">
          <h1 className="doc-type-title">SALARY PAYSLIP</h1>
          <div className="doc-number">{salary.receipt_number || 'PAY-DRAFT'}</div>
          <div>
            <span className="doc-status-badge status-paid">
              {salary.payment_status || 'Paid'}
            </span>
          </div>
        </div>
      </div>

      {/* Employee & Pay Period Details */}
      <div className="doc-meta-grid">
        <div className="doc-meta-col">
          <h4>Employee Information</h4>
          <p className="highlight">{salary.employee_name || 'Employee'}</p>
          <p><strong>Employee ID:</strong> {salary.employee_code || 'EMP-001'}</p>
          <p><strong>Department:</strong> {salary.department || 'Technology'}</p>
          <p><strong>Designation:</strong> {salary.designation || 'Specialist'}</p>
          <p><strong>PAN Number:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0f172a' }}>{salary.pan_number || '—'}</span></p>
          {salary.aadhaar_number && (
            <p><strong>Aadhaar No:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0f172a' }}>{salary.aadhaar_number}</span></p>
          )}
        </div>

        <div className="doc-meta-col">
          <h4>Salary Period & Payment</h4>
          <p><strong>Pay Period:</strong> <span className="highlight" style={{ color: '#149ed1' }}>{salary.pay_month || 'Current Month'}</span></p>
          <p><strong>Payment Date:</strong> {salary.payment_date || 'N/A'}</p>
          <p><strong>Payment Method:</strong> <span className="highlight" style={{ color: '#0f172a', fontWeight: 600 }}>{salary.payment_mode || 'Direct Bank Transfer'}</span></p>
        </div>
      </div>

      {/* Clean Compensation & Tax Dual Table */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Earnings */}
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ background: '#0f172a', color: '#fff', padding: '10px 16px', fontWeight: 600, fontSize: '13px' }}>
            EARNINGS
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <tbody>
              <tr>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <strong style={{ color: '#0f172a' }}>Compensation</strong>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Direct Base Remuneration</div>
                </td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', textAlign: 'right', fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>
                  {formatMoney(compensation)}
                </td>
              </tr>
              <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                <td style={{ padding: '12px 16px', borderTop: '2px solid #e2e8f0' }}>Total Compensation</td>
                <td style={{ padding: '12px 16px', borderTop: '2px solid #e2e8f0', textAlign: 'right', color: '#0f172a' }}>
                  {formatMoney(compensation)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Deductions */}
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ background: '#0f172a', color: '#fff', padding: '10px 16px', fontWeight: 600, fontSize: '13px' }}>
            DEDUCTIONS
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <tbody>
              <tr>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <strong style={{ color: '#0f172a' }}>{taxLabel}</strong>{taxRateStr}
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Statutory {taxLabel} Withholding</div>
                </td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', textAlign: 'right', fontWeight: 700, fontSize: '14px', color: '#dc2626' }}>
                  {formatMoney(taxDeduction)}
                </td>
              </tr>
              <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                <td style={{ padding: '12px 16px', borderTop: '2px solid #e2e8f0' }}>Total {taxLabel}</td>
                <td style={{ padding: '12px 16px', borderTop: '2px solid #e2e8f0', textAlign: 'right', color: '#dc2626' }}>
                  {formatMoney(taxDeduction)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Net Salary Payable Box */}
      <div
        style={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
          border: '2px solid #38bdf8',
          borderRadius: '8px',
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}
      >
        <div>
          <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 700, color: '#0369a1' }}>
            Net Salary Payable
          </span>
          <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
            {numberToWords(netSalary)}
          </div>
        </div>
        <div style={{ fontSize: '32px', fontWeight: 800, color: '#0284c7', fontFamily: 'Outfit, sans-serif' }}>
          {formatMoney(netSalary)}
        </div>
      </div>

      {/* Notes */}
      {salary.notes && (
        <div className="doc-notes-block" style={{ marginBottom: '24px' }}>
          <h5>HR & Payroll Note</h5>
          <p style={{ margin: 0 }}>{salary.notes}</p>
        </div>
      )}

      {/* Signatures */}
      <div className="doc-footer-grid">
        <div className="doc-bank-box">
          <p style={{ margin: 0, fontSize: '11.5px', color: '#94a3b8' }}>
            * This is a computer generated document and verified under Electronic Transactions Regulations.
          </p>
        </div>

        <div className="doc-stamp-box">
          <div className="doc-stamp-approved-label">Approved</div>
          <img
            src={stampUrl}
            alt="Official Intelloft Stamp"
            crossOrigin="anonymous"
            className="doc-partner-stamp-img"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              if (e.currentTarget.nextSibling) {
                e.currentTarget.nextSibling.style.display = 'flex';
              }
            }}
          />
          <div className="doc-stamp-seal" style={{ display: 'none' }}>
            <div className="stamp-top">For Intelloft Consultancy Services</div>
            <div className="stamp-bot">Partner</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalaryTemplate;
