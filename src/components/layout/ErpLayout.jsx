import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ErpSidebar from './ErpSidebar';
import ErpHeader from './ErpHeader';
import SupabaseSettingsModal from '../modals/SupabaseSettingsModal';

const ErpLayout = ({ theme, toggleTheme }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = (path) => {
    if (path === '/') return 'Executive Dashboard';
    if (path.startsWith('/billing')) return 'Bills & Invoicing';
    if (path.startsWith('/receipts')) return 'Payment Receipts';
    if (path.startsWith('/salary')) return 'Salary Receipts & Payslips';
    if (path.startsWith('/employees')) return 'Employee Directory & HR';
    if (path.startsWith('/tasks')) return 'Task Management';
    if (path.startsWith('/outbox')) return 'Mail System & Outbox';
    return 'ERP Management Portal';
  };

  return (
    <div className="erp-container">
      <ErpSidebar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="erp-main">
        <ErpHeader
          pageTitle={getPageTitle(location.pathname)}
          onToggleMobileMenu={() => setIsMobileOpen((prev) => !prev)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <main className="erp-content">
          <Outlet />
        </main>
      </div>

      <SupabaseSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};

export default ErpLayout;

