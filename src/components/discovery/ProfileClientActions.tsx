'use client';

import { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

interface ProfileClientActionsProps {
  mode: 'citation' | 'download';
  citationText?: string;
  workTitle?: string;
}

export default function ProfileClientActions({
  mode,
  citationText = '',
  workTitle = '',
}: ProfileClientActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCitation = async () => {
    if (!citationText) return;
    try {
      await navigator.clipboard.writeText(citationText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  if (mode === 'download') {
    return (
      <button
        type="button"
        onClick={() => {
          alert(`Document download will connect to institutional storage for: ${workTitle}`);
        }}
        className="inline-flex items-center justify-center gap-2 h-9 px-4 bg-dlsu-green hover:bg-dlsu-dark text-white text-xs font-semibold uppercase tracking-wider transition rounded-none shadow-xs"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Download Full Text</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopyCitation}
      className="inline-flex items-center gap-1.5 h-7 px-3 border border-slate-300 hover:border-slate-800 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-semibold uppercase tracking-wider transition rounded-none"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-dlsu-green" />
          <span className="text-dlsu-green">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3 text-slate-500" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
