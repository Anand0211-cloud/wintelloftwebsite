import React, { useState } from 'react';
import { Download, Printer, Mail, Copy, Check, X, ExternalLink } from 'lucide-react';
import InvoiceTemplate from '../templates/InvoiceTemplate';
import ReceiptTemplate from '../templates/ReceiptTemplate';
import SalaryTemplate from '../templates/SalaryTemplate';
import { downloadElementAsPdf } from '../../utils/pdfGenerator';
import SendEmailModal from './SendEmailModal';

const DocumentPreviewModal = ({
  isOpen,
  onClose,
  documentType, // 'bill' | 'receipt' | 'salary'
  documentData
}) => {
  if (!isOpen || !documentData) return null;

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const docNumber =
    documentData.invoice_number ||
    documentData.receipt_number ||
    documentData.id;

  const publicUrl = `${window.location.origin}/view/${documentType}/${documentData.id || docNumber}`;

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    const elementId =
      documentType === 'bill'
        ? 'invoice-document'
        : documentType === 'receipt'
        ? 'receipt-document'
        : 'salary-document';

    const filename = `${documentType.toUpperCase()}_${docNumber}_Intelloft.pdf`;
    await downloadElementAsPdf(elementId, filename);
    setIsExporting(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div className="modal-backdrop">
        <div className="modal-card modal-xl" style={{ maxHeight: '95vh' }}>
          {/* Action Toolbar */}
          <div
            className="document-actions-bar"
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-secondary)',
              position: 'sticky',
              top: 0,
              zIndex: 10
            }}
          >
            <div>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>
                Official Document Preview
              </span>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>{docNumber}</h3>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '12.5px' }}
                onClick={handleDownloadPdf}
                disabled={isExporting}
              >
                <Download size={14} />
                {isExporting ? 'Generating PDF...' : 'Download PDF'}
              </button>

              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '6px 14px', fontSize: '12.5px' }}
                onClick={handlePrint}
              >
                <Printer size={14} /> Print
              </button>

              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '6px 14px', fontSize: '12.5px' }}
                onClick={() => setIsEmailModalOpen(true)}
              >
                <Mail size={14} /> Send Email
              </button>

              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '6px 12px', fontSize: '12.5px' }}
                onClick={handleCopyLink}
                title="Copy shareable link"
              >
                {copiedLink ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy Link</>}
              </button>

              <a
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-icon"
                title="Open public link in new tab"
              >
                <ExternalLink size={16} />
              </a>

              <button className="btn-close" onClick={onClose} style={{ marginLeft: '8px' }}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Document Content View */}
          <div style={{ padding: '32px 24px', background: 'rgba(0, 0, 0, 0.4)', overflowY: 'auto' }}>
            {documentType === 'bill' && <InvoiceTemplate invoice={documentData} />}
            {documentType === 'receipt' && <ReceiptTemplate receipt={documentData} />}
            {documentType === 'salary' && <SalaryTemplate salary={documentData} />}
          </div>
        </div>
      </div>

      <SendEmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        documentType={documentType}
        documentData={documentData}
      />
    </>
  );
};

export default DocumentPreviewModal;

