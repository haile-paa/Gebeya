// web/components/ShareLink.js
'use client';

import { useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';

export default function ShareLink({ url, text = 'Shop with me on Gebeya' }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Copy this link', url);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="max-w-full truncate rounded-md border border-ink/20 bg-cream-50 px-3 py-2 text-sm">{url}</code>
      <button onClick={copy} className="btn btn-ink btn-sm">
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy link'}
      </button>
      <a className="btn btn-line btn-sm" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}>
        <Send className="h-4 w-4" aria-hidden="true" /> Telegram
      </a>
      <a className="btn btn-line btn-sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}>
        WhatsApp
      </a>
    </div>
  );
}
