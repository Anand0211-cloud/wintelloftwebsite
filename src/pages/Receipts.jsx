import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  Eye,
  Mail,
  Download,
  Copy,
  Check,
  Trash2,
  CheckCircle2,
  X
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { isDemoRecord } from '../utils/demoHelper';
import CreateReceiptModal from '../components/modals/CreateReceiptModal';
import DocumentPreviewModal from '../components/modals/DocumentPreviewModal';
import SendEmailModal from '../components/modals/SendEmailModal';
import ClickToCopy from '../components/common/ClickToCopy';

const Receipts = () => {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all'); // all, real, demo
  const [copiedId, setCopiedId] = useState(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [emailDoc, setEmailDoc] = useState(null);

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const data = await dbService.getReceipts();
      setReceipts(data || []);
    } catch (err) {
      console.error('Failed to load receipts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReceipts();
  }, []);

  const handleCopyLink = (receipt) => {
    const url = `${window.location.origin}/view/receipt/${receipt.id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(receipt.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this payment receipt record?')) {
      await dbService.deleteReceipt(id);
      loadReceipts();
    }
  };

  const filteredReceipts = receipts.filter((r) => {
    const isDemo = isDemoRecord(r);
    if (scopeFilter === 'real' && isDemo) return false;
    if (scopeFilter === 'demo' && !isDemo) return false;

    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      r.receipt_number?.toLowerCase().includes(q) ||
      r.client_name?.toLowerCase().includes(q) ||
      r.invoice_number?.toLowerCase().includes(q) ||
      r.transaction_id?.toLowerCase().includes(q)
    );
  });

  const realReceipts = receipts.filter((r) => !isDemoRecord(r));
  const metricsSource = scopeFilter === 'demo' ? receipts.filter(isDemoRecord) : realReceipts;
  const totalCollected = metricsSource.reduce((acc, r) => acc + Number(r.amount || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Payment Acknowledgment Receipts</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Official proof of payment documentation for bank reconciliation and client records
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsCreateOpen(true)}
          style={{ padding: '9px 18px' }}
        >
          <Plus size={15} /> Issue New Receipt
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="metrics-grid" style={{ marginBottom: '24px' }}>
        <div className="metric-card" style={{ padding: '16px 20px' }}>
          <div className="metric-title" style={{ fontSize: '12px', color: '#22c55e' }}>
            {scopeFilter === 'demo' ? '🧪 Demo Collected' : 'Total Collected (Real)'}
          </div>
          <div className="metric-value" style={{ fontSize: '24px', margin: '4px 0', color: '#22c55e' }}>
            ₹{totalCollected.toLocaleString('en-IN')}
          </div>
          <div className="metric-meta">{metricsSource.length} Receipts Issued</div>
        </div>
      </div>

      {/* Unified Toolbar & Filters */}
      <div className="erp-card" style={{ marginBottom: '24px' }}>
        <div className="erp-toolbar">
          <div className="erp-toolbar-row">
            <div className="erp-search-box">
              <Search size={15} className="erp-search-icon" />
              <input
                type="text"
                placeholder="Search by receipt #, client or transaction ID..."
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
                  All ({receipts.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'real' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('real')}
                >
                  🏢 Real ({receipts.filter((r) => !isDemoRecord(r)).length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scopeFilter === 'demo' ? 'active' : ''}`}
                  onClick={() => setScopeFilter('demo')}
                >
                  🧪 Demo ({receipts.filter((r) => isDemoRecord(r)).length})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="erp-card">
        <div className="erp-table-container">
          <table className="erp-table has-sticky-status">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Client Name</th>
                <th>Invoice Ref</th>
                <th>Payment Date</th>
                <th>Method</th>
                <th>Reference # / Txn ID</th>
                <th>Amount Received (₹)</th>
                <th className="col-status">Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReceipts.map((rec) => (
                <tr key={rec.id}>
                  <td>
                    <ClickToCopy
                      text={rec.receipt_number}
                      label="Receipt #"
                      style={{ fontWeight: 700, fontFamily: 'monospace', color: '#22c55e' }}
                      badge={isDemoRecord(rec) ? <span className="demo-pill">🧪 DEMO</span> : null}
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{rec.client_name}</td>
                  <td>
                    {rec.invoice_number ? (
                      <ClickToCopy
                        text={rec.invoice_number}
                        label="Invoice Ref"
                        style={{
                          fontSize: '12px',
                          background: 'rgba(255, 255, 255, 0.05)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontFamily: 'monospace'
                        }}
                      />
                    ) : (
                      <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Standalone</span>
                    )}
                  </td>
                  <td style={{ fontSize: '13px' }}>{rec.payment_date}</td>
                  <td>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {rec.payment_method || 'Bank Transfer'}
                    </span>
                  </td>
                  <td>
                    {rec.transaction_id ? (
                      <ClickToCopy
                        text={rec.transaction_id}
                        label="Reference #"
                        style={{ fontSize: '12px', fontFamily: 'monospace' }}
                      />
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>—</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 700, fontSize: '15px', color: '#22c55e' }}>
                    ₹{Number(rec.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="col-status">
                    <span className="badge badge-paid">Received</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions-cell">
                      <button
                        className="btn-icon"
                        title="Preview & Print"
                        onClick={() => setPreviewDoc(rec)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        className="btn-icon"
                        title="Send via Email"
                        onClick={() => setEmailDoc(rec)}
                      >
                        <Mail size={15} />
                      </button>

                      <button
                        className="btn-icon"
                        title="Copy Shareable Link"
                        onClick={() => handleCopyLink(rec)}
                      >
                        {copiedId === rec.id ? <Check size={15} color="#22c55e" /> : <Copy size={15} />}
                      </button>

                      <button
                        className="btn-icon"
                        title="Delete Receipt"
                        onClick={() => handleDelete(rec.id)}
                      >
                        <Trash2 size={15} color="#ef4444" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReceipts.length === 0 && (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>
                    No payment receipts found. Click "+ Issue New Receipt" to record a payment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateReceiptModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => loadReceipts()}
      />

      <DocumentPreviewModal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        documentType="receipt"
        documentData={previewDoc}
      />

      <SendEmailModal
        isOpen={Boolean(emailDoc)}
        onClose={() => setEmailDoc(null)}
        documentType="receipt"
        documentData={emailDoc}
      />
    </div>
  );
};

export default Receipts;

