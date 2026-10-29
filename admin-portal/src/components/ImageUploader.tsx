'use client';

import { useTranslation } from 'react-i18next';
import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, Check, X, Copy, HardDrive, Image as ImageIcon } from 'lucide-react';
import { resolveImageUrl } from '@/lib/image';

interface ImageUploaderProps {
  value: string;
  onChange: (imageKey: string) => void;
  type: 'recipe' | 'ingredient';
  targetId: string;
  index?: number;
  label?: string;
  helperText?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  type,
  targetId,
  index = 1,
  label,
  helperText,
}) => {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ storageType?: string; message?: string } | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hasImgError, setHasImgError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(t('অনুগ্রহ করে একটি সঠিক ইমেজ ফাইল (PNG, JPG, WEBP, SVG) নির্বাচন করুন'));
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccessInfo(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    formData.append('id', targetId || (type === 'recipe' ? 'recipe' : 'item'));
    formData.append('index', String(index));

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        // Set the relative key into form state
        onChange(data.imageKey);
        setSuccessInfo({
          storageType: data.storageType,
          message: data.message,
        });
      } else {
        setError(data.error || t('আপলোড ব্যর্থ হয়েছে'));
      }
    } catch (err: any) {
      setError(err.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleCopyKey = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const previewSrc = resolveImageUrl(value);

  useEffect(() => {
    setHasImgError(false);
  }, [previewSrc]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-300">
          {label || (type === 'recipe' ? t("রেসিপির কভার ছবি") : t("উপকরণের ছবি"))}
        </label>
        <button
          type="button"
          onClick={() => setShowManualInput(!showManualInput)}
          className="text-[11px] text-amber-400 hover:text-amber-300 underline cursor-pointer"
        >
          {showManualInput ? t("ফাইল আপলোডার দেখান") : t("সরাসরি কী / URL এডিট করুন")}
        </button>
      </div>

      {/* Manual Input mode toggle */}
      {showManualInput ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              type === 'recipe'
                ? `/recipe/${targetId || 'slug'}/${targetId || 'slug'}-${index}.webp`
                : `/ingredient/${targetId || 'slug'}.webp`
            }
            className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs font-mono"
          />
        </div>
      ) : (
        /* Drag & Drop Upload Card */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-4 transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
            isDragging
              ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
              : value
              ? 'border-white/15 bg-slate-900/40 hover:border-amber-500/40'
              : 'border-white/15 bg-slate-900/30 hover:border-amber-500/40 hover:bg-slate-900/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
          />

          {isUploading ? (
            <div className="py-4 flex flex-col items-center space-y-2 text-amber-400">
              <div className="w-7 h-7 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">{t("ইমেজ আপলোড হচ্ছে...")}</p>
            </div>
          ) : value ? (
            /* Uploaded Preview State */
            <div className="w-full flex items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-slate-800 border border-white/10 shrink-0 flex items-center justify-center">
                  {hasImgError || !previewSrc ? (
                    <ImageIcon className="w-6 h-6 text-slate-500" />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewSrc}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={() => setHasImgError(true)}
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>{t("আপলোড সম্পন্ন")}</span>
                    </span>

                    {successInfo?.storageType === 'github' ? (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 flex items-center gap-1">
                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                        </svg>
                        <span>GitHub Assets</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                        <HardDrive className="w-3 h-3" />
                        <span>{t("লোকাল/ক্লাউড রেডি")}</span>
                      </span>
                    )}
                  </div>

                  <p className="font-mono text-xs text-amber-300 truncate mt-1 select-all" title={value}>
                    {value}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {t("ক্লিক করে নতুন ছবি দিয়ে পরিবর্তন করতে পারবেন")}</p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                  title={t("ইমেজ কী কপি করুন")}
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                  title={t("ছবি বাদ দিন")}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Empty Dropzone State */
            <div className="py-3 flex flex-col items-center space-y-1.5">
              <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-white">
                {t("ছবি নির্বাচন করতে ক্লিক করুন বা এখানে টেনে এনে ছেড়ে দিন")}</p>
              <p className="text-[11px] text-slate-400 font-mono">
                {type === 'recipe'
                  ? `Path: /recipe/${targetId || 'id'}/${targetId || 'id'}-${index}.webp`
                  : `Path: /ingredient/${targetId || 'id'}.webp`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      {error && (
        <p className="text-xs text-rose-400 mt-1">{error}</p>
      )}
      {successInfo?.message && (
        <p className="text-[11px] text-emerald-400/90 mt-1">{successInfo.message}</p>
      )}
      {helperText && !error && !successInfo && (
        <p className="text-[11px] text-slate-400 mt-0.5">{helperText}</p>
      )}
    </div>
  );
};
