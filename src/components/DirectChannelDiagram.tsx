import React from 'react';
import { Lock, Send, ShieldCheck, Inbox } from 'lucide-react';

const STEPS = [
  {
    icon: Send,
    title: 'Your browser',
    detail: 'No login or account needed',
    tone: 'olive' as const,
  },
  {
    icon: ShieldCheck,
    title: 'Schema check',
    detail: 'Strict field & length validation',
    tone: 'sky' as const,
  },
  {
    icon: Lock,
    title: 'Firestore rules',
    detail: 'Write-only public submission',
    tone: 'sky' as const,
  },
  {
    icon: Inbox,
    title: 'Private inbox',
    detail: 'Readable only by Collins',
    tone: 'olive' as const,
  },
];

/**
 * Honest visual representation of how ContactView protects visitor submissions
 * without requiring visitor accounts — replaces unrelated abstract 3D sphere.
 */
export const DirectChannelDiagram: React.FC = () => {
  return (
    <figure className="bg-[#FAF9F6] border border-[#DFDBD2] rounded-sm p-5 space-y-4">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="uppercase tracking-[0.06em] text-[#2C566E] font-semibold">
          Message flow
        </span>
        <span className="text-[#5C5F57]">Direct &amp; private</span>
      </div>

      <ol className="relative space-y-3.5 pl-1">
        {/* Continuous vertical pipeline connector */}
        <span
          aria-hidden="true"
          className="absolute left-[19px] top-4 bottom-4 w-px bg-[#C4D6E0]"
        />
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isSky = step.tone === 'sky';
          return (
            <li key={step.title} className="relative flex items-start gap-3.5">
              <span
                className={`relative z-10 inline-flex items-center justify-center w-9 h-9 rounded-xs border shrink-0 ${
                  isSky
                    ? 'bg-[#E9F1F5] border-[#B4CCD9] text-[#2C566E]'
                    : 'bg-[#EAECE6] border-[#C8CEC0] text-[#3D4A36]'
                }`}
              >
                <Icon size={15} strokeWidth={1.8} />
              </span>
              <div className="pt-0.5 leading-snug">
                <p className="text-xs font-semibold text-[#151614]">{step.title}</p>
                <p className="text-[11px] text-[#52554D]">{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
};
