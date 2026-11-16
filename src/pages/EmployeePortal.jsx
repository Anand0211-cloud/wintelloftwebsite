import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  DollarSign,
  User,
  LogOut,
  Moon,
  Sun,
  Calendar,
  Clock,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Building,
  CreditCard,
  FileText,
  Mail,
  Phone,
  Shield,
  Layers,
  ArrowRight
} from 'lucide-react';
import lightLogo from '../assets/logo-light.png';
import darkLogo from '../assets/logo-dark.png';
import { authService } from '../services/authService';
import { dbService } from '../services/dbService';
import DocumentPreviewModal from '../components/modals/DocumentPreviewModal';

const EmployeePortal = ({ theme = 'dark', toggleTheme }) => {
  const navigate = useNavigate();
  const currentLogo = theme === 'dark' ? darkLogo : lightLogo;

  const [employee, setEmployee] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'salary' | 'profile'

  // Data states
  const [tasks, setTasks] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [taskFilter, setTaskFilter] = useState('all'); // 'all' | 'todo' | 'in_progress' | 'completed'

  // Preview modal for payslip
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  useEffect(() => {
    const session = authService.getCurrentUser();
    if (!session) {
      navigate('/login', { replace: true });
      return;
    }

    if (session.role === 'admin') {
      // If admin visits portal, allow them to view or preview with first employee
      dbService.getEmployees().then((list) => {
        if (list && list.length > 0) {
          setEmployee(list[0]);
          loadEmployeeData(list[0]);
        }
      });
      return;
    }

    setEmployee(session.user);
    loadEmployeeData(session.user);
  }, []);

  const loadEmployeeData = async (emp) => {
    setLoading(true);
    try {
      const [allTasks, allSalaries] = await Promise.all([
        dbService.getTasks(),
        dbService.getSalaryReceipts()
      ]);

      // Filter tasks strictly for this employee
      const myTasks = (allTasks || []).filter((t) => {
        return (
          t.assigned_to === emp.id ||
          t.assigned_to === emp.employee_code ||
          (t.assigned_name && t.assigned_name.toLowerCase() === emp.full_name?.toLowerCase())
        );
      });

      // Filter salary receipts strictly for this employee
      const mySalaries = (allSalaries || []).filter((s) => {
        return (
          s.employee_id === emp.id ||
          s.employee_code === emp.employee_code ||
          (s.employee_name && s.employee_name.toLowerCase() === emp.full_name?.toLowerCase())
        );
      });

      setTasks(myTasks);
      setSalaries(mySalaries);
    } catch (err) {
      console.error('Error loading employee portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await dbService.updateTask(taskId, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/portal/login', { replace: true });
  };

  const isLight = theme === 'light';

  const filteredTasks = tasks.filter((t) => {
    if (taskFilter === 'all') return true;
    if (taskFilter === 'todo') return t.status === 'todo';
    if (taskFilter === 'in_progress') return t.status === 'in_progress' || t.status === 'review';
    if (taskFilter === 'completed') return t.status === 'completed';
    return true;
  });

  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasksCount = tasks.filter((t) => t.status === 'in_progress' || t.status === 'review').length;
  const pendingTasksCount = tasks.filter((t) => t.status === 'todo').length;

  if (!employee) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading Employee Portal...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: isLight ? '#f8fafc' : 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Top Employee Navigation Bar */}
      <header
        style={{
          background: isLight ? '#ffffff' : 'var(--bg-secondary)',
          borderBottom: isLight ? '1px solid #e2e8f0' : '1px solid var(--border-color)',
          padding: '14px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 40
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img
            src={currentLogo}
            alt="Intelloft"
            style={{ height: '30px', objectFit: 'contain' }}
          />
          <span
            style={{
              background: 'rgba(20, 158, 209, 0.15)',
              border: '1px solid var(--color-accent)',
              color: 'var(--color-accent)',
              fontSize: '11px',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '12px',
              letterSpacing: '0.5px'
            }}
          >
            EMPLOYEE PORTAL
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Employee Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.03)',
              border: isLight ? '1px solid #e2e8f0' : '1px solid var(--border-color)',
              padding: '6px 14px',
              borderRadius: '24px'
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'var(--color-accent)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '12px'
              }}
            >
              {employee.full_name?.charAt(0) || 'E'}
            </div>
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, lineHeight: 1.2, color: isLight ? '#0f172a' : 'inherit' }}>
                {employee.full_name}
              </div>
              <div style={{ fontSize: '10.5px', color: isLight ? '#64748b' : 'var(--text-secondary)' }}>
                {employee.employee_code} &bull; {employee.designation}
              </div>
            </div>
          </div>

          {/* Theme toggle */}
          {toggleTheme && (
            <button
              type="button"
              className="btn-icon"
              onClick={toggleTheme}
              style={{ padding: '7px', borderRadius: '50%', border: isLight ? '1px solid #cbd5e1' : undefined }}
              title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          )}

          {/* Logout button */}
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleLogout}
            style={{ padding: '6px 12px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <LogOut size={13} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        {/* Welcome Header */}
        <div
          style={{
            background: isLight
              ? 'linear-gradient(135deg, rgba(20, 158, 209, 0.08) 0%, #ffffff 100%)'
              : 'linear-gradient(135deg, rgba(20, 158, 209, 0.12) 0%, rgba(15, 23, 42, 0.6) 100%)',
            border: isLight ? '1px solid #e2e8f0' : '1px solid rgba(20, 158, 209, 0.3)',
            borderRadius: '12px',
            padding: '24px 28px',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: isLight ? '0 4px 6px -1px rgba(0,0,0,0.03)' : 'none'
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', fontWeight: 700, color: isLight ? '#0f172a' : 'inherit' }}>
              Welcome back, {employee.full_name}
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: isLight ? '#64748b' : 'var(--text-secondary)' }}>
              {employee.department} &bull; {employee.designation} &bull; Employee ID:{' '}
              <strong style={{ color: 'var(--color-accent)' }}>{employee.employee_code}</strong>
            </p>
          </div>

          {/* Quick Stats Banner */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ background: isLight ? '#f8fafc' : 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: isLight ? '1px solid #e2e8f0' : '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: isLight ? '#64748b' : 'var(--text-secondary)' }}>Assigned Tasks</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#f59e0b' }}>{tasks.length}</div>
            </div>
            <div style={{ background: isLight ? '#f8fafc' : 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: isLight ? '1px solid #e2e8f0' : '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: isLight ? '#64748b' : 'var(--text-secondary)' }}>Completed</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#22c55e' }}>{completedTasksCount}</div>
            </div>
            <div style={{ background: isLight ? '#f8fafc' : 'rgba(0,0,0,0.3)', padding: '10px 16px', borderRadius: '8px', border: isLight ? '1px solid #e2e8f0' : '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: isLight ? '#64748b' : 'var(--text-secondary)' }}>Payslips Available</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-accent)' }}>{salaries.length}</div>
            </div>
          </div>
        </div>

        {/* Portal Tabs Bar */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--border-color)',
            marginBottom: '24px',
            paddingBottom: '2px'
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'none',
              color: activeTab === 'tasks' ? 'var(--color-accent)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'tasks' ? '2px solid var(--color-accent)' : '2px solid transparent',
              fontWeight: 600,
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <CheckSquare size={16} />
            <span>My Tasks ({tasks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('salary')}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'none',
              color: activeTab === 'salary' ? 'var(--color-accent)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'salary' ? '2px solid var(--color-accent)' : '2px solid transparent',
              fontWeight: 600,
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <DollarSign size={16} />
            <span>My Salary Payslips ({salaries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'none',
              color: activeTab === 'profile' ? 'var(--color-accent)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'profile' ? '2px solid var(--color-accent)' : '2px solid transparent',
              fontWeight: 600,
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <User size={16} />
            <span>My Profile & Info</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: MY TASKS */}
        {/* ============================================================== */}
        {activeTab === 'tasks' && (
          <div>
            {/* Filter Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div className="tabs-group">
                <button
                  className={`tab-btn ${taskFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('all')}
                >
                  All ({tasks.length})
                </button>
                <button
                  className={`tab-btn ${taskFilter === 'todo' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('todo')}
                >
                  To Do ({pendingTasksCount})
                </button>
                <button
                  className={`tab-btn ${taskFilter === 'in_progress' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('in_progress')}
                >
                  In Progress ({inProgressTasksCount})
                </button>
                <button
                  className={`tab-btn ${taskFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('completed')}
                >
                  Completed ({completedTasksCount})
                </button>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Notifications sent to: <strong>{employee.email || 'your email'}</strong>
              </div>
            </div>

            {/* Tasks Grid */}
            {filteredTasks.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px dashed var(--border-color)',
                  borderRadius: '12px',
                  padding: '48px 24px',
                  textAlign: 'center',
                  color: 'var(--text-secondary)'
                }}
              >
                <CheckSquare size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: 'var(--text-primary)' }}>
                  No tasks found in this view
                </h4>
                <p style={{ margin: 0, fontSize: '13px' }}>
                  When management assigns tasks from <strong>tasks@intelloft.in</strong>, they will appear here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
                {filteredTasks.map((t) => {
                  const isDone = t.status === 'completed';
                  const priorityColor =
                    t.priority === 'urgent'
                      ? '#ef4444'
                      : t.priority === 'high'
                      ? '#f97316'
                      : t.priority === 'medium'
                      ? '#eab308'
                      : '#22c55e';

                  return (
                    <div
                      key={t.id}
                      className="erp-card"
                      style={{
                        padding: '18px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        opacity: isDone ? 0.75 : 1,
                        borderLeft: `4px solid ${priorityColor}`
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              color: priorityColor,
                              background: `${priorityColor}18`,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              border: `1px solid ${priorityColor}44`
                            }}
                          >
                            {t.priority || 'Medium'}
                          </span>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                            <Clock size={12} />
                            <span>{t.estimated_hours || 4} hrs</span>
                          </div>
                        </div>

                        <h3
                          style={{
                            margin: '0 0 8px 0',
                            fontSize: '15px',
                            fontWeight: 700,
                            textDecoration: isDone ? 'line-through' : 'none'
                          }}
                        >
                          {t.title}
                        </h3>

                        {t.description && (
                          <p
                            style={{
                              margin: '0 0 14px 0',
                              fontSize: '12.5px',
                              color: 'var(--text-secondary)',
                              lineHeight: '1.5'
                            }}
                          >
                            {t.description}
                          </p>
                        )}
                      </div>

                      <div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '11.5px',
                            color: 'var(--text-secondary)',
                            marginBottom: '12px',
                            paddingTop: '10px',
                            borderTop: '1px solid var(--border-color)'
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Calendar size={12} />
                            Due: <strong style={{ color: 'var(--text-primary)' }}>{t.due_date || 'N/A'}</strong>
                          </span>
                          <span>Dept: {t.department || employee.department}</span>
                        </div>

                        {/* Status Switcher Buttons */}
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {t.status !== 'todo' && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ flex: 1, padding: '5px 8px', fontSize: '11px' }}
                              onClick={() => handleUpdateTaskStatus(t.id, 'todo')}
                            >
                              Set To Do
                            </button>
                          )}
                          {t.status !== 'in_progress' && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{
                                flex: 1,
                                padding: '5px 8px',
                                fontSize: '11px',
                                color: '#f59e0b',
                                borderColor: 'rgba(245, 158, 11, 0.4)'
                              }}
                              onClick={() => handleUpdateTaskStatus(t.id, 'in_progress')}
                            >
                              In Progress
                            </button>
                          )}
                          {t.status !== 'completed' && (
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{
                                flex: 1,
                                padding: '5px 8px',
                                fontSize: '11px',
                                background: '#22c55e',
                                borderColor: '#22c55e'
                              }}
                              onClick={() => handleUpdateTaskStatus(t.id, 'completed')}
                            >
                              <CheckCircle2 size={12} /> Complete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: MY SALARY PAYSLIPS */}
        {/* ============================================================== */}
        {activeTab === 'salary' && (
          <div>
            {salaries.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px dashed var(--border-color)',
                  borderRadius: '12px',
                  padding: '48px 24px',
                  textAlign: 'center',
                  color: 'var(--text-secondary)'
                }}
              >
                <DollarSign size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: 'var(--text-primary)' }}>
                  No salary slips issued yet
                </h4>
                <p style={{ margin: 0, fontSize: '13px' }}>
                  When HR generates your salary payslips, you can view and download the official PDF documents here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {salaries.map((s) => (
                  <div
                    key={s.id}
                    className="erp-card"
                    style={{
                      padding: '20px 24px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span
                          style={{
                            background: 'rgba(20, 158, 209, 0.1)',
                            border: '1px solid rgba(20, 158, 209, 0.3)',
                            color: 'var(--color-accent)',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '4px'
                          }}
                        >
                          {s.receipt_number || s.id}
                        </span>
                        <span className="badge badge-paid" style={{ fontSize: '10.5px' }}>
                          {s.payment_status || 'Paid'}
                        </span>
                      </div>

                      <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700 }}>
                        {s.pay_month} Payslip
                      </h3>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Payment Date: <strong>{s.payment_date || 'N/A'}</strong> &bull; Method:{' '}
                        <strong>{s.payment_mode || 'Direct Bank Transfer'}</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Net Take-Home</div>
                        <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-accent)' }}>
                          ₹{Number(s.net_salary || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        {s.tds_tax > 0 && (
                          <div style={{ fontSize: '10.5px', color: '#ef4444' }}>
                            Tax/TDS: -₹{Number(s.tds_tax).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setSelectedPayslip(s)}
                        style={{ padding: '9px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Eye size={14} /> View & Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: MY INFORMATION & PROFILE */}
        {/* ============================================================== */}
        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            {/* Employment Details */}
            <div className="erp-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <Briefcase size={18} color="var(--color-accent)" />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Employment Details</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Full Legal Name:</span>
                  <span style={{ fontWeight: 600 }}>{employee.full_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Employee ID:</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-accent)', fontFamily: 'monospace' }}>{employee.employee_code}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Department:</span>
                  <span style={{ fontWeight: 600 }}>{employee.department}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Designation / Role:</span>
                  <span style={{ fontWeight: 600 }}>{employee.designation}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Employment Type:</span>
                  <span style={{ fontWeight: 600 }}>{employee.employment_type || 'Full-time'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Joining Date:</span>
                  <span style={{ fontWeight: 600 }}>{employee.joining_date || 'N/A'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Base Compensation:</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-accent)' }}>
                    ₹{Number(employee.base_salary || 0).toLocaleString('en-IN')}/month
                  </span>
                </div>
              </div>
            </div>

            {/* Banking & Statutory Details */}
            <div className="erp-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <CreditCard size={18} color="#10b981" />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Banking & Statutory Info</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Bank Name:</span>
                  <span style={{ fontWeight: 600 }}>{employee.bank_name || 'HDFC Bank'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Account Number:</span>
                  <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>
                    {employee.account_no ? `••••••••${employee.account_no.slice(-4)}` : 'Verified on File'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>IFSC Code:</span>
                  <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{employee.ifsc_code || 'HDFC0001248'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>PAN Card Number:</span>
                  <span style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-accent)' }}>
                    {employee.pan_number || 'N/A'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Aadhaar Card:</span>
                  <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>
                    {employee.aadhaar_number || 'Verified on File'}
                  </span>
                </div>
                {employee.upi_id && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>UPI ID:</span>
                    <span style={{ fontWeight: 600 }}>{employee.upi_id}</span>
                  </div>
                )}
              </div>

              <div
                style={{
                  marginTop: '16px',
                  padding: '10px 12px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  color: 'var(--text-secondary)'
                }}
              >
                For statutory or banking detail changes, please contact HR at{' '}
                <strong style={{ color: 'var(--color-accent)' }}>hr@intelloft.in</strong>.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payslip Executive Preview Modal */}
      {selectedPayslip && (
        <DocumentPreviewModal
          isOpen={Boolean(selectedPayslip)}
          onClose={() => setSelectedPayslip(null)}
          documentType="salary"
          documentData={selectedPayslip}
        />
      )}
    </div>
  );
};

export default EmployeePortal;

