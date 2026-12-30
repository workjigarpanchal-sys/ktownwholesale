import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';

const STORAGE_KEY = 'ktown_age_verified_21';

interface AgeVerificationModalProps {
  logoUrl: string;
  businessName: string;
  skip?: boolean;
}

export function AgeVerificationModal({
  logoUrl,
  businessName,
  skip = false,
}: AgeVerificationModalProps) {
  const [verified, setVerified] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [denied, setDenied] = useState(false);

  const isOpen = !skip && !verified;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Proceed even if storage is restricted
    }
    setDenied(false);
    setVerified(true);
  };

  const handleExit = () => {
    setDenied(true);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071722]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-2xl sm:p-9">
        <div className="flex justify-center">
          <img
            src={logoUrl || '/assets/aistudio/logo_with_bgc_a8d20d7d.png'}
            alt={businessName}
            referrerPolicy="no-referrer"
            className="h-12 w-auto object-contain sm:h-14"
          />
        </div>

        <div className="mx-auto mt-6 h-px w-16 bg-slate-200" aria-hidden="true" />

        {denied ? (
          <div className="mt-6">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h2
              id="age-gate-title"
              className="font-display text-2xl font-bold tracking-tight text-[#0b2131]"
            >
              Access Restricted
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Sorry, you must be at least 21 years of age to view {businessName}. Please leave this page if you do not meet the minimum legal age requirement.
            </p>
            <button
              type="button"
              onClick={() => setDenied(false)}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Go Back
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <h2
              id="age-gate-title"
              className="font-display text-2xl font-bold tracking-tight text-[#0b2131]"
            >
              Age Verification
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              You must be 21 years of age or older to view this website. By entering this website, you agree that you are 21 years of age or older. Falsifying your age for the purpose of purchasing products from this web site is illegal and punishable by law.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-[#0077e6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#005fc4]"
              >
                I am 21 or Older — Enter
              </button>
              <button
                type="button"
                onClick={handleExit}
                className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0b2131] transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                Exit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
