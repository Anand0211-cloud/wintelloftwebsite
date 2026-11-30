import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Search,
  RefreshCw,
  Clock,
  ShieldCheck,
  X
} from 'lucide-react';
import { dbService } from '../services/dbService';
import { mailService } from '../services/mailService';

const MailOutbox = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const isMailConfigured = mailService.isConfigured();

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await dbService.getEmailLogs();
      setLogs(data || []);
    } catch (err) {
      console.error('Failed to load email logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      log.recipient_email?.toLowerCase().includes(q) ||
      log.recipient_name?.toLowerCase().includes(q) ||
      log.subject?.toLowerCase().includes(q) ||
      log.document_number?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Mail System & Dispatched Outbox</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Audit trail of client invoices, payment receipts and employee payslips delivered by email
          </p>
        </div>

        <button
          className="btn btn-outline"
          onClick={loadLogs}
          style={{ padding: '8px 16px', fontSize: '13px' }}
        >
          <RefreshCw size={14} /> Refresh Logs
        </button>
      </div>

      {/* Mail Service Configuration Banner with 4 Department Accounts */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '10px',
          padding: '20px 24px',
          marginBottom: '24px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Mail size={22} color="var(--color-accent)" />
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>
              Configured Department Mailboxes (serverbyt.in Mail Host)
            </h4>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Domain: <strong>@intelloft.in</strong> &bull; SMTP Host: <strong>mail.serverbyt.in</strong> (Port 465 / 587)
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '6px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 700 }}>BILLING & RECEIPTS</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>billing@intelloft.in</div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Payment receipts & billing statements</div>
          </div>

          <div style={{ background: 'rgba(20, 158, 209, 0.08)', border: '1px solid rgba(20, 158, 209, 0.25)', borderRadius: '6px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 700 }}>INVOICES & TAXATION</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>invoice@intelloft.in</div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Official bills & client invoices</div>
          </div>

          <div style={{ background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.25)', borderRadius: '6px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#8b5cf6', fontWeight: 700 }}>HR & PAYROLL</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>hr@intelloft.in</div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Salary payslips & compensation slips</div>
          </div>

          <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '6px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 700 }}>TASKS & OPERATIONS</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>tasks@intelloft.in</div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Task assignment alerts & notifications</div>
          </div>
        </div>
      </div>

      {/* Logs Table Card */}
      <div className="erp-card">
        <div className="erp-card-header" style={{ paddingBottom: '16px' }}>
          <div className="erp-search-box">
            <Search size={15} className="erp-search-icon" />
            <input
              type="text"
              placeholder="Search dispatched emails..."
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
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Showing {filteredLogs.length} logged emails
          </div>
        </div>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Recipient</th>
                <th>Subject Line</th>
                <th>Status</th>
                <th>Sent At</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td>
                    <span style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-accent)' }}>
                      {log.document_number}
                    </span>
                    <div style={{ fontSize: '11px', textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
                      {log.document_type}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{log.recipient_name || log.recipient_email}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{log.recipient_email}</div>
                  </td>
                  <td style={{ fontSize: '13.5px', maxWidth: '320px' }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.subject}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        log.status === 'sent' || log.status === 'delivered'
                          ? 'badge-paid'
                          : 'badge-draft'
                      }`}
                      style={{ fontSize: '11px' }}
                    >
                      {log.status === 'sent' || log.status === 'delivered' ? '✓ Delivered' : 'Logged / Simulated'}
                    </span>
                  </td>
                  <td style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    {log.sent_at ? new Date(log.sent_at).toLocaleString() : 'Recent'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <a
                      href={`/view/${log.document_type}/${log.document_id || log.document_number}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-icon"
                      title="View Document Online"
                    >
                      <ExternalLink size={15} />
                    </a>
                  </td>
                </tr>
              ))}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>
                    No emails logged yet. When you click "Send Email" on any bill or payslip, the log appears here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MailOutbox;

