import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  User,
  Shield,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  Database,
  Moon,
  Sun
} from 'lucide-react';
import lightLogo from '../assets/logo-light.png';
import darkLogo from '../assets/logo-dark.png';
import { authService } from '../services/authService';
import { dbService } from '../services/dbService';

const Login = ({ theme = 'dark', toggleTheme }) => {
  const navigate = useNavigate();
  const currentLogo = theme === 'dark' ? darkLogo : lightLogo;

  const [activeTab, setActiveTab] = useState('employee'); // 'employee' | 'admin'

  // Admin form state
  const defaultAdminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@intelloft.in';
  const defaultAdminPass = import.meta.env.VITE_ADMIN_PASSWORD || '';
  const [adminEmail, setAdminEmail] = useState(defaultAdminEmail);
  const [adminPassword, setAdminPassword] = useState(defaultAdminPass);

  // Employee form state
  const [employeeId, setEmployeeId] = useState('');
  const [employeePassword, setEmployeePassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Available employees for quick test
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    // Check if already logged in
    const session = authService.getCurrentUser();
    if (session) {
      if (session.role === 'employee') {
        navigate('/portal', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }

    // Load employees for quick login chips
    dbService.getEmployees().then((list) => {
      setEmployees(list || []);
      if (list && list.length > 0 && !employeeId) {
        setEmployeeId(list[0].employee_code);
        setEmployeePassword(list[0].portal_password || 'Intelloft@2026');
      }
    });
  }, []);

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      await authService.loginAdmin({
        email: adminEmail,
        password: adminPassword || 'admin123'
      });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to authenticate admin');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      await authService.loginEmployee({
        identifier: employeeId,
        password: employeePassword
      });
      navigate('/portal', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to authenticate employee');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickEmployeeSelect = (emp) => {
    setEmployeeId(emp.employee_code);
    setEmployeePassword(emp.portal_password || 'Intelloft@2026');
    setErrorMsg('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        background: 'radial-gradient(ellipse at top, #0f172a 0%, #070a0f 100%)',
        color: 'var(--text-primary)'
      }}
    >
      {/* Top right theme toggle */}
      <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
        {toggleTheme && (
          <button
            type="button"
            className="btn-icon"
            onClick={toggleTheme}
            style={{ padding: '8px', borderRadius: '50%' }}
            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden'
        }}
      >
        {/* Header with Logo */}
        <div
          style={{
            padding: '32px 32px 24px',
            textAlign: 'center',
            background: 'linear-gradient(180deg, rgba(20, 158, 209, 0.08) 0%, transparent 100%)',
            borderBottom: '1px solid var(--border-color)'
          }}
        >
          <img
            src={currentLogo}
            alt="Intelloft ERP"
            style={{ height: '36px', maxWidth: '200px', objectFit: 'contain', marginBottom: '12px' }}
          />
          <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.3px' }}>
            Enterprise Portal
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            Sign in to access your ERP workspace or employee dashboard
          </p>
        </div>

        {/* Tab Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            padding: '6px',
            margin: '20px 24px 0',
            background: 'rgba(0, 0, 0, 0.25)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)'
          }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('employee');
              setErrorMsg('');
            }}
            style={{
              padding: '10px 14px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'employee' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'employee' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
          >
            <Briefcase size={15} />
            <span>Employee Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('admin');
              setErrorMsg('');
            }}
            style={{
              padding: '10px 14px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'admin' ? 'var(--color-accent)' : 'transparent',
              color: activeTab === 'admin' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
          >
            <Shield size={15} />
            <span>Admin Login</span>
          </button>
        </div>

        {/* Error message banner */}
        {errorMsg && (
          <div
            style={{
              margin: '16px 24px 0',
              padding: '10px 14px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '6px',
              color: '#ef4444',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab 1: Employee Login */}
        {activeTab === 'employee' && (
          <form onSubmit={handleEmployeeSubmit} style={{ padding: '24px' }}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="erp-label">Employee ID or Email *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. EMP-001 or email@intelloft.com"
                  className="erp-input"
                  style={{ paddingLeft: '38px', textTransform: 'uppercase' }}
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                />
                <User
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)'
                  }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label className="erp-label" style={{ margin: 0 }}>
                  Portal Password *
                </label>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Set by Admin in HR
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter employee portal password"
                  className="erp-input"
                  style={{ paddingLeft: '38px', paddingRight: '38px' }}
                  value={employeePassword}
                  onChange={(e) => setEmployeePassword(e.target.value)}
                />
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {isLoading ? 'Signing in...' : <><span>Enter Employee Portal</span> <ArrowRight size={16} /></>}
            </button>

            {/* Quick Demo Employee selector */}
            {employees.length > 0 && (
              <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  Quick One-Click Test Login:
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {employees.slice(0, 3).map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => handleQuickEmployeeSelect(emp)}
                      style={{
                        background: employeeId === emp.employee_code ? 'rgba(20, 158, 209, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                        border: employeeId === emp.employee_code ? '1px solid var(--color-accent)' : '1px solid var(--border-color)',
                        color: employeeId === emp.employee_code ? 'var(--color-accent)' : 'var(--text-secondary)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      {emp.employee_code} ({emp.full_name?.split(' ')[0]})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {/* Tab 2: Admin Login */}
        {activeTab === 'admin' && (
          <form onSubmit={handleAdminSubmit} style={{ padding: '24px' }}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="erp-label">Admin Email or Username *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="admin@intelloft.in"
                  className="erp-input"
                  style={{ paddingLeft: '38px' }}
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
                <Shield
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)'
                  }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label className="erp-label" style={{ margin: 0 }}>
                  Admin Password *
                </label>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Supabase Auth or Master Pass
                </span>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter administrator password"
                  className="erp-input"
                  style={{ paddingLeft: '38px', paddingRight: '38px' }}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {isLoading ? 'Authenticating...' : <><span>Login to ERP Workspace</span> <ArrowRight size={16} /></>}
            </button>

            <div style={{ marginTop: '16px', fontSize: '11.5px', color: 'var(--text-secondary)', textAlign: 'center' }}>
              Quick Test: Enter password <strong>admin123</strong> or use your Supabase Auth user.
            </div>
          </form>
        )}
      </div>

      <div style={{ marginTop: '24px', fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center' }}>
        Intelloft Consultancy Services ERP &copy; {new Date().getFullYear()}
      </div>
    </div>
  );
};

export default Login;

