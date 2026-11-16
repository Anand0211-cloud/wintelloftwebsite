import React from 'react';
import { numberToWords } from '../../utils/pdfGenerator';
import { getSupabaseStampUrl } from '../../services/dbService';
import lightLogo from '../../assets/logo-light.png';
import hdfcQrImg from '../../assets/hdfc-upi-qr.png';
import './templates.css';

const InvoiceTemplate = ({ invoice, id = 'invoice-document' }) => {
  if (!invoice) return null;

  const stampUrl = getSupabaseStampUrl();

  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const currencySymbol = invoice.currency === 'USD' ? '$' : '₹';

  const formatMoney = (val) => {
    return `${currencySymbol}${Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const bank = invoice.bank_details || {
    bank_name: 'HDFC Bank',
    account_name: 'INTELLOFT CONSULTANCY SERVICES',
    account_no: '50200125881681',
    ifsc_code: 'HDFC0000340',
    branch: 'MODEL TOWN JALANDHAR',
    account_type: 'Current Account',
    upi_id: '9417862802@hdfc'
  };

  const taxName = invoice.tax_name || invoice.items?.[0]?.tax_name || 'Tax / GST';
  const taxPercent = invoice.tax_percent !== undefined ? invoice.tax_percent : (invoice.items?.[0]?.tax_percent !== undefined ? invoice.items[0].tax_percent : 0);
  const isNoTax = Number(taxPercent || 0) === 0 || Number(invoice.tax_total || 0) === 0 || (taxName && taxName.toLowerCase().includes('no tax'));
  const docTitle = isNoTax ? 'INVOICE' : 'TAX INVOICE';

  // Format client-facing notes (strip internal technical tags and ensure clean mutual agreement text)
  const rawNotes = invoice.notes || '';
  let cleanNotes = rawNotes
    .replace(/\[Tax:\s*[^\]]+\]/gi, '')
    .replace(/\[DEMO\]/gi, '')
    .replace(/\[PortalPwd:\s*[^\]]+\]/gi, '')
    .replace(/\[Aadhaar:\s*[^\]]+\]/gi, '')
    .replace(/\[PAN:\s*[^\]]+\]/gi, '')
    .replace(/No tax applicable\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  let finalNotes = cleanNotes;
  if (!finalNotes || finalNotes.includes('Thank you for your business')) {
    finalNotes = 'Payment amount is mutually agreed between both parties. Please remit payment via bank transfer.';
  } else if (!finalNotes.toLowerCase().includes('mutually agreed') && !finalNotes.toLowerCase().includes('agreed between')) {
    finalNotes = `Payment amount is mutually agreed between both parties. ${finalNotes}`;
  }
  finalNotes = finalNotes.replace(/No tax applicable\.?/gi, '').replace(/\s{2,}/g, ' ').trim();

  return (
    <div className="document-template-card" id={id}>
      <div className="doc-watermark">INTELLOFT</div>

      {/* Header with Official Logo & Contact Details */}
      <div className="doc-header">
        <div>
          <img
            src={lightLogo}
            alt="Intelloft"
            style={{ height: '36px', width: 'auto', marginBottom: '8px', objectFit: 'contain' }}
          />
          <div className="doc-company-info">
            <p style={{ margin: '2px 0', fontWeight: 500 }}>63-B Sector 51-A, Chandigarh, 160047, India</p>
            <p style={{ margin: '2px 0' }}>
              Email: <strong>info@intelloft.in</strong> | Mobile: <strong>+91 8837732229</strong>
            </p>
            <p style={{ margin: '2px 0' }}>Website: https://intelloft.in | PAN: AAMFI4726P</p>
          </div>
        </div>

        <div className="doc-type-badge">
          <h1 className="doc-type-title">{docTitle}</h1>
          <div className="doc-number">{invoice.invoice_number || 'INV-DRAFT'}</div>
          <div>
            <span className={`doc-status-badge status-${invoice.status || 'pending'}`}>
              {invoice.status || 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Meta Grid */}
      <div className="doc-meta-grid">
        <div className="doc-meta-col">
          <h4>Billed To (Client Details)</h4>
          <p className="highlight">{invoice.client_name || 'Valued Client'}</p>
          {invoice.client_company && <p><strong>Company:</strong> {invoice.client_company}</p>}
          {invoice.client_email && <p><strong>Email:</strong> {invoice.client_email}</p>}
          {invoice.client_phone && <p><strong>Phone:</strong> {invoice.client_phone}</p>}
          {invoice.client_address && <p><strong>Address:</strong> {invoice.client_address}</p>}
          {invoice.client_gst && <p><strong>PAN / Tax ID:</strong> {invoice.client_gst}</p>}
        </div>

        <div className="doc-meta-col">
          <h4>Invoice Details</h4>
          <p><strong>Invoice Date:</strong> {invoice.invoice_date || 'N/A'}</p>
          <p><strong>Payment Due:</strong> {invoice.due_date || 'N/A'}</p>
          <p><strong>Currency:</strong> {invoice.currency || 'INR'} ({currencySymbol})</p>
          <p><strong>Payment Terms:</strong> {invoice.payment_terms || 'Net 15 days'}</p>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="doc-table-container" style={{ marginBottom: '28px' }}>
        <table className="doc-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>Description of Deliverables / Services</th>
              <th style={{ width: '70px', textAlign: 'center' }}>Qty</th>
              <th style={{ width: '130px', textAlign: 'right' }}>Unit Price ({currencySymbol})</th>
              <th style={{ width: '110px', textAlign: 'center' }}>{isNoTax ? 'Tax Rate' : `${taxName} Rate`}</th>
              <th style={{ width: '140px', textAlign: 'right' }}>Total Amount ({currencySymbol})</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td>{idx + 1}</td>
                <td style={{ fontWeight: 500 }}>{item.description}</td>
                <td style={{ textAlign: 'center' }}>{item.qty}</td>
                <td style={{ textAlign: 'right' }}>{formatMoney(item.unit_price)}</td>
                <td style={{ textAlign: 'center' }}>{item.tax_percent !== undefined ? `${item.tax_percent}%` : `${taxPercent}%`}</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                  {formatMoney(Number(item.qty || 0) * Number(item.unit_price || 0))}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                  No line items added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Totals Section */}
      <div className="doc-totals-section" style={{ marginTop: '28px' }}>
        <div className="doc-notes-block">
          <h5>Notes & Instructions</h5>
          <p style={{ margin: 0, lineHeight: 1.6 }}>
            {finalNotes}
          </p>
        </div>

        <div className="doc-totals-box">
          <div className="doc-total-row">
            <span>Subtotal</span>
            <span>{formatMoney(invoice.subtotal)}</span>
          </div>
          <div className="doc-total-row">
            <span>{isNoTax ? 'Tax (0%)' : `${taxName} (${taxPercent}%)`}</span>
            <span>{formatMoney(invoice.tax_total || 0)}</span>
          </div>
          {Number(invoice.discount_total) > 0 && (
            <div className="doc-total-row" style={{ color: '#16a34a' }}>
              <span>Discount</span>
              <span>-{formatMoney(invoice.discount_total)}</span>
            </div>
          )}
          <div className="doc-grand-total-row">
            <span>Grand Total</span>
            <span>{formatMoney(invoice.grand_total)}</span>
          </div>
          <div className="doc-amount-words">
            {numberToWords(invoice.grand_total)}
          </div>
        </div>
      </div>

      {/* Bank, QR Code & Signature Grid */}
      <div className="doc-footer-grid">
        <div className="doc-bank-box">
          <strong style={{ display: 'block', marginBottom: '5px', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px', color: '#0f172a' }}>
            Bank Payment Details (NEFT / RTGS / IMPS)
          </strong>
          <div>Account Holder: <strong>{bank.account_name || 'INTELLOFT CONSULTANCY SERVICES'}</strong></div>
          <div>Bank Name: <strong>{bank.bank_name || 'HDFC Bank'}</strong></div>
          <div>Account Number: <strong>{bank.account_no || '50200125881681'}</strong></div>
          <div>IFSC Code: <strong>{bank.ifsc_code || 'HDFC0000340'}</strong></div>
          <div>Branch: <strong>{bank.branch || 'MODEL TOWN JALANDHAR'}</strong></div>
          <div>Account Type: <strong>{bank.account_type || 'Current Account'}</strong></div>
        </div>

        {/* Center: Clean UPI QR Code (no name, just QR + UPI ID) */}
        <div className="doc-qr-box">
          <img
            src={hdfcQrImg}
            alt="HDFC UPI QR Code"
            className="doc-qr-img"
          />
        </div>

        <div className="doc-stamp-box">
          <div className="doc-stamp-approved-label">Approved</div>
          <img
            src={stampUrl}
            alt="Official Intelloft Stamp"
            crossOrigin="anonymous"
            className="doc-partner-stamp-img"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              if (e.currentTarget.nextSibling) {
                e.currentTarget.nextSibling.style.display = 'flex';
              }
            }}
          />
          <div className="doc-stamp-seal" style={{ display: 'none' }}>
            <div className="stamp-top">For Intelloft Consultancy Services</div>
            <div className="stamp-bot">Partner</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceTemplate;
