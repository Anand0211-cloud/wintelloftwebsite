import React from 'react';
import { numberToWords } from '../../utils/pdfGenerator';
import { CheckCircle2 } from 'lucide-react';
import { getSupabaseStampUrl } from '../../services/dbService';
import lightLogo from '../../assets/logo-light.png';
import './templates.css';

const ReceiptTemplate = ({ receipt, id = 'receipt-document' }) => {
  if (!receipt) return null;

  const stampUrl = getSupabaseStampUrl();

  const formatMoney = (val) => {
    return `₹${Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  return (
    <div className="document-template-card" id={id}>
      <div className="doc-watermark">RECEIPT</div>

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
          <h1 className="doc-type-title">OFFICIAL RECEIPT</h1>
          <div className="doc-number">{receipt.receipt_number || 'REC-DRAFT'}</div>
          <div>
            <span className="doc-status-badge status-paid" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={13} /> Payment Received
            </span>
          </div>
        </div>
      </div>

      {/* Meta Grid */}
      <div className="doc-meta-grid">
        <div className="doc-meta-col">
          <h4>Received From</h4>
          <p className="highlight">{receipt.client_name || 'Client'}</p>
          {receipt.client_email && <p><strong>Email:</strong> {receipt.client_email}</p>}
          {receipt.invoice_number && (
            <p><strong>Against Invoice Ref:</strong> {receipt.invoice_number}</p>
          )}
        </div>

        <div className="doc-meta-col">
          <h4>Transaction Details</h4>
          <p><strong>Receipt Date:</strong> {receipt.payment_date || 'N/A'}</p>
          <p><strong>Payment Mode:</strong> {receipt.payment_method || 'Bank Transfer'}</p>
          {receipt.transaction_id ? (
            <p><strong>Reference / Txn ID:</strong> {receipt.transaction_id}</p>
          ) : null}
          <p><strong>Status:</strong> Completed & Reconciled</p>
        </div>
      </div>

      {/* Main Received Amount Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
          border: '2px solid #86efac',
          borderRadius: '8px',
          padding: '24px',
          textAlign: 'center',
          marginBottom: '28px'
        }}
      >
        <span style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, color: '#166534' }}>
          Amount Received
        </span>
        <div style={{ fontSize: '38px', fontWeight: 800, color: '#14532d', margin: '6px 0', fontFamily: 'Outfit, sans-serif' }}>
          {formatMoney(receipt.amount)}
        </div>
        <div style={{ fontSize: '13.5px', color: '#166534', fontWeight: 600 }}>
          {numberToWords(receipt.amount)}
        </div>
      </div>

      {/* Notes */}
      <div className="doc-totals-section">
        <div className="doc-notes-block" style={{ width: '100%' }}>
          <h5>Acknowledgment Note</h5>
          <p style={{ margin: 0 }}>
            {receipt.notes || 'Received with thanks. This document serves as official electronic acknowledgment of payment received by Intelloft Consultancy Services.'}
          </p>
        </div>
      </div>

      {/* Footer & Signature Grid */}
      <div className="doc-footer-grid">
        <div className="doc-bank-box">
          <strong style={{ display: 'block', marginBottom: '4px', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}>
            Issuing Entity
          </strong>
          <div>Intelloft Consultancy Services</div>
          <div>Department of Accounts & Finance</div>
          <div>Chandigarh, India</div>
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

export default ReceiptTemplate;
