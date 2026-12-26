import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  text,
  label = 'Copy',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is restricted
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
      title={copied ? 'Copied!' : `Copy ${label}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-slate-100 text-xs font-bold font-mono shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59] dark:hover:bg-slate-700 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
          <span className="text-emerald-700 dark:text-emerald-400 font-black">Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
