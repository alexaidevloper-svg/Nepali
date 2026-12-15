import React from 'react';
import {Share, PlusSquare, X} from 'lucide-react';
import type {Language} from '../types/calendar';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
    >
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-start justify-between gap-4">
          <h3
            id="ios-install-title"
            className="text-lg font-bold text-stone-900 dark:text-stone-100"
          >
            {language === 'ne'
              ? 'होम स्क्रिनमा थप्नुहोस्'
              : 'Add to Home Screen'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          {language === 'ne'
            ? 'अफलाइनमा पनि नेपाली पात्रो चलाउन आफ्नो iPhone वा iPad मा एपको रूपमा सेभ गर्नुहोस्:'
            : 'Install Nepali Patro on your iPhone or iPad for instant offline access:'}
        </p>

        <ol className="mt-4 space-y-3 text-sm text-stone-800 dark:text-stone-200">
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-amber-400">
              <Share className="h-4 w-4" />
            </span>
            <span>
              {language === 'ne'
                ? 'Safari को तल रहेको Share बटनमा थिच्नुहोस्।'
                : 'Tap the Share button in Safari’s toolbar.'}
            </span>
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400">
              <PlusSquare className="h-4 w-4" />
            </span>
            <span>
              {language === 'ne'
                ? 'तल स्क्रोल गरी "Add to Home Screen" छान्नुहोस्।'
                : 'Scroll down and tap "Add to Home Screen".'}
            </span>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[44px] w-full rounded-xl bg-red-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-900 dark:bg-amber-600 dark:text-stone-950 dark:hover:bg-amber-500"
        >
          {language === 'ne' ? 'बुझें' : 'Got it'}
        </button>
      </div>
    </div>
  );
};
