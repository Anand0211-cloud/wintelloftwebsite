import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Plus,
  Search,
  Eye,
  Mail,
  Download,
  Copy,
  Check,
  Trash2,
  Users,
  Award,
  X
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { isDemoRecord } from '../utils/demoHelper';
import CreateSalaryModal from '../components/modals/CreateSalaryModal';
import DocumentPreviewModal from '../components/modals/DocumentPreviewModal';
import SendEmailModal from '../components/modals/SendEmailModal';
import ClickToCopy from '../components/common/ClickToCopy';

const Salary = () => {
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all'); // all, real, demo
  const [copiedId, setCopiedId] = useState(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [emailDoc, setEmailDoc] = useState(null);

  const loadSalaries = async () => {
    setLoading(true);
    try {
      const data = await dbService.getSalaryReceipts();
      setSalaries(data || []);
    } catch (err) {
      console.error('Failed to load salary receipts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalaries();
  }, []);

  const handleCopyLink = (salary) => {
    const url = `${window.location.origin}/view/salary/${salary.id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(salary.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this salary payslip record?')) {
      await dbService.deleteSalaryReceipt(id);
      loadSalaries();
    }
  };

  const filteredSalaries = salaries.filter((s) => {
    const isDemo = isDemoRecord(s);
    if (scopeFilter === 'real' && isDemo) return false;
    if (scopeFilter === 'demo' && !isDemo) return false;

    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      s.receipt_number?.toLowerCase().includes(q) ||
      s.employee_name?.toLowerCase().includes(q) ||
      s.employee_code?.toLowerCase().includes(q) ||
      s.department?.toLowerCase().includes(q) ||
      s.pay_month?.toLowerCase().includes(q) ||
      s.pan_number?.toLowerCase().includes(q) ||
      s.payment_mode?.toLowerCase().includes(q)
    );
  });

  const realSalaries = salaries.filter((s) => !isDemoRecord(s));
  const metricsSource = scopeFilter === 'demo' ? salaries.filter(isDemoRecord) : realSalaries;
  const totalPayroll = metricsSource.reduce((acc, s) => acc + Number(s.net_salary || 0), 0);
  const totalDeductions = metricsSource.reduce((acc, s) => acc + Number(s.total_deductions || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Employee Salary Receipts & Payslips</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Manage monthly staff compensation and statutory tax with clean PDF payslip exports
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsCreateOpen(true)}
          style={{ padding: '9px 18px' }}
        >
          <Plus size={15} /> Generate Salary Payslip
        </button>
      </div>

      {/* Metric Cards */}
      <div className="metrics-grid" style={{ marginBottom: '24px' }}>
        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px' }}>
            {scopeFilter === 'demo' ? '🧪 Demo Payroll' : 'Total Payroll Disbursed (Real)'}
          </div>
          <div className="metric-value" style={{ fontSize: '22px', margin: '4px 0', color: 'var(--color-accent)' }}>
            ₹{totalPayroll.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{metricsSource.length} Payslips Processed</div>
        </div>

        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px', color: '#f87171' }}>Total Tax Deductions</div>
          <div className="metric-value" style={{ fontSize: '22px', margin: '4px 0', color: '#f87171' }}>
            ₹{totalDeductions.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">Statutory tax withholdings (TDS)</div>
        </div>

        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px' }}>Current Pay Cycle</div>
          <div className="metric-value" style={{ fontSize: '22px', margin: '4px 0' }}>
            October 2026
          </div>
          <div className="metric-meta">Payroll Status: Reconciled & Disbursed</div>
        </div>
      </div>

      {/* Unified Toolbar & Filters */}
      <div className="erp-card" style={{ marginBottom: '24px' }}>
        <div className="erp-toolbar">
          <div className="erp-toolbar-row">
            <div className="erp-search-box">
              <Search size={15} className="erp-search-icon" />
              <input
                type="text"
                placeholder="Search by employee name or slip #..."
                className="erp-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="erp-search-clear"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="erp-toolbar-actions">
              <div className="tabs-group">
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('all')}
                >
                  All ({salaries.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'real' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('real')}
                >
                  🏢 Real ({salaries.filter((s) => !isDemoRecord(s)).length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'demo' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('demo')}
                >
                  🧪 Demo ({salaries.filter((s) => isDemoRecord(s)).length})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Salary Table */}
      <div className="erp-card">
        <div className="erp-table-container">
          <table className="erp-table has-sticky-status">
            <thead>
              <tr>
                <th>Payslip #</th>
                <th>Employee</th>
                <th>Department & Role</th>
                <th>Pay Month</th>
                <th>Compensation (₹)</th>
                <th>Tax (₹)</th>
                <th>Net Pay (₹)</th>
                <th className="col-status">Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSalaries.map((sal) => (
                <tr key={sal.id}>
                  <td>
                    <ClickToCopy
                      text={sal.receipt_number}
                      label="Payslip #"
                      style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-accent)' }}
                      badge={isDemoRecord(sal) ? <span className="demo-pill">🧪 DEMO</span> : null}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{sal.employee_name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {sal.employee_code}
                      {sal.pan_number ? ` · PAN: ${sal.pan_number}` : ''}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '13px' }}>{sal.designation}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{sal.department}</div>
                  </td>
                  <td style={{ fontWeight: 600, fontSize: '13px' }}>{sal.pay_month}</td>
                  <td style={{ fontSize: '13.5px', fontWeight: 600 }}>
                    ₹{Number(sal.basic_salary || sal.gross_earnings || 0).toLocaleString('en-IN')}
                  </td>
                  <td style={{ fontSize: '13.5px', color: '#f87171' }}>
                    -₹{Number(sal.tds_tax || sal.total_deductions || 0).toLocaleString('en-IN')}
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {sal.tax_name || 'Tax'} {sal.tax_percent !== undefined ? `(${sal.tax_percent}%)` : ''}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-accent)' }}>
                    ₹{Number(sal.net_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="col-status">
                    <span className="badge badge-paid">
                      {sal.payment_status || 'Paid'}
                    </span>
                    {sal.payment_mode && (
                      <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '170px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={sal.payment_mode}>
                        {sal.payment_mode}
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions-cell">
                      <button
                        className="btn-icon"
                        title="Preview & Print Payslip"
                        onClick={() => setPreviewDoc(sal)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        className="btn-icon"
                        title="Email Payslip to Employee"
                        onClick={() => setEmailDoc(sal)}
                      >
                        <Mail size={15} />
                      </button>

                      <button
                        className="btn-icon"
                        title="Copy Shareable Link"
                        onClick={() => handleCopyLink(sal)}
                      >
                        {copiedId === sal.id ? <Check size={15} color="#22c55e" /> : <Copy size={15} />}
                      </button>

                      <button
                        className="btn-icon"
                        title="Delete Payslip"
                        onClick={() => handleDelete(sal.id)}
                      >
                        <Trash2 size={15} color="#ef4444" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSalaries.length === 0 && (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>
                    No salary slips recorded. Click "+ Generate Salary Payslip" above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateSalaryModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => loadSalaries()}
      />

      <DocumentPreviewModal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        documentType="salary"
        documentData={previewDoc}
      />

      <SendEmailModal
        isOpen={Boolean(emailDoc)}
        onClose={() => setEmailDoc(null)}
        documentType="salary"
        documentData={emailDoc}
      />
    </div>
  );
};

export default Salary;

