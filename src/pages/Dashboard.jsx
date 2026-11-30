import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  CreditCard,
  Users,
  CheckSquare,
  FileText,
  DollarSign,
  Plus,
  ArrowRight,
  Eye,
  Mail,
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  AlertCircle
} from 'lucide-react';
import { dbService } from '../services/dbService';
import ClickToCopy from '../components/common/ClickToCopy';
import CreateInvoiceModal from '../components/modals/CreateInvoiceModal';
import CreateReceiptModal from '../components/modals/CreateReceiptModal';
import CreateSalaryModal from '../components/modals/CreateSalaryModal';
import CreateEmployeeModal from '../components/modals/CreateEmployeeModal';
import CreateTaskModal from '../components/modals/CreateTaskModal';
import DocumentPreviewModal from '../components/modals/DocumentPreviewModal';
import SendEmailModal from '../components/modals/SendEmailModal';
import { isDemoRecord } from '../utils/demoHelper';

const Dashboard = () => {
  const [invoices, setInvoices] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [modalState, setModalState] = useState({
    createInvoice: false,
    createReceipt: false,
    createSalary: false,
    createEmployee: false,
    createTask: false,
    preview: false,
    email: false
  });

  const [activeDoc, setActiveDoc] = useState({ type: 'bill', data: null });

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [inv, rec, sal, emp, tsk] = await Promise.all([
        dbService.getInvoices(),
        dbService.getReceipts(),
        dbService.getSalaryReceipts(),
        dbService.getEmployees(),
        dbService.getTasks()
      ]);
      setInvoices(inv || []);
      setReceipts(rec || []);
      setSalaries(sal || []);
      setEmployees(emp || []);
      setTasks(tsk || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Compute Metrics - Exclude demo records from real financial totals
  const realInvoices = invoices.filter((i) => !isDemoRecord(i));
  const realReceipts = receipts.filter((r) => !isDemoRecord(r));
  const realEmployees = employees.filter((e) => !isDemoRecord(e));

  const totalBilled = realInvoices.reduce((acc, i) => acc + Number(i.grand_total || 0), 0);
  const totalCollected = realReceipts.reduce((acc, r) => acc + Number(r.amount || 0), 0);
  const pendingInvoices = realInvoices.filter((i) => i.status === 'pending' || i.status === 'overdue');
  const pendingReceivables = pendingInvoices.reduce((acc, i) => acc + Number(i.grand_total || 0), 0);
  const activeEmployeesCount = realEmployees.filter((e) => e.status === 'Active').length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const tasksDueToday = tasks.filter((t) => t.due_date === todayStr);

  const handleToggleTask = async (task) => {
    const newStatus = task.status === 'completed' ? 'in_progress' : 'completed';
    await dbService.updateTask(task.id, { status: newStatus });
    loadAllData();
  };

  const openPreview = (type, data) => {
    setActiveDoc({ type, data });
    setModalState((prev) => ({ ...prev, preview: true }));
  };

  const openEmail = (type, data) => {
    setActiveDoc({ type, data });
    setModalState((prev) => ({ ...prev, email: true }));
  };

  return (
    <div>
      {/* Top Quick Actions Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Executive Management Hub</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Real-time billing, employee payroll & operation tasks overview
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '13px' }}
            onClick={() => setModalState((prev) => ({ ...prev, createInvoice: true }))}
          >
            <Plus size={14} /> New Bill
          </button>
          <button
            className="btn btn-outline"
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setModalState((prev) => ({ ...prev, createReceipt: true }))}
          >
            <Plus size={14} /> Issue Receipt
          </button>
          <button
            className="btn btn-outline"
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setModalState((prev) => ({ ...prev, createSalary: true }))}
          >
            <DollarSign size={14} /> Pay Slip
          </button>
          <button
            className="btn btn-outline"
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setModalState((prev) => ({ ...prev, createEmployee: true }))}
          >
            <Users size={14} /> Add Employee
          </button>
          <button
            className="btn btn-outline"
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setModalState((prev) => ({ ...prev, createTask: true }))}
          >
            <CheckSquare size={14} /> Add Task
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Total Invoiced</span>
            <div className="metric-icon-wrap">
              <FileText size={18} />
            </div>
          </div>
          <div className="metric-value">₹{totalBilled.toLocaleString('en-IN')}</div>
          <div className="metric-meta">{invoices.length} invoices generated to date</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Total Collected</span>
            <div className="metric-icon-wrap" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' }}>
              <CreditCard size={18} />
            </div>
          </div>
          <div className="metric-value" style={{ color: '#22c55e' }}>
            ₹{totalCollected.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{receipts.length} verified receipts issued</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Pending Receivables</span>
            <div className="metric-icon-wrap" style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#eab308' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="metric-value" style={{ color: '#eab308' }}>
            ₹{pendingReceivables.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{pendingInvoices.length} pending / overdue invoices</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Active Team</span>
            <div className="metric-icon-wrap" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' }}>
              <Users size={18} />
            </div>
          </div>
          <div className="metric-value">{activeEmployeesCount}</div>
          <div className="metric-meta">Across 5 departments</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Pending Tasks</span>
            <div className="metric-icon-wrap" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
              <CheckSquare size={18} />
            </div>
          </div>
          <div className="metric-value">{pendingTasks.length}</div>
          <div className="metric-meta">{tasksDueToday.length} due today</div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="dashboard-main-grid">
        {/* Recent Invoices Card */}
        <div className="erp-card">
          <div className="erp-card-header">
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 600 }}>Recent Bills & Invoices</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Latest client billing items with instant preview and PDF export
              </p>
            </div>
            <Link to="/billing" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>

          <div className="erp-table-container">
            <table className="erp-table has-sticky-status">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th className="col-status">Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.slice(0, 5).map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <ClickToCopy
                        text={inv.invoice_number}
                        label="Invoice #"
                        style={{ fontWeight: 600, fontFamily: 'monospace', color: 'var(--color-accent)' }}
                        badge={isDemoRecord(inv) ? <span className="demo-pill">🧪 DEMO</span> : null}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{inv.client_name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{inv.client_company}</div>
                    </td>
                    <td style={{ fontWeight: 700 }}>
                      ₹{Number(inv.grand_total).toLocaleString('en-IN')}
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {inv.due_date}
                    </td>
                    <td className="col-status">
                      <span className={`badge badge-${inv.status}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions-cell">
                        <button
                          className="btn-icon"
                          title="Preview & Print"
                          onClick={() => openPreview('bill', inv)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          className="btn-icon"
                          title="Send Email"
                          onClick={() => openEmail('bill', inv)}
                        >
                          <Mail size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                      No invoices recorded yet. Click "+ New Bill" above to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tasks Checklist Card */}
        <div className="erp-card">
          <div className="erp-card-header" style={{ marginBottom: '16px', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>Operational Tasks</h3>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '12px',
                    background: 'rgba(20, 158, 209, 0.15)',
                    color: 'var(--color-accent)'
                  }}
                >
                  {pendingTasks.length} Pending
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                Daily & upcoming deliverable milestones
              </p>
            </div>
            <Link
              to="/tasks"
              className="btn btn-outline"
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Calendar View</span> <ArrowRight size={13} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tasks.slice(0, 5).map((tsk) => {
              const isDone = tsk.status === 'completed';
              const isOverdue = tsk.due_date && tsk.due_date < todayStr && !isDone;
              const isToday = tsk.due_date === todayStr && !isDone;

              return (
                <div
                  key={tsk.id}
                  className="dashboard-task-item"
                  style={{
                    opacity: isDone ? 0.6 : 1,
                    borderColor: isOverdue ? 'rgba(248, 113, 113, 0.35)' : undefined
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        marginTop: '2px',
                        flexShrink: 0
                      }}
                      title={isDone ? 'Mark as in-progress' : 'Mark as complete'}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => handleToggleTask(tsk)}
                        style={{
                          width: '16px',
                          height: '16px',
                          cursor: 'pointer',
                          accentColor: 'var(--color-accent)',
                          margin: 0
                        }}
                      />
                    </label>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: '10px'
                        }}
                      >
                        <div
                          style={{
                            fontSize: '13.5px',
                            fontWeight: 600,
                            lineHeight: 1.4,
                            textDecoration: isDone ? 'line-through' : 'none',
                            color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)',
                            wordBreak: 'break-word',
                            minWidth: 0
                          }}
                        >
                          {tsk.title}
                          {isDemoRecord(tsk) && (
                            <span
                              className="demo-pill"
                              style={{
                                fontSize: '9px',
                                padding: '1px 5px',
                                marginLeft: '6px',
                                verticalAlign: 'middle',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              🧪 DEMO
                            </span>
                          )}
                        </div>

                        <span
                          className={`badge badge-priority-${tsk.priority || 'medium'}`}
                          style={{
                            fontSize: '10.5px',
                            padding: '2px 8px',
                            fontWeight: 600,
                            flexShrink: 0,
                            textTransform: 'capitalize',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {tsk.priority || 'medium'}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          marginTop: '8px',
                          fontSize: '11.5px',
                          color: 'var(--text-secondary)'
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            minWidth: 0,
                            overflow: 'hidden'
                          }}
                        >
                          <User size={12} style={{ flexShrink: 0, opacity: 0.7 }} />
                          <span
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {tsk.assigned_name || 'Unassigned'}
                          </span>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            flexShrink: 0,
                            whiteSpace: 'nowrap',
                            color: isOverdue ? '#f87171' : (isToday ? 'var(--color-accent)' : 'var(--text-secondary)'),
                            fontWeight: (isOverdue || isToday) ? 600 : 400
                          }}
                        >
                          <Calendar size={12} style={{ flexShrink: 0, opacity: 0.7 }} />
                          <span>{isToday ? 'Due Today' : `Due: ${tsk.due_date || 'N/A'}`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {tasks.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '28px 16px' }}>
                No active tasks. Click "+ Quick Task" below to add your first milestone.
              </div>
            )}
          </div>

          {/* Quick Footer Action */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '16px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border-color)',
              fontSize: '12px'
            }}
          >
            <button
              type="button"
              onClick={() => setModalState((prev) => ({ ...prev, createTask: true }))}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-accent)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 600,
                padding: '4px 0'
              }}
            >
              <Plus size={14} /> Add Quick Task
            </button>

            <Link
              to="/tasks"
              style={{
                color: 'var(--text-secondary)',
                textDecoration: 'none',
                fontSize: '11.5px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>View all {tasks.length} tasks</span>
              <ArrowRight size={11} />
            </Link>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateInvoiceModal
        isOpen={modalState.createInvoice}
        onClose={() => setModalState((prev) => ({ ...prev, createInvoice: false }))}
        onSuccess={() => loadAllData()}
      />

      <CreateReceiptModal
        isOpen={modalState.createReceipt}
        onClose={() => setModalState((prev) => ({ ...prev, createReceipt: false }))}
        onSuccess={() => loadAllData()}
      />

      <CreateSalaryModal
        isOpen={modalState.createSalary}
        onClose={() => setModalState((prev) => ({ ...prev, createSalary: false }))}
        onSuccess={() => loadAllData()}
      />

      <CreateEmployeeModal
        isOpen={modalState.createEmployee}
        onClose={() => setModalState((prev) => ({ ...prev, createEmployee: false }))}
        onSuccess={() => loadAllData()}
      />

      <CreateTaskModal
        isOpen={modalState.createTask}
        onClose={() => setModalState((prev) => ({ ...prev, createTask: false }))}
        onSuccess={() => loadAllData()}
      />

      <DocumentPreviewModal
        isOpen={modalState.preview}
        onClose={() => setModalState((prev) => ({ ...prev, preview: false }))}
        documentType={activeDoc.type}
        documentData={activeDoc.data}
      />

      <SendEmailModal
        isOpen={modalState.email}
        onClose={() => setModalState((prev) => ({ ...prev, email: false }))}
        documentType={activeDoc.type}
        documentData={activeDoc.data}
      />
    </div>
  );
};

export default Dashboard;

