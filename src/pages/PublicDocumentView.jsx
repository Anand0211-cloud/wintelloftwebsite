import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, Printer, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { dbService } from '../services/dbService';
import InvoiceTemplate from '../components/templates/InvoiceTemplate';
import ReceiptTemplate from '../components/templates/ReceiptTemplate';
import SalaryTemplate from '../components/templates/SalaryTemplate';
import { downloadElementAsPdf } from '../utils/pdfGenerator';
import lightLogo from '../assets/logo-light.png';
import darkLogo from '../assets/logo-dark.png';

const PublicDocumentView = ({ type }) => {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Normalize document type
  const docType = type === 'invoice' ? 'bill' : type;

  useEffect(() => {
    const fetchDoc = async () => {
      setLoading(true);
      try {
        let data = null;
        if (docType === 'bill') {
          data = await dbService.getInvoiceById(id);
        } else if (docType === 'receipt') {
          data = await dbService.getReceiptById(id);
        } else if (docType === 'salary') {
          data = await dbService.getSalaryReceiptById(id);
        }
        setDocument(data);
      } catch (err) {
        console.error('Error fetching public document:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id, docType]);

  const handleDownloadPdf = async () => {
    if (!document) return;
    setDownloading(true);
    const elementId =
      docType === 'bill'
        ? 'invoice-document'
        : docType === 'receipt'
        ? 'receipt-document'
        : 'salary-document';

    const docNum =
      document.invoice_number ||
      document.receipt_number ||
      id;

    const filename = `${docType.toUpperCase()}_${docNum}_Intelloft.pdf`;
    await downloadElementAsPdf(elementId, filename);
    setDownloading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="public-doc-view" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading official document...</p>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="public-doc-view" style={{ textAlign: 'center', paddingTop: '100px' }}>
        <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 16px' }} />
        <h2>Document Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          The requested {docType} document #{id} could not be located or may have been archived.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={14} /> Back to Intelloft
        </Link>
      </div>
    );
  }

  return (
    <div className="public-doc-view">
      {/* Top action bar */}
      <div className="public-doc-actions no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', textDecoration: 'none' }}>
            <img src={darkLogo} alt="Intelloft ERP" style={{ height: '26px' }} />
            <span style={{ fontSize: '11px', background: 'rgba(20, 158, 209, 0.2)', color: 'var(--color-accent)', padding: '2px 8px', borderRadius: '4px', fontWeight: 700, border: '1px solid rgba(20, 158, 209, 0.4)' }}>
              ERP
            </span>
          </Link>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Verified Electronic Document
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '8px 16px', fontSize: '13px' }}
            onClick={handlePrint}
          >
            <Printer size={14} /> Print
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '8px 20px', fontSize: '13px' }}
            onClick={handleDownloadPdf}
            disabled={downloading}
          >
            <Download size={14} /> {downloading ? 'Downloading...' : 'Download Official PDF'}
          </button>
        </div>
      </div>

      {/* Render Document */}
      <div>
        {docType === 'bill' && <InvoiceTemplate invoice={document} />}
        {docType === 'receipt' && <ReceiptTemplate receipt={document} />}
        {docType === 'salary' && <SalaryTemplate salary={document} />}
      </div>

      <div style={{ textAlign: 'center', marginTop: '32px', color: '#64748b', fontSize: '12px' }} className="no-print">
        © {new Date().getFullYear()} Intelloft Consultancy Services. All rights reserved. Verified electronic document.
      </div>
    </div>
  );
};

export default PublicDocumentView;

