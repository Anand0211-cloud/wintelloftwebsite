import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Search,
  Eye,
  Mail,
  Download,
  Copy,
  Check,
  CreditCard,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  X
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { isDemoRecord } from '../utils/demoHelper';
import CreateInvoiceModal from '../components/modals/CreateInvoiceModal';
import CreateReceiptModal from '../components/modals/CreateReceiptModal';
import DocumentPreviewModal from '../components/modals/DocumentPreviewModal';
import SendEmailModal from '../components/modals/SendEmailModal';
import { downloadElementAsPdf } from '../utils/pdfGenerator';
import InvoiceTemplate from '../components/templates/InvoiceTemplate';
import ClickToCopy from '../components/common/ClickToCopy';

const Billing = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // all, paid, pending, overdue, draft
  const [scopeFilter, setScopeFilter] = useState('all'); // all, real, demo
  const [copiedId, setCopiedId] = useState(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [emailDoc, setEmailDoc] = useState(null);
  const [receiptInvoice, setReceiptInvoice] = useState(null);

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const data = await dbService.getInvoices();
      setInvoices(data || []);
    } catch (err) {
      console.error('Failed to load invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const handleCopyLink = (invoice) => {
    const url = `${window.location.origin}/view/bill/${invoice.id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(invoice.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      await dbService.deleteInvoice(id);
      loadInvoices();
    }
  };

  // Filter invoices
  const filteredInvoices = invoices.filter((inv) => {
    const isDemo = isDemoRecord(inv);
    if (scopeFilter === 'real' && isDemo) return false;
    if (scopeFilter === 'demo' && !isDemo) return false;

    const matchesTab = activeTab === 'all' || inv.status === activeTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      inv.invoice_number?.toLowerCase().includes(q) ||
      inv.client_name?.toLowerCase().includes(q) ||
      inv.client_company?.toLowerCase().includes(q) ||
      inv.client_email?.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  // Calculate real vs demo metrics
  const realInvoices = invoices.filter((i) => !isDemoRecord(i));
  const metricsSource = scopeFilter === 'demo' ? invoices.filter(isDemoRecord) : realInvoices;

  const totalInvoiced = metricsSource.reduce((acc, i) => acc + Number(i.grand_total || 0), 0);
  const totalPaid = metricsSource.filter((i) => i.status === 'paid').reduce((acc, i) => acc + Number(i.grand_total || 0), 0);
  const totalPending = metricsSource.filter((i) => i.status === 'pending' || i.status === 'overdue').reduce((acc, i) => acc + Number(i.grand_total || 0), 0);

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Client Billing & Invoicing</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Create bills, track receivables, generate print-ready PDFs & dispatch via email
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsCreateOpen(true)}
          style={{ padding: '9px 18px' }}
        >
          <Plus size={15} /> Create New Bill
        </button>
      </div>

      {/* Mini Stats Grid */}
      <div className="metrics-grid" style={{ marginBottom: '24px' }}>
        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px' }}>
            {scopeFilter === 'demo' ? '🧪 Demo Invoiced' : 'Total Invoiced (Real)'}
          </div>
          <div className="metric-value" style={{ fontSize: '22px', margin: '4px 0' }}>
            ₹{totalInvoiced.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{metricsSource.length} Bills Total</div>
        </div>

        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px', color: '#22c55e' }}>
            {scopeFilter === 'demo' ? '🧪 Demo Paid' : 'Paid Revenue (Real)'}
          </div>
          <div className="metric-value" style={{ fontSize: '22px', margin: '4px 0', color: '#22c55e' }}>
            ₹{totalPaid.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{metricsSource.filter((i) => i.status === 'paid').length} Cleared</div>
        </div>

        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px', color: '#eab308' }}>
            {scopeFilter === 'demo' ? '🧪 Demo Pending' : 'Pending Receivables (Real)'}
          </div>
          <div className="metric-value" style={{ fontSize: '22px', margin: '4px 0', color: '#eab308' }}>
            ₹{totalPending.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{metricsSource.filter((i) => i.status === 'pending' || i.status === 'overdue').length} Awaiting Payment</div>
        </div>
      </div>

      {/* Unified Toolbar & Filters */}
      <div className="erp-card" style={{ marginBottom: '24px' }}>
        <div className="erp-toolbar">
          {/* Row 1: Search & Right Scope Filter */}
          <div className="erp-toolbar-row">
            <div className="erp-search-box">
              <Search size={15} className="erp-search-icon" />
              <input
                type="text"
                placeholder="Search by client or invoice #..."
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
                  All ({invoices.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'real' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('real')}
                >
                  🏢 Real ({invoices.filter((i) => !isDemoRecord(i)).length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'demo' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('demo')}
                >
                  🧪 Demo ({invoices.filter((i) => isDemoRecord(i)).length})
                </button>
              </div>
            </div>
          </div>

          <div className="erp-toolbar-divider" />

          {/* Row 2: Status Tabs */}
          <div className="erp-toolbar-row">
            <div className="tabs-group">
              {['all', 'paid', 'pending', 'overdue', 'draft'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="erp-card">
        <div className="erp-table-container">
          <table className="erp-table has-sticky-status">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client Name & Company</th>
                <th>Invoice Date</th>
                <th>Due Date</th>
                <th>Amount (₹)</th>
                <th className="col-status">Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td>
                    <ClickToCopy
                      text={inv.invoice_number}
                      label="Invoice #"
                      style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-accent)' }}
                      badge={isDemoRecord(inv) ? <span className="demo-pill">🧪 DEMO</span> : null}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{inv.client_name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {inv.client_company || inv.client_email}
                    </div>
                  </td>
                  <td style={{ fontSize: '13px' }}>{inv.invoice_date}</td>
                  <td style={{ fontSize: '13px' }}>{inv.due_date}</td>
                  <td style={{ fontWeight: 700, fontSize: '15px' }}>
                    ₹{Number(inv.grand_total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    {Number(inv.tax_total) > 0 && (
                      <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        incl. {inv.tax_name || 'Tax'} (₹{Number(inv.tax_total).toLocaleString('en-IN')})
                      </div>
                    )}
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
                        onClick={() => setPreviewDoc(inv)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        className="btn-icon"
                        title="Send via Email"
                        onClick={() => setEmailDoc(inv)}
                      >
                        <Mail size={15} />
                      </button>

                      <button
                        className="btn-icon"
                        title="Copy Shareable Link"
                        onClick={() => handleCopyLink(inv)}
                      >
                        {copiedId === inv.id ? <Check size={15} color="#22c55e" /> : <Copy size={15} />}
                      </button>

                      {inv.status !== 'paid' && (
                        <button
                          className="btn-icon"
                          title="Issue Payment Receipt"
                          style={{ color: '#22c55e' }}
                          onClick={() => setReceiptInvoice(inv)}
                        >
                          <CreditCard size={15} />
                        </button>
                      )}

                      <button
                        className="btn-icon"
                        title="Delete Invoice"
                        onClick={() => handleDelete(inv.id)}
                      >
                        <Trash2 size={15} color="#ef4444" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>
                    {searchQuery ? 'No invoices match your search query.' : 'No invoices found in this view.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateInvoiceModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => loadInvoices()}
      />

      <CreateReceiptModal
        isOpen={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        initialInvoice={receiptInvoice}
        onSuccess={() => {
          setReceiptInvoice(null);
          loadInvoices();
        }}
      />

      <DocumentPreviewModal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        documentType="bill"
        documentData={previewDoc}
      />

      <SendEmailModal
        isOpen={Boolean(emailDoc)}
        onClose={() => setEmailDoc(null)}
        documentType="bill"
        documentData={emailDoc}
      />
    </div>
  );
};

export default Billing;

