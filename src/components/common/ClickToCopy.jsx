import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const ClickToCopy = ({
  text,
  display,
  label = 'Value',
  style = {},
  className = '',
  iconSize = 12,
  badge = null
}) => {
  const [copied, setCopied] = useState(false);

  if (!text) return <span style={style}>{display || 'N/A'}</span>;

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(String(text));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <span
      className={`clickable-copy ${className}`}
      onClick={handleCopy}
      title={copied ? 'Copied to clipboard!' : `Click to copy ${label}: ${text}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        userSelect: 'none',
        ...style
      }}
    >
      <span style={{ whiteSpace: 'nowrap' }}>{display || text}</span>
      {badge}
      {copied ? (
        <span
          className="copy-success-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            fontSize: '10.5px',
            fontWeight: 600,
            color: '#22c55e',
            background: 'rgba(34, 197, 94, 0.15)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            padding: '1px 6px',
            borderRadius: '4px',
            lineHeight: 1.2
          }}
        >
          <Check size={iconSize} /> Copied!
        </span>
      ) : (
        <span
          className="copy-hover-icon"
          style={{
            opacity: 0.4,
            display: 'inline-flex',
            alignItems: 'center',
            transition: 'opacity 0.15s ease, color 0.15s ease'
          }}
        >
          <Copy size={iconSize} />
        </span>
      )}
    </span>
  );
};

export default ClickToCopy;

