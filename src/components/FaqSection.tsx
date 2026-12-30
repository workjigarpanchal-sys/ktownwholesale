import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqConfig } from '../types.ts';

interface FaqSectionProps {
  faq?: FaqConfig;
}

export function FaqSection({ faq }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (!faq || !faq.showSection) return null;
  const visibleItems = faq.items.filter((item) => item.enabled && item.question.trim());
  if (visibleItems.length === 0) return null;

  return (
    <section
      id="faq"
      className="border-t border-slate-200 bg-[#f6f8fa] py-16 lg:py-20"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-[#0077e6]">FAQ</p>
            <h2
              id="faq-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-[#0b2131]"
            >
              {faq.heading}
            </h2>
            {faq.subheading && (
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {faq.subheading}
              </p>
            )}
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-8">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="bg-transparent">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-start justify-between gap-4 py-5 text-left transition-colors hover:text-[#0077e6]"
                  >
                    <span className="font-display text-base font-semibold leading-snug text-[#0b2131]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`mt-0.5 h-5 w-5 shrink-0 text-[#0077e6] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
