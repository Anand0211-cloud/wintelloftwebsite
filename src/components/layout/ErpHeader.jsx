import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Briefcase, LogOut, Shield } from 'lucide-react';
import { authService } from '../../services/authService';

const ErpHeader = ({ pageTitle, onToggleMobileMenu, onOpenSettings, quickActions }) => {
  const navigate = useNavigate();
  const session = authService.getCurrentUser();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  return (
    <header className="erp-header">
      <div className="erp-header-left">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          style={{ display: 'none' }}
          className="mobile-menu-trigger btn-icon"
        >
          <Menu size={20} />
        </button>
        <h1 className="erp-page-title">{pageTitle || 'ERP Portal'}</h1>
      </div>

      <div className="erp-header-actions">
        {quickActions}

        {/* Shortcut to Employee Dashboard view */}
        <Link
          to="/portal"
          className="btn btn-outline"
          style={{ padding: '8px 12px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
          title="Open Employee Portal"
        >
          <Briefcase size={14} color="var(--color-accent)" />
          <span>Employee Portal</span>
        </Link>

        {/* User Badge & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderLeft: '1px solid var(--border-color)', paddingLeft: '12px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: 'var(--text-secondary)'
            }}
          >
            <Shield size={13} color="#22c55e" />
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Admin</span>
          </div>

          <button
            type="button"
            className="btn-icon"
            onClick={handleLogout}
            title="Sign out of ERP"
            style={{ padding: '6px 8px', borderRadius: '4px' }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default ErpHeader;
