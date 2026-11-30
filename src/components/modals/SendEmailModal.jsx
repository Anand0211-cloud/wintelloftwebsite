import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, AlertCircle, Copy, ExternalLink, X, Sparkles, RefreshCw, Plus, Shield } from 'lucide-react';
import { mailService, INTELLOFT_MAIL_ACCOUNTS, getDefaultSender } from '../../services/mailService';
import { aiService } from '../../services/aiService';

const SendEmailModal = ({
  isOpen,
  onClose,
  documentType, // 'bill' | 'receipt' | 'salary'
  documentData,
  onSuccess
}) => {
  if (!isOpen || !documentData) return null;

  const defaultRecipientEmail =
    documentData.client_email ||
    documentData.employee_email ||
    (documentData.email || '');

  const defaultRecipientName =
    documentData.client_name ||
    documentData.employee_name ||
    'Valued Client / Colleague';

  const docNumber =
    documentData.invoice_number ||
    documentData.receipt_number ||
    documentData.id;

  const formattedAmount = `₹${Number(
    documentData.grand_total || documentData.amount || documentData.net_salary || 0
  ).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const defaultSenderEmail = getDefaultSender(documentType);

  const [fromEmail, setFromEmail] = useState(defaultSenderEmail);
  const [toEmail, setToEmail] = useState(defaultRecipientEmail);
  const [recipientName, setRecipientName] = useState(defaultRecipientName);
  const [ccList, setCcList] = useState([]);
  const [customCcInput, setCustomCcInput] = useState('');

  const [customMessage, setCustomMessage] = useState(
    `Please find your official ${
      documentType === 'bill'
        ? 'Tax Invoice'
        : documentType === 'receipt'
        ? 'Payment Receipt'
        : 'Salary Payslip'
    } ${docNumber} attached. You can view, verify and download your document directly online.`
  );

  // Prompt / Enhance state
  const [promptText, setPromptText] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedSuccess, setEnhancedSuccess] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Toggle CC email
  const handleToggleCc = (email) => {
    if (ccList.includes(email)) {
      setCcList(ccList.filter((c) => c !== email));
    } else {
      setCcList([...ccList, email]);
    }
  };

  const handleAddCustomCc = (e) => {
    if (e) e.preventDefault();
    const clean = customCcInput.trim().toLowerCase();
    if (!clean) return;
    if (clean.includes('@') && !ccList.includes(clean)) {
      setCcList([...ccList, clean]);
      setCustomCcInput('');
    }
  };

  const handleRemoveCc = (email) => {
    setCcList(ccList.filter((c) => c !== email));
  };

  const handleEnhanceMessage = async (customInstruction) => {
    const instruction = customInstruction || promptText;
    setIsEnhancing(true);
    setEnhancedSuccess(false);

    try {
      const res = await aiService.enhanceEmailDraft({
        documentType,
        documentNumber: docNumber,
        recipientName,
        amount: formattedAmount,
        dueDate: documentData.due_date,
        userPrompt: instruction
      });

      if (res && res.text) {
        setCustomMessage(res.text);
        setEnhancedSuccess(true);
        setTimeout(() => setEnhancedSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Enhancement error:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!toEmail) return;

    setIsSending(true);
    setResult(null);

    try {
      const res = await mailService.sendDocumentEmail({
        from: fromEmail,
        to: toEmail,
        cc: ccList,
        recipientName,
        documentType,
        documentData,
        customMessage
      });
      setResult(res);
      if (onSuccess) onSuccess(res);
    } catch (err) {
      setResult({
        success: false,
        message: err.message || 'Failed to dispatch email'
      });
    } finally {
      setIsSending(false);
    }
  };

  const copyLink = (url) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="icon-badge">
              <Mail size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                Email {documentType === 'bill' ? 'Invoice' : documentType === 'receipt' ? 'Receipt' : 'Payslip'}
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Official dispatch for #{docNumber} ({formattedAmount})
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {result ? (
          <div style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ marginBottom: '16px' }}>
              <CheckCircle2 size={48} color="#22c55e" style={{ margin: '0 auto' }} />
            </div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>
              {result.status === 'sent' ? 'Email Dispatched!' : 'Email Logged in Outbox!'}
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '8px' }}>
              {result.message}
            </p>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Sent From: <strong style={{ color: 'var(--color-accent)' }}>{fromEmail}</strong>
              {ccList.length > 0 && <span> | CC: <strong>{ccList.join(', ')}</strong></span>}
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-color)',
                padding: '12px 16px',
                borderRadius: '6px',
                marginBottom: '20px',
                textAlign: 'left'
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Shareable Document URL:
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="text"
                  readOnly
                  value={result.viewUrl}
                  className="erp-input"
                  style={{ fontSize: '12.5px', padding: '6px 10px' }}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: '12px', minWidth: '80px' }}
                  onClick={() => copyLink(result.viewUrl)}
                >
                  {copied ? 'Copied!' : <><Copy size={13} /> Copy</>}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              {result.mailtoUrl && (
                <a
                  href={result.mailtoUrl}
                  className="btn btn-outline"
                  style={{ padding: '8px 16px', fontSize: '13px' }}
                >
                  <ExternalLink size={14} /> Open in Email App
                </a>
              )}
              <button
                className="btn btn-primary"
                style={{ padding: '8px 20px', fontSize: '13px' }}
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} style={{ padding: '24px' }}>
            {/* Sender selection: serverbyt.in 4 Department Mailboxes */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="erp-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Shield size={13} color="var(--color-accent)" /> Sender Mailbox (serverbyt.in server)
                </label>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Auto-selected for {documentType === 'salary' ? 'HR' : documentType === 'receipt' ? 'Billing' : 'Invoicing'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' }}>
                {Object.values(INTELLOFT_MAIL_ACCOUNTS).map((acc) => {
                  const isSelected = fromEmail === acc.email;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setFromEmail(acc.email)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: isSelected ? `2px solid ${acc.badgeColor}` : '1px solid var(--border-color)',
                        background: isSelected ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0,0,0,0.2)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 700, color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                        {acc.email}
                      </div>
                      <div style={{ fontSize: '10.5px', color: acc.badgeColor }}>
                        {acc.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient Details */}
            <div className="form-grid-2" style={{ marginBottom: '14px' }}>
              <div className="form-group">
                <label className="erp-label">Recipient Email *</label>
                <input
                  type="email"
                  required
                  className="erp-input"
                  placeholder="client@company.com or employee@intelloft.com"
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="erp-label">Recipient Name</label>
                <input
                  type="text"
                  className="erp-input"
                  placeholder="Marcus Vance"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
              </div>
            </div>

            {/* CC (Carbon Copy) Section with 1-click pills */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="erp-label" style={{ margin: 0 }}>
                  CC (Carbon Copy):
                </label>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Add company department or custom email to CC
                </span>
              </div>

              {/* Active CC Badges */}
              {ccList.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  {ccList.map((email) => (
                    <span
                      key={email}
                      style={{
                        background: 'rgba(20, 158, 209, 0.15)',
                        border: '1px solid var(--color-accent)',
                        color: 'var(--color-accent)',
                        fontSize: '11.5px',
                        padding: '3px 8px',
                        borderRadius: '12px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      {email}
                      <button
                        type="button"
                        onClick={() => handleRemoveCc(email)}
                        style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Quick 1-Click CC Department Chips */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Quick CC:</span>
                {Object.values(INTELLOFT_MAIL_ACCOUNTS).map((acc) => {
                  const isAdded = ccList.includes(acc.email);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleToggleCc(acc.email)}
                      style={{
                        background: isAdded ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                        border: isAdded ? '1px solid #22c55e' : '1px solid var(--border-color)',
                        color: isAdded ? '#22c55e' : 'var(--text-secondary)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {isAdded ? '✓' : '+'} {acc.email}
                    </button>
                  );
                })}
              </div>

              {/* Custom CC Input */}
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="email"
                  placeholder="Add custom CC email (e.g. director@intelloft.com)"
                  className="erp-input"
                  style={{ fontSize: '12px', padding: '6px 10px' }}
                  value={customCcInput}
                  onChange={(e) => setCustomCcInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomCc();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: '12px', whiteSpace: 'nowrap' }}
                  onClick={handleAddCustomCc}
                >
                  <Plus size={12} /> Add CC
                </button>
              </div>
            </div>

            {/* Prompt & Enhance Tool */}
            <div
              style={{
                background: 'rgba(20, 158, 209, 0.05)',
                border: '1px solid rgba(20, 158, 209, 0.25)',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--color-accent)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} /> AI Message Enhancer
                </span>
                {enhancedSuccess && (
                  <span style={{ fontSize: '11px', color: '#22c55e', fontWeight: 600 }}>
                    ✓ Message refined!
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. 'Make it friendly and remind that due date is in 3 days' or 'Formal urgent notice'"
                  className="erp-input"
                  style={{ fontSize: '12.5px', padding: '7px 12px' }}
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleEnhanceMessage();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '6px 14px', fontSize: '12px', whiteSpace: 'nowrap' }}
                  onClick={() => handleEnhanceMessage()}
                  disabled={isEnhancing}
                >
                  {isEnhancing ? (
                    <>
                      <RefreshCw size={12} className="spin-icon" /> Enhancing...
                    </>
                  ) : (
                    <>
                      <Sparkles size={12} /> Enhance
                    </>
                  )}
                </button>
              </div>

              {/* Quick Tone presets */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Quick options:</span>
                {[
                  { label: '✨ Formal & Executive', prompt: 'Formal, polite and executive tone' },
                  { label: '⏳ Gentle Reminder', prompt: 'Friendly and gentle reminder of upcoming payment date' },
                  { label: '🚨 Urgent Follow-Up', prompt: 'Urgent, firm follow-up requesting immediate settlement' },
                  { label: '🤝 Warm Gratitude', prompt: 'Warm appreciation and thanks for partnering with Intelloft' }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-secondary)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      setPromptText(preset.prompt);
                      handleEnhanceMessage(preset.prompt);
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '18px' }}>
              <label className="erp-label">Email Body</label>
              <textarea
                className="erp-input"
                rows={5}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
              />
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '12px',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                marginBottom: '20px'
              }}
            >
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <AlertCircle size={15} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  The recipient receives this custom message along with document totals, an online verification link, and an official PDF download button.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn btn-outline" onClick={onClose} style={{ padding: '8px 16px' }}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSending}
                style={{ padding: '8px 20px', minWidth: '120px' }}
              >
                {isSending ? 'Sending...' : <><Send size={14} /> Send Email</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SendEmailModal;
