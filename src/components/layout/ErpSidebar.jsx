import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  DollarSign,
  Users,
  CheckSquare,
  Mail,
  Database,
  Moon,
  Sun,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import lightLogo from '../../assets/logo-light.png';
import darkLogo from '../../assets/logo-dark.png';
import { isSupabaseConfigured } from '../../lib/supabase';

const ErpSidebar = ({ theme, toggleTheme, onOpenSettings, isOpen, onCloseMobile }) => {
  const currentLogo = theme === 'dark' ? darkLogo : lightLogo;
  const isLive = isSupabaseConfigured();

  const navItems = [
    { section: 'Overview' },
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { section: 'Finance & Billing' },
    { to: '/billing', label: 'Bills & Invoices', icon: FileText },
    { to: '/receipts', label: 'Payment Receipts', icon: CreditCard },
    { to: '/salary', label: 'Salary Payslips', icon: DollarSign },
    { section: 'Workforce & Operations' },
    { to: '/employees', label: 'Employees (HR)', icon: Users },
    { to: '/tasks', label: 'Tasks (Daily/Weekly)', icon: CheckSquare },
    { section: 'Communications' },
    { to: '/outbox', label: 'Mail Outbox', icon: Mail }
  ];

  return (
    <aside className={`erp-sidebar ${isOpen ? 'open' : ''}`}>
      {/* Brand Header */}
      <div className="erp-sidebar-header">
        <NavLink to="/" className="erp-brand" onClick={onCloseMobile}>
          <img src={currentLogo} alt="Intelloft ERP" className="erp-brand-logo" />
          <span className="erp-brand-badge">ERP</span>
        </NavLink>
      </div>

      {/* Nav Menu */}
      <nav className="erp-sidebar-nav">
        {navItems.map((item, index) => {
          if (item.section) {
            return (
              <div key={index} className="erp-nav-section-title">
                {item.section}
              </div>
            );
          }
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `erp-nav-item ${isActive ? 'active' : ''}`}
              onClick={onCloseMobile}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Footer: Supabase Status & Theme Switcher */}
      <div className="erp-sidebar-footer">
        <button
          type="button"
          className="erp-status-pill"
          style={{ width: '100%', marginBottom: '10px' }}
          onClick={onOpenSettings}
        >
          <span className={`status-dot ${isLive ? 'green' : 'yellow'}`} />
          <div style={{ textAlign: 'left', flex: 1, overflow: 'hidden' }}>
            <div style={{ fontWeight: 600, fontSize: '11.5px', color: 'var(--text-primary)' }}>
              {isLive ? 'Supabase Connected' : 'Demo Mode (Local)'}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
              {isLive ? 'Live backend sync' : 'Click to configure .env'}
            </div>
          </div>
          <Database size={14} color="var(--text-secondary)" />
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            className="btn-icon"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            style={{ padding: '6px 10px', fontSize: '12px', display: 'flex', gap: '6px' }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default ErpSidebar;

