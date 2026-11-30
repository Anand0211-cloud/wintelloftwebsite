import React, { useState } from 'react';
import { Plus, Trash2, X, FileText, Check, Percent, Sparkles, TestTube } from 'lucide-react';
import { dbService } from '../../services/dbService';
import { SAMPLE_DEMO_DATA } from '../../utils/demoHelper';

const CreateInvoiceModal = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;

  const defaultInvoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [isDemo, setIsDemo] = useState(false);
  const [formData, setFormData] = useState({
    invoice_number: defaultInvoiceNumber,
    client_name: '',
    client_company: '',
    client_email: '',
    client_phone: '',
    client_address: '',
    client_gst: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    status: 'pending',
    currency: 'INR',
    tax_name: 'No Tax',
    tax_percent: 0,
    notes: 'Payment amount is mutually agreed between both parties. Please remit payment via bank transfer.',
    payment_terms: 'Due within 15 days of invoice date.'
  });

  const [items, setItems] = useState([
    { id: 'item-1', description: 'Enterprise Web & ERP Development', qty: 1, unit_price: 30000, tax_percent: 0 }
  ]);
  const [discountTotal, setDiscountTotal] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compute totals
  const subtotal = items.reduce((acc, it) => acc + (Number(it.qty || 0) * Number(it.unit_price || 0)), 0);
  const taxTotal = items.reduce(
    (acc, it) => acc + ((Number(it.qty || 0) * Number(it.unit_price || 0) * Number(it.tax_percent !== undefined ? it.tax_percent : formData.tax_percent || 0)) / 100),
    0
  );
  const grandTotal = Math.max(0, subtotal + taxTotal - Number(discountTotal || 0));

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const handleToggleDemo = (checked) => {
    setIsDemo(checked);
    if (checked && !formData.invoice_number.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        invoice_number: `DEMO-${prev.invoice_number}`,
        notes: prev.notes.includes('[DEMO]') ? prev.notes : `[DEMO] ${prev.notes}`
      }));
    } else if (!checked && formData.invoice_number.startsWith('DEMO-')) {
      setFormData((prev) => ({
        ...prev,
        invoice_number: prev.invoice_number.replace('DEMO-', ''),
        notes: prev.notes.replace('[DEMO] ', '')
      }));
    }
  };

  const handleAutoFillDemo = () => {
    const sample = SAMPLE_DEMO_DATA.invoice();
    setIsDemo(true);
    setFormData({
      invoice_number: sample.invoice_number,
      client_name: sample.client_name,
      client_company: sample.client_company,
      client_email: sample.client_email,
      client_phone: sample.client_phone,
      client_address: sample.client_address,
      client_gst: sample.client_gst,
      invoice_date: sample.invoice_date,
      due_date: sample.due_date,
      status: sample.status,
      currency: sample.currency,
      tax_name: sample.tax_name,
      tax_percent: sample.tax_percent,
      notes: sample.notes,
      payment_terms: sample.payment_terms
    });
    setItems(sample.items);
  };

  const applyGlobalTax = (name, percent) => {
    setFormData((prev) => {
      let updatedNotes = prev.notes;
      if (percent === 0) {
        if (!updatedNotes || updatedNotes.includes('Thank you for your business')) {
          updatedNotes = 'Payment amount is mutually agreed between both parties. Please remit payment via bank transfer.';
        }
      }
      return { ...prev, tax_name: name, tax_percent: percent, notes: updatedNotes };
    });
    setItems((prev) => prev.map((it) => ({ ...it, tax_percent: percent })));
  };

  const addItem = () => {
    setItems([
      ...items,
      { id: `item-${Date.now()}`, description: '', qty: 1, unit_price: 0, tax_percent: formData.tax_percent }
    ]);
  };

  const removeItem = (index) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.client_name || items.length === 0) return;

    setIsSubmitting(true);
    try {
      const formattedItems = items.map((it) => ({
        ...it,
        amount: Number(it.qty || 0) * Number(it.unit_price || 0)
      }));

      const finalInvNumber = isDemo && !formData.invoice_number.startsWith('DEMO-')
        ? `DEMO-${formData.invoice_number}`
        : formData.invoice_number;

      const finalNotes = isDemo && !formData.notes.includes('[DEMO]')
        ? `[DEMO] ${formData.notes}`
        : formData.notes;

      const newInvoice = await dbService.createInvoice({
        ...formData,
        invoice_number: finalInvNumber,
        notes: finalNotes,
        items: formattedItems,
        subtotal,
        tax_total: taxTotal,
        discount_total: Number(discountTotal || 0),
        grand_total: grandTotal
      });

      if (onSuccess) onSuccess(newInvoice);
      onClose();
    } catch (err) {
      alert(`Error saving invoice: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="icon-badge">
              <FileText size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Create New Bill / Tax Invoice</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Generate official client invoice with customizable tax (GST, TDS, VAT)
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {/* Demo Mode Switch Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: isDemo ? 'rgba(234, 179, 8, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              border: isDemo ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid var(--border-color)',
              borderRadius: '6px',
              padding: '10px 14px',
              marginBottom: '18px',
              transition: 'all 0.2s'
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
                <TestTube size={15} /> Set as Test / Demo Bill (Excluded from real business metrics)
              </span>
            </label>

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '4px 10px', fontSize: '11.5px', borderColor: '#eab308', color: '#eab308' }}
              onClick={handleAutoFillDemo}
            >
              ⚡ Auto-Fill Demo Data
            </button>
          </div>

          {/* Row 1: Invoice metadata */}
          <div className="form-grid-3" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="erp-label">Invoice Number *</label>
              <input
                type="text"
                required
                className="erp-input"
                value={formData.invoice_number}
                onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Invoice Date *</label>
              <input
                type="date"
                required
                className="erp-input"
                value={formData.invoice_date}
                onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Due Date *</label>
              <input
                type="date"
                required
                className="erp-input"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>
          </div>

          {/* Row 2: Client Info */}
          <div className="form-grid-3" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="erp-label">Client Name *</label>
              <input
                type="text"
                required
                placeholder="Client Name / Organization"
                className="erp-input"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Client Company</label>
              <input
                type="text"
                placeholder="Company Name"
                className="erp-input"
                value={formData.client_company}
                onChange={(e) => setFormData({ ...formData, client_company: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Client Email</label>
              <input
                type="email"
                placeholder="client@company.com"
                className="erp-input"
                value={formData.client_email}
                onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-3" style={{ marginBottom: '20px' }}>
            <div className="form-group">
              <label className="erp-label">Client Phone</label>
              <input
                type="text"
                placeholder="+91 98765 43210"
                className="erp-input"
                value={formData.client_phone}
                onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Client PAN / Tax ID</label>
              <input
                type="text"
                placeholder="e.g. ABCDE1234F"
                className="erp-input"
                value={formData.client_gst}
                onChange={(e) => setFormData({ ...formData, client_gst: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="erp-label">Status</label>
              <select
                className="erp-input"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="draft">Draft</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* Tax Configuration Bar */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '20px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
              <label className="erp-label" style={{ margin: 0, fontWeight: 700, color: 'var(--color-accent)' }}>
                Tax Specification (No Tax, TDS, Custom)
              </label>

              {/* Quick Tax Presets */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {[
                  { name: 'No Tax', rate: 0 },
                  { name: 'TDS', rate: 10 },
                  { name: 'GST', rate: 18 },
                  { name: 'GST', rate: 12 },
                  { name: 'GST', rate: 5 },
                  { name: 'VAT', rate: 5 }
                ].map((preset) => (
                  <button
                    key={`${preset.name}-${preset.rate}`}
                    type="button"
                    style={{
                      background:
                        formData.tax_name === preset.name && formData.tax_percent === preset.rate
                          ? 'var(--color-accent)'
                          : 'rgba(255, 255, 255, 0.05)',
                      color:
                        formData.tax_name === preset.name && formData.tax_percent === preset.rate
                          ? '#fff'
                          : 'var(--text-secondary)',
                      border: '1px solid var(--border-color)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                    onClick={() => applyGlobalTax(preset.name, preset.rate)}
                  >
                    {preset.name} ({preset.rate}%)
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '12px' }}>
              <div>
                <label className="erp-label">Tax Name / Label</label>
                <input
                  type="text"
                  placeholder="e.g. GST, CGST + SGST, TDS, VAT, Sales Tax"
                  className="erp-input"
                  value={formData.tax_name}
                  onChange={(e) => setFormData({ ...formData, tax_name: e.target.value })}
                />
              </div>
              <div>
                <label className="erp-label">Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="erp-input"
                  value={formData.tax_percent}
                  onChange={(e) => {
                    const r = Number(e.target.value);
                    setFormData({ ...formData, tax_percent: r });
                    setItems((prev) => prev.map((it) => ({ ...it, tax_percent: r })));
                  }}
                />
              </div>
            </div>
          </div>

          {/* Line items section */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="erp-label" style={{ margin: 0, fontWeight: 700 }}>Line Items & Deliverables</label>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 12px', fontSize: '12px' }}
                onClick={addItem}
              >
                <Plus size={13} /> Add Line Item
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {items.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '3fr 1fr 1.5fr 1fr 1fr auto',
                    gap: '8px',
                    alignItems: 'center',
                    background: 'rgba(255, 255, 255, 0.02)',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <input
                    type="text"
                    required
                    placeholder="Description of deliverable"
                    className="erp-input"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  />
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Qty"
                    className="erp-input"
                    value={item.qty}
                    onChange={(e) => handleItemChange(index, 'qty', e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    placeholder="Unit Price (₹)"
                    className="erp-input"
                    value={item.unit_price}
                    onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Tax %"
                    className="erp-input"
                    value={item.tax_percent}
                    onChange={(e) => handleItemChange(index, 'tax_percent', e.target.value)}
                    title={`${formData.tax_name || 'Tax'} %`}
                  />
                  <div style={{ textAlign: 'right', fontWeight: 600, fontSize: '13px' }}>
                    ₹{((Number(item.qty || 0) * Number(item.unit_price || 0))).toLocaleString('en-IN')}
                  </div>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => removeItem(index)}
                    title="Remove item"
                    disabled={items.length <= 1}
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-color)',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}
          >
            <div style={{ flex: 1, marginRight: '24px' }}>
              <label className="erp-label">Notes / Instructions</label>
              <textarea
                className="erp-input"
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
            <div style={{ width: '280px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal:</span>
                <span>₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {formData.tax_name || 'Tax'} ({formData.tax_percent || 0}%):
                </span>
                <span>₹{taxTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Discount:</span>
                <input
                  type="number"
                  min="0"
                  className="erp-input"
                  style={{ width: '100px', padding: '4px 8px', textAlign: 'right' }}
                  value={discountTotal}
                  onChange={(e) => setDiscountTotal(e.target.value)}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '16px',
                  fontWeight: 800,
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '8px',
                  marginTop: '8px',
                  color: 'var(--color-accent)'
                }}
              >
                <span>Grand Total:</span>
                <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : <><Check size={14} /> {isDemo ? 'Save Demo Bill' : 'Save & Generate Bill'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateInvoiceModal;
