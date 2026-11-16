import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Briefcase,
  DollarSign,
  Calendar,
  CreditCard,
  Edit2,
  Trash2,
  CheckSquare,
  ShieldCheck,
  X,
  Sparkles
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { isDemoRecord } from '../utils/demoHelper';
import CreateEmployeeModal from '../components/modals/CreateEmployeeModal';
import CreateSalaryModal from '../components/modals/CreateSalaryModal';
import CreateTaskModal from '../components/modals/CreateTaskModal';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [scopeFilter, setScopeFilter] = useState('all'); // 'all' | 'real' | 'demo'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [payslipEmployee, setPayslipEmployee] = useState(null);
  const [taskEmployee, setTaskEmployee] = useState(null);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await dbService.getEmployees();
      setEmployees(data || []);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove employee ${name}?`)) {
      await dbService.deleteEmployee(id);
      loadEmployees();
    }
  };

  const departments = [
    'All',
    'Information & Technology',
    'Marketing & Multimedia',
    'UI/UX & Design',
    'HR & Accounts'
  ];

  const filteredEmployees = employees.filter((emp) => {
    const isDemo = isDemoRecord(emp);
    if (scopeFilter === 'real' && isDemo) return false;
    if (scopeFilter === 'demo' && !isDemo) return false;

    const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      emp.full_name?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q) ||
      emp.designation?.toLowerCase().includes(q) ||
      emp.employee_code?.toLowerCase().includes(q) ||
      emp.pan_number?.toLowerCase().includes(q) ||
      emp.aadhaar_number?.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Employee Directory & HR Management</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Manage staff profiles, departmental allocations, compensation & payroll
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingEmployee(null);
            setIsCreateOpen(true);
          }}
          style={{ padding: '9px 18px' }}
        >
          <Plus size={15} /> Add New Employee
        </button>
      </div>

      {/* Unified Toolbar & Filters */}
      <div className="erp-card" style={{ marginBottom: '24px' }}>
        <div className="erp-toolbar">
          {/* Row 1: Search & Right Actions (Scope filter + View Mode toggle) */}
          <div className="erp-toolbar-row">
            <div className="erp-search-box">
              <Search size={15} className="erp-search-icon" />
              <input
                type="text"
                placeholder="Search staff by name, role or code..."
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
              {/* Scope filter: All | Real Staff | Demo Staff */}
              <div className="tabs-group">
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('all')}
                >
                  All ({employees.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'real' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('real')}
                >
                  🏢 Real ({employees.filter((e) => !isDemoRecord(e)).length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'demo' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('demo')}
                >
                  🧪 Demo ({employees.filter((e) => isDemoRecord(e)).length})
                </button>
              </div>

              {/* View Switcher: Grid | Table */}
              <div className="tabs-group">
                <button
                  type="button"
                  className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Card Grid View"
                >
                  Grid
                </button>
                <button
                  type="button"
                  className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
                  onClick={() => setViewMode('table')}
                  title="Table View"
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          <div className="erp-toolbar-divider" />

          {/* Row 2: Department Filter Tabs */}
          <div className="erp-toolbar-row">
            <div className="tabs-group" style={{ overflowX: 'auto', maxWidth: '100%' }}>
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  className={`tab-btn ${selectedDept === dept ? 'active' : ''}`}
                  onClick={() => setSelectedDept(dept)}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="erp-card" style={{ padding: '20px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img
                    src={
                      emp.avatar_url ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.full_name)}&background=149ED1&color=fff`
                    }
                    alt={emp.full_name}
                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-accent)' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>{emp.full_name}</h3>
                      {isDemoRecord(emp) && <span className="demo-pill">🧪 DEMO</span>}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 600 }}>
                      {emp.employee_code}
                    </div>
                  </div>
                </div>

                <span className="badge badge-paid" style={{ fontSize: '10.5px' }}>
                  {emp.status || 'Active'}
                </span>
              </div>

              <div style={{ fontSize: '13px', marginBottom: '14px', lineHeight: '1.6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <Briefcase size={13} color="var(--color-accent)" />
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{emp.designation}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <Users size={13} />
                  <span>{emp.department}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <Mail size={13} />
                  <span>{emp.email}</span>
                </div>
                {emp.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                    <Phone size={13} />
                    <span>{emp.phone}</span>
                  </div>
                )}
              </div>

              {/* Salary & Bank details pill */}
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '10px 12px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Base Compensation</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--color-accent)' }}>
                    ₹{Number(emp.base_salary || 0).toLocaleString('en-IN')}/mo
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Bank A/C</div>
                  <div style={{ fontSize: '12px', fontFamily: 'monospace' }}>
                    {emp.account_no ? `••••${emp.account_no.slice(-4)}` : 'HDFC Bank'}
                  </div>
                </div>
              </div>

              {/* Statutory Identification & Portal Login */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px', fontSize: '11px' }}>
                <span style={{ background: 'rgba(20, 158, 209, 0.08)', border: '1px solid rgba(20, 158, 209, 0.25)', color: 'var(--color-accent)', padding: '2px 7px', borderRadius: '4px', fontWeight: 600 }}>
                  Portal Pwd: <strong style={{ fontFamily: 'monospace' }}>{emp.portal_password || 'Intelloft@2026'}</strong>
                </span>
                {emp.pan_number && (
                  <span style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '2px 7px', borderRadius: '4px', fontWeight: 600 }}>
                    PAN: <strong style={{ fontFamily: 'monospace' }}>{emp.pan_number}</strong>
                  </span>
                )}
                {emp.aadhaar_number && (
                  <span style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '2px 7px', borderRadius: '4px' }}>
                    Aadhaar: <strong style={{ fontFamily: 'monospace' }}>{emp.aadhaar_number}</strong>
                  </span>
                )}
                {emp.upi_id && (
                  <span style={{ background: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.25)', color: '#4ade80', padding: '2px 7px', borderRadius: '4px' }}>
                    UPI: <strong>{emp.upi_id}</strong>
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    className="btn btn-outline"
                    style={{ padding: '5px 10px', fontSize: '11.5px' }}
                    onClick={() => setPayslipEmployee(emp)}
                    title="Generate Monthly Salary Payslip"
                  >
                    <DollarSign size={13} /> Pay Slip
                  </button>
                  <button
                    className="btn btn-outline"
                    style={{ padding: '5px 10px', fontSize: '11.5px' }}
                    onClick={() => setTaskEmployee(emp)}
                    title="Assign Work Task"
                  >
                    <CheckSquare size={13} /> Assign Task
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    className="btn-icon"
                    onClick={() => {
                      setEditingEmployee(emp);
                      setIsCreateOpen(true);
                    }}
                    title="Edit Profile"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    className="btn-icon"
                    onClick={() => handleDelete(emp.id, emp.full_name)}
                    title="Remove Employee"
                  >
                    <Trash2 size={14} color="#ef4444" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="erp-card">
          <div className="erp-table-container">
            <table className="erp-table has-sticky-status">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Employee Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Base Salary (₹)</th>
                  <th className="col-status">Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <span style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-accent)' }}>
                        {emp.employee_code}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 600 }}>{emp.full_name}</span>
                        {isDemoRecord(emp) && <span className="demo-pill">🧪 DEMO</span>}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{emp.email}</div>
                      {emp.pan_number && (
                        <div style={{ fontSize: '11px', color: 'var(--color-accent)', marginTop: '2px' }}>
                          PAN: <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{emp.pan_number}</span>
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '13px' }}>{emp.department}</td>
                    <td style={{ fontSize: '13px', fontWeight: 500 }}>{emp.designation}</td>
                    <td style={{ fontWeight: 700 }}>
                      ₹{Number(emp.base_salary || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="col-status">
                      <span className="badge badge-paid">{emp.status || 'Active'}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions-cell">
                        <button
                          className="btn-icon"
                          title="Generate Salary Payslip"
                          onClick={() => setPayslipEmployee(emp)}
                        >
                          <DollarSign size={15} color="var(--color-accent)" />
                        </button>
                        <button
                          className="btn-icon"
                          title="Assign Task"
                          onClick={() => setTaskEmployee(emp)}
                        >
                          <CheckSquare size={15} />
                        </button>
                        <button
                          className="btn-icon"
                          title="Edit"
                          onClick={() => {
                            setEditingEmployee(emp);
                            setIsCreateOpen(true);
                          }}
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="btn-icon"
                          title="Delete"
                          onClick={() => handleDelete(emp.id, emp.full_name)}
                        >
                          <Trash2 size={15} color="#ef4444" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateEmployeeModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingEmployee(null);
        }}
        initialData={editingEmployee}
        onSuccess={() => loadEmployees()}
      />

      <CreateSalaryModal
        isOpen={Boolean(payslipEmployee)}
        onClose={() => setPayslipEmployee(null)}
        initialEmployee={payslipEmployee}
        onSuccess={() => setPayslipEmployee(null)}
      />

      <CreateTaskModal
        isOpen={Boolean(taskEmployee)}
        onClose={() => setTaskEmployee(null)}
        initialData={taskEmployee ? { assigned_to: taskEmployee.id, assigned_name: taskEmployee.full_name, department: taskEmployee.department } : null}
        onSuccess={() => setTaskEmployee(null)}
      />
    </div>
  );
};

export default Employees;

