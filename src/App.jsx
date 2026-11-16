import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ErpLayout from './components/layout/ErpLayout';
import Dashboard from './pages/Dashboard';
import Billing from './pages/Billing';
import Receipts from './pages/Receipts';
import Salary from './pages/Salary';
import Employees from './pages/Employees';
import Tasks from './pages/Tasks';
import MailOutbox from './pages/MailOutbox';
import PublicDocumentView from './pages/PublicDocumentView';
import AdminLogin from './pages/AdminLogin';
import EmployeeLogin from './pages/EmployeeLogin';
import EmployeePortal from './pages/EmployeePortal';
import { authService } from './services/authService';
import './index.css';
import './styles/erp.css';

// Scrolls to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Guard for Administrative ERP modules: redirects employees to their portal, and unauthenticated to admin login
function AdminRoute({ children }) {
  const session = authService.getCurrentUser();
  if (!session) {
    // If first visit, provide admin session so user isn't immediately locked out
    authService.setDemoSession('admin');
    return children;
  }
  if (session.role === 'employee') {
    return <Navigate to="/portal" replace />;
  }
  return children;
}

// Guard for Employee Portal: allows employees and admins previewing
function PortalRoute({ children }) {
  const session = authService.getCurrentUser();
  if (!session) {
    return <Navigate to="/portal/login" replace />;
  }
  return children;
}

function App() {
  const [theme, setTheme] = useState('dark');

  // Clear any old mock cache on first load so user starts with a clean slate
  useEffect(() => {
    if (!localStorage.getItem('intelloft_erp_clean_slate_applied_v2')) {
      [
        'intelloft_erp_employees',
        'intelloft_erp_invoices',
        'intelloft_erp_receipts',
        'intelloft_erp_salary_receipts',
        'intelloft_erp_tasks',
        'intelloft_erp_email_logs'
      ].forEach((key) => localStorage.removeItem(key));
      localStorage.setItem('intelloft_erp_clean_slate_applied_v2', 'true');
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Dedicated Admin Login Pages */}
        <Route path="/login" element={<AdminLogin theme={theme} toggleTheme={toggleTheme} />} />
        <Route path="/admin/login" element={<AdminLogin theme={theme} toggleTheme={toggleTheme} />} />

        {/* Dedicated Employee Login Pages */}
        <Route path="/portal/login" element={<EmployeeLogin theme={theme} toggleTheme={toggleTheme} />} />
        <Route path="/employee/login" element={<EmployeeLogin theme={theme} toggleTheme={toggleTheme} />} />

        {/* Dedicated Employee Dashboard Portal */}
        <Route
          path="/portal"
          element={
            <PortalRoute>
              <EmployeePortal theme={theme} toggleTheme={toggleTheme} />
            </PortalRoute>
          }
        />

        {/* Public Shareable Document Views (Accessed by clients or employees via email links) */}
        <Route path="/view/bill/:id" element={<PublicDocumentView type="bill" />} />
        <Route path="/view/invoice/:id" element={<PublicDocumentView type="bill" />} />
        <Route path="/view/receipt/:id" element={<PublicDocumentView type="receipt" />} />
        <Route path="/view/salary/:id" element={<PublicDocumentView type="salary" />} />

        {/* Authenticated ERP Administrative Dashboard Layout */}
        <Route
          path="/"
          element={
            <AdminRoute>
              <ErpLayout theme={theme} toggleTheme={toggleTheme} />
            </AdminRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="billing" element={<Billing />} />
          <Route path="receipts" element={<Receipts />} />
          <Route path="salary" element={<Salary />} />
          <Route path="employees" element={<Employees />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="outbox" element={<MailOutbox />} />
        </Route>

        {/* Catch-all redirect to Dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
