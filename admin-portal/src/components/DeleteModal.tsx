'use client';

import { useTranslation } from 'react-i18next';
import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export type DeleteItemType = 'recipe' | 'ingredient' | 'ai-recipe';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  itemType?: DeleteItemType | string;
  title?: string;
  itemName: string;
  isDeleting: boolean;
}

const TYPE_CONFIG: Record<DeleteItemType, { titleKey: string; typeKey: string }> = {
  recipe: {
    titleKey: 'রেসিপি ডিলিট করুন',
    typeKey: 'রেসিপি',
  },
  ingredient: {
    titleKey: 'উপকরণ ডিলিট করুন',
    typeKey: 'উপকরণ',
  },
  'ai-recipe': {
    titleKey: 'AI রেসিপি ড্রাফট ডিলিট করুন',
    typeKey: 'AI ড্রাফট',
  },
};

export const DeleteModal: React.FC<DeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  itemType,
  title,
  itemName,
  isDeleting,
}) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  const config = itemType && itemType in TYPE_CONFIG ? TYPE_CONFIG[itemType as DeleteItemType] : null;
  const modalTitle = title || (config ? t(config.titleKey) : t('ডিলিট করুন'));
  const modalItemType = config ? t(config.typeKey) : (itemType || '');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md glass-panel rounded-2xl border border-rose-500/30 shadow-2xl p-6 text-center space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-lg font-bold text-white">{modalTitle}</h3>
          <p className="text-xs text-slate-300 mt-1">
            {t("আপনি কি নিশ্চিত যে আপনি এই")}{' '}{modalItemType}{t("টি ডিলিট করতে চান?")}</p>
          <div className="mt-3 p-3 rounded-xl bg-slate-900/60 border border-white/5">
            <span className="text-sm font-bold text-rose-400 font-sans break-all">
              {itemName}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            {t("এই পরিবর্তনটি ডাটাবেস ও মোবাইল অফলাইন সিঙ্ক উভয় স্থান থেকেই স্থায়ীভাবে মুছে যাবে।")}</p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          >
            {t("বাতিল")}</button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-rose-500 hover:bg-rose-400 text-white shadow-lg shadow-rose-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t("ডিলিট হচ্ছে...")}</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>{t("হ্যাঁ, ডিলিট করুন")}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
