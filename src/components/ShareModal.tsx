import { useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import type { Dictionary } from '../i18n';
import type { DataSourceMode } from '../types/forecast';

interface ShareModalProps {
  dict: Dictionary;
  summaryText: string;
  mode: DataSourceMode;
  onClose: () => void;
}

export function ShareModal({ dict, summaryText, mode, onClose }: ShareModalProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: dict.appName,
        text: summaryText,
      });
    } catch {
      // User cancelled or share failed; keep modal open silently.
    }
  };

  return (
    <section
      id="share-panel"
      className="utility-panel full-width"
      aria-label={dict.shareTitle}
    >
      <div className="panel-header">
        <h2>{dict.shareTitle}</h2>
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          <X size={16} aria-hidden="true" />
          <span>{dict.shareClose}</span>
        </button>
      </div>

      {mode === 'sample' && (
        <div className="notice-bar" role="note">
          <strong>{dict.shareSimBanner}</strong>
        </div>
      )}

      <div className="field-group">
        <label htmlFor="share-summary-textarea">{dict.sharePrivacyNote}</label>
        <textarea
          id="share-summary-textarea"
          className="share-textarea reading"
          readOnly
          rows={8}
          value={summaryText}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem 1rem' }}>
        <button type="button" className="btn btn-primary" onClick={handleCopy}>
          {copyState === 'copied' ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
          <span>{copyState === 'copied' ? dict.shareCopied : dict.shareCopy}</span>
        </button>

        {canNativeShare && (
          <button type="button" className="btn btn-quiet" onClick={handleNativeShare}>
            <Share2 size={16} aria-hidden="true" />
            <span>{dict.shareNative}</span>
          </button>
        )}

        {copyState === 'copied' && (
          <span role="status" style={{ fontWeight: 700 }}>
            {dict.shareCopied}
          </span>
        )}
        {copyState === 'failed' && (
          <span role="alert" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            {dict.shareCopyFailed}
          </span>
        )}
      </div>
    </section>
  );
}
