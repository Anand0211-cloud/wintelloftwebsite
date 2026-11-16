import React, { useState } from 'react';
import { Database, ShieldCheck, AlertCircle, Copy, Check, RefreshCw, X } from 'lucide-react';
import { isSupabaseConfigured, testSupabaseConnection } from '../../lib/supabase';
import { dbService } from '../../services/dbService';

const SupabaseSettingsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const isConfigured = isSupabaseConfigured();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const envTemplate = `# Add these to your .env file in the project root:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_MAIL_SERVICE_URL=
VITE_MAIL_FROM=billing@intelloft.com
VITE_APP_URL=http://localhost:5173`;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testSupabaseConnection();
      setTestResult(res);
    } catch (err) {
      setTestResult({ connected: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'env') {
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } else {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="icon-badge">
              <Database size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Supabase & Backend Configuration</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                Connect your live Supabase database & configure mail environment
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ padding: '24px' }}>
          {/* Status banner */}
          <div
            style={{
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '20px',
              background: isConfigured ? 'rgba(34, 197, 94, 0.1)' : 'rgba(234, 179, 8, 0.1)',
              border: `1px solid ${isConfigured ? 'rgba(34, 197, 94, 0.3)' : 'rgba(234, 179, 8, 0.3)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {isConfigured ? (
                <ShieldCheck size={28} color="#22c55e" />
              ) : (
                <AlertCircle size={28} color="#eab308" />
              )}
              <div>
                <h4 style={{ margin: '0 0 2px 0', fontSize: '15px' }}>
                  {isConfigured ? 'Supabase Credentials Detected in .env' : 'Running in Local Storage / Demo Mode'}
                </h4>
                <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  {isConfigured
                    ? 'Your .env file has Supabase URL & Anon Key configured.'
                    : 'The ERP is using persistent local state with sample data. To save data to your Supabase backend, supply your project credentials.'}
                </p>
              </div>
            </div>

            <button
              className="btn btn-outline"
              style={{ padding: '8px 14px', fontSize: '12px' }}
              onClick={handleTest}
              disabled={testing}
            >
              <RefreshCw size={13} className={testing ? 'spin-icon' : ''} />
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
          </div>

          {testResult && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: '6px',
                marginBottom: '20px',
                background: testResult.connected ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: `1px solid ${testResult.connected ? '#22c55e' : '#ef4444'}`,
                fontSize: '13px'
              }}
            >
              <strong>{testResult.connected ? 'Connection Success: ' : 'Connection Notice: '}</strong>
              {testResult.message}
            </div>
          )}

          {/* Setup Guide */}
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: 'var(--color-accent)' }}>
              How to Connect Your Supabase Backend:
            </h4>
            <ol style={{ paddingLeft: '20px', margin: 0, fontSize: '13px', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
              <li>
                Create a project in <a href="https://supabase.com" target="_blank" rel="noreferrer" style={{ color: 'var(--color-accent)', textDecoration: 'underline' }}>supabase.com</a>.
              </li>
              <li>
                Go to <strong>SQL Editor</strong> &gt; <strong>New Query</strong>, copy our pre-built schema script and hit <strong>Run</strong>.
              </li>
              <li>
                In your Supabase dashboard, go to <strong>Project Settings &gt; API</strong>, copy the <strong>Project URL</strong> and <strong>Anon Key</strong>.
              </li>
              <li>
                Paste them into the <code>.env</code> file in this project root.
              </li>
            </ol>
          </div>

          {/* Code block for .env */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label className="erp-label" style={{ margin: 0 }}>.env Configuration Template</label>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 10px', fontSize: '12px' }}
                onClick={() => copyToClipboard(envTemplate, 'env')}
              >
                {copiedEnv ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy Template</>}
              </button>
            </div>
            <pre
              style={{
                background: '#090d16',
                border: '1px solid var(--border-color)',
                padding: '12px',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#38bdf8',
                overflowX: 'auto',
                margin: 0
              }}
            >
              {envTemplate}
            </pre>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '8px 16px', fontSize: '12px' }}
              onClick={() => {
                if (window.confirm('Reset local demo data to default sample records?')) {
                  dbService.resetToMockData();
                  window.location.reload();
                }
              }}
            >
              Reset Demo Records
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '8px 24px' }}
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupabaseSettingsModal;

