import React, { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';

interface CalculatorResultProps {
  title: string;
  primaryValue: string;
  subtitle?: string;
  copyText?: string;
  onReset?: () => void;
  darkMode?: boolean;
  children?: React.ReactNode;
}

export const CalculatorResult: React.FC<CalculatorResultProps> = ({
  title,
  primaryValue,
  subtitle,
  copyText,
  onReset,
  children,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = copyText || `${title}: ${primaryValue}${subtitle ? ` (${subtitle})` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  return (
    <div className="rounded-[12px] bg-[#141414] border border-white/[0.11] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#858585] mb-2">
            {title}
          </div>
          <div className="text-[26px] sm:text-[32px] font-medium tracking-[-0.028em] text-white tabular-nums leading-[1.12] break-words">
            {primaryValue}
          </div>
          {subtitle && (
            <div className="mt-2 text-[14px] leading-[1.5] text-[#858585]">
              {subtitle}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-[8px] text-[12.5px] font-medium bg-white/[0.06] border border-white/[0.1] text-[#E5E5E5] hover:bg-white/[0.12] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy result</span>
              </>
            )}
          </button>

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-[8px] text-[12.5px] font-medium bg-transparent border border-white/[0.1] text-[#A3A3A3] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {children && (
        <div className="mt-5 pt-5 border-t border-white/[0.08]">
          {children}
        </div>
      )}
    </div>
  );
};

export const ResultStatGrid: React.FC<{
  items: Array<{ label: string; value: string; hint?: string }>;
  darkMode?: boolean;
}> = ({ items }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-[10px] bg-[#0F0F0F] border border-white/[0.08] px-4 py-3.5"
        >
          <div className="text-[11.5px] font-normal text-[#858585] mb-1">
            {item.label}
          </div>
          <div className="text-[17px] sm:text-[18px] font-medium tracking-[-0.015em] text-white tabular-nums">
            {item.value}
          </div>
          {item.hint && (
            <div className="text-[11.5px] text-[#6E6E6E] mt-0.5 leading-[1.35]">
              {item.hint}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
