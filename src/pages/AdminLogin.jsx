import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Lock,
  Shield,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Briefcase,
  Moon,
  Sun
} from 'lucide-react';
import lightLogo from '../assets/logo-light.png';
import darkLogo from '../assets/logo-dark.png';
import { authService } from '../services/authService';

const AdminLogin = ({ theme = 'dark', toggleTheme }) => {
  const navigate = useNavigate();
  const currentLogo = theme === 'dark' ? darkLogo : lightLogo;

  const defaultAdminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@intelloft.in';
  const defaultAdminPass = import.meta.env.VITE_ADMIN_PASSWORD || '';

  const [adminEmail, setAdminEmail] = useState(defaultAdminEmail);
  const [adminPassword, setAdminPassword] = useState(defaultAdminPass);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const session = authService.getCurrentUser();
    if (session) {
      if (session.role === 'admin') {
        navigate('/', { replace: true });
      } else if (session.role === 'employee') {
        navigate('/portal', { replace: true });
      }
    }
  }, []);

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      await authService.loginAdmin({
        email: adminEmail,
        password: adminPassword
      });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to authenticate admin');
    } finally {
      setIsLoading(false);
    }
  };

  const isLight = theme === 'light';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        background: isLight
          ? 'linear-gradient(135deg, #f8fafc 0%, #edf2f7 50%, #f1f5f9 100%)'
          : 'radial-gradient(ellipse at top, #0f172a 0%, #070a0f 100%)',
        color: isLight ? '#0f172a' : '#ffffff',
        transition: 'background 0.3s ease'
      }}
    >
      {/* Top right theme toggle */}
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10 }}>
        {toggleTheme && (
          <button
            type="button"
            onClick={toggleTheme}
            style={{
              padding: '8px 14px',
              borderRadius: '24px',
              border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255, 255, 255, 0.15)',
              background: isLight ? '#ffffff' : 'rgba(255, 255, 255, 0.05)',
              color: isLight ? '#0f172a' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: isLight ? '0 2px 5px rgba(0,0,0,0.05)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            {isLight ? <Moon size={14} color="#0f172a" /> : <Sun size={14} color="#f59e0b" />}
            <span>{isLight ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        )}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: isLight ? '#ffffff' : '#111827',
          border: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          boxShadow: isLight
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.08), 0 0 30px rgba(20, 158, 209, 0.05)'
            : '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(20, 158, 209, 0.08)',
          overflow: 'hidden'
        }}
      >
        {/* Header with Logo */}
        <div
          style={{
            padding: '36px 32px 24px',
            textAlign: 'center',
            background: isLight
              ? 'linear-gradient(180deg, rgba(20, 158, 209, 0.07) 0%, rgba(255, 255, 255, 0.8) 100%)'
              : 'linear-gradient(180deg, rgba(20, 158, 209, 0.1) 0%, transparent 100%)',
            borderBottom: isLight ? '1px solid #f1f5f9' : '1px solid rgba(255, 255, 255, 0.07)'
          }}
        >
          {/* Centered Logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <img
              src={currentLogo}
              alt="Intelloft ERP"
              style={{ height: '36px', maxWidth: '210px', objectFit: 'contain', display: 'block' }}
            />
          </div>

          {/* Centered Badge */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(20, 158, 209, 0.12)',
                border: '1px solid rgba(20, 158, 209, 0.35)',
                color: 'var(--color-accent)',
                padding: '4px 12px',
                borderRadius: '16px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.6px'
              }}
            >
              <Shield size={13} />
              <span>ADMINISTRATOR LOGIN</span>
            </span>
          </div>

          <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.3px', color: isLight ? '#0f172a' : '#ffffff' }}>
            Executive ERP Portal
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: isLight ? '#64748b' : '#94a3b8' }}>
            Sign in to manage billing, payroll, clients, and operations
          </p>
        </div>

        {/* Error message banner */}
        {errorMsg && (
          <div
            style={{
              margin: '16px 28px 0',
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

        {/* Admin Login Form */}
        <form onSubmit={handleAdminSubmit} style={{ padding: '24px 28px' }}>
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="erp-label" style={{ color: isLight ? '#334155' : 'var(--text-secondary)' }}>
              Admin Email or Username *
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                required
                placeholder="admin@intelloft.in"
                className="erp-input"
                style={{
                  paddingLeft: '40px',
                  height: '44px',
                  borderRadius: '8px',
                  background: isLight ? '#ffffff' : 'rgba(255, 255, 255, 0.04)',
                  borderColor: isLight ? '#cbd5e1' : 'var(--border-color)',
                  color: isLight ? '#0f172a' : '#ffffff'
                }}
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
              <Shield
                size={16}
                style={{
                  position: 'absolute',
                  left: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: isLight ? '#64748b' : 'var(--text-secondary)'
                }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label className="erp-label" style={{ margin: 0, color: isLight ? '#334155' : 'var(--text-secondary)' }}>
                Admin Password *
              </label>
              <span style={{ fontSize: '11px', color: isLight ? '#64748b' : 'var(--text-secondary)' }}>
                Configured in .env / Supabase
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter administrator password"
                className="erp-input"
                style={{
                  paddingLeft: '40px',
                  paddingRight: '40px',
                  height: '44px',
                  borderRadius: '8px',
                  background: isLight ? '#ffffff' : 'rgba(255, 255, 255, 0.04)',
                  borderColor: isLight ? '#cbd5e1' : 'var(--border-color)',
                  color: isLight ? '#0f172a' : '#ffffff'
                }}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: isLight ? '#64748b' : 'var(--text-secondary)'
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
                  color: isLight ? '#64748b' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '4px'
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
              height: '46px',
              fontSize: '14.5px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              borderRadius: '8px',
              boxShadow: '0 4px 18px rgba(20, 158, 209, 0.35)'
            }}
          >
            {isLoading ? 'Authenticating...' : <><span>Login to ERP Workspace</span> <ArrowRight size={16} /></>}
          </button>
        </form>

        {/* Link to Employee Portal Login */}
        <div
          style={{
            padding: '16px 28px',
            background: isLight ? '#f8fafc' : 'rgba(0, 0, 0, 0.25)',
            borderTop: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12.5px'
          }}
        >
          <span style={{ color: isLight ? '#64748b' : '#94a3b8' }}>
            Are you a team member?
          </span>
          <Link
            to="/portal/login"
            style={{
              color: 'var(--color-accent)',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <Briefcase size={14} />
            <span>Employee Login</span>
          </Link>
        </div>
      </div>

      <div style={{ marginTop: '24px', fontSize: '12px', color: isLight ? '#64748b' : 'var(--text-secondary)', textAlign: 'center' }}>
        Intelloft Consultancy Services ERP &copy; {new Date().getFullYear()}
      </div>
    </div>
  );
};

export default AdminLogin;
