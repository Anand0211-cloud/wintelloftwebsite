import React, { useState, useEffect } from 'react';
import { CreditCard, X, Check, TestTube } from 'lucide-react';
import { dbService } from '../../services/dbService';
import { SAMPLE_DEMO_DATA } from '../../utils/demoHelper';

const CreateReceiptModal = ({ isOpen, onClose, onSuccess, initialInvoice = null }) => {
  if (!isOpen) return null;

  const defaultReceiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [invoices, setInvoices] = useState([]);
  const [isDemo, setIsDemo] = useState(false);
  const [formData, setFormData] = useState({
    receipt_number: defaultReceiptNumber,
    invoice_id: initialInvoice?.id || '',
    invoice_number: initialInvoice?.invoice_number || '',
    client_name: initialInvoice?.client_name || '',
    client_email: initialInvoice?.client_email || '',
    amount: initialInvoice?.grand_total || '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'Bank Transfer',
    transaction_id: '',
    notes: 'Received with thanks. Official payment acknowledgment.'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dbService.getInvoices().then((list) => {
      setInvoices(list || []);
    });
  }, []);

  const handleInvoiceSelect = (invId) => {
    const selected = invoices.find((i) => i.id === invId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        invoice_id: selected.id,
        invoice_number: selected.invoice_number,
        client_name: selected.client_name,
        client_email: selected.client_email,
        amount: selected.grand_total,
        notes: `Payment received against invoice ${selected.invoice_number}. Thank you for your business!`
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        invoice_id: '',
        invoice_number: ''
      }));
    }
  };

  const handleToggleDemo = (checked) => {
    setIsDemo(checked);
    if (checked && !formData.receipt_number.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        receipt_number: `DEMO-${prev.receipt_number}`,
        notes: prev.notes.includes('[DEMO]') ? prev.notes : `[DEMO] ${prev.notes}`
      }));
    } else if (!checked && formData.receipt_number.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        receipt_number: prev.receipt_number.replace('DEMO-', ''),
        notes: prev.notes.replace('[DEMO] ', '')
      }));
    }
  };

  const handleAutoFillDemo = () => {
    const sample = SAMPLE_DEMO_DATA.receipt(initialInvoice);
    setIsDemo(true);
    setFormData(sample);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.client_name || !formData.amount) return;

    setIsSubmitting(true);
    try {
      const finalRecNumber = isDemo && !formData.receipt_number.startsWith('DEMO-')
        ? `DEMO-${formData.receipt_number}`
        : formData.receipt_number;

      const finalNotes = isDemo && !formData.notes.includes('[DEMO]')
        ? `[DEMO] ${formData.notes}`
        : formData.notes;

      const created = await dbService.createReceipt({
        ...formData,
        receipt_number: finalRecNumber,
        notes: finalNotes,
        amount: Number(formData.amount)
      });

      if (onSuccess) onSuccess(created);
      onClose();
    } catch (err) {
      alert(`Error saving receipt: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="icon-badge">
              <CreditCard size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Create Payment Receipt</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Issue official payment confirmation receipt
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
          {/* Demo Toggle Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: isDemo ? 'rgba(234, 179, 8, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              border: isDemo ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid var(--border-color)',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '16px'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: isDemo ? '#eab308' : 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={isDemo}
                onChange={(e) => handleToggleDemo(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#eab308', cursor: 'pointer' }}
              />
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TestTube size={15} /> Set as Test / Demo Receipt
              </span>
            </label>

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '3px 8px', fontSize: '11px', borderColor: '#eab308', color: '#eab308' }}
              onClick={handleAutoFillDemo}
            >
              ⚡ Auto-Fill Demo
            </button>
          </div>

          <div className="form-grid-2" style={{ marginBottom: '14px' }}>
            <div className="form-group">
              <label className="erp-label">Receipt Number *</label>
              <input
                type="text"
                required
                className="erp-input"
                value={formData.receipt_number}
                onChange={(e) => setFormData({ ...formData, receipt_number: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Link to Invoice (Optional)</label>
              <select
                className="erp-input"
                value={formData.invoice_id}
                onChange={(e) => handleInvoiceSelect(e.target.value)}
              >
                <option value="">-- Standalone Receipt --</option>
                {invoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoice_number} - {inv.client_name} (₹{Number(inv.grand_total).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2" style={{ marginBottom: '14px' }}>
            <div className="form-group">
              <label className="erp-label">Client Name *</label>
              <input
                type="text"
                required
                className="erp-input"
                placeholder="Client Name"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Client Email</label>
              <input
                type="email"
                className="erp-input"
                placeholder="client@company.com"
                value={formData.client_email}
                onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-3" style={{ marginBottom: '14px' }}>
            <div className="form-group">
              <label className="erp-label">Amount Received (₹) *</label>
              <input
                type="number"
                min="1"
                step="any"
                required
                className="erp-input"
                placeholder="50000"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Payment Date *</label>
              <input
                type="date"
                required
                className="erp-input"
                value={formData.payment_date}
                onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Payment Method</label>
              <select
                className="erp-input"
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
              >
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="UPI">UPI</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Cheque">Cheque</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '14px' }}>
            <label className="erp-label">Reference Number / Transaction ID (Optional)</label>
            <input
              type="text"
              className="erp-input"
              placeholder="e.g. UTR / Bank Reference Number (leave empty if not available)"
              value={formData.transaction_id}
              onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label className="erp-label">Notes / Remarks</label>
            <textarea
              className="erp-input"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : <><Check size={14} /> {isDemo ? 'Issue Demo Receipt' : 'Issue Receipt'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReceiptModal;
