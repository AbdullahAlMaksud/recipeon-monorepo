'use client';

import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UploadCloud,
  Image as ImageIcon,
  X,
  Trash2,
  Check,
  Copy,
  Star,
  Plus,
  ArrowLeft,
  ArrowRight,
  Link as LinkIcon,
  Loader2,
} from 'lucide-react';
import { resolveImageUrl } from '@/lib/image';

interface RecipeImagesUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  targetId: string;
  label?: string;
  helperText?: string;
}

export const RecipeImagesUploader: React.FC<RecipeImagesUploaderProps> = ({
  images,
  onChange,
  targetId,
  label,
  helperText,
}) => {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('');
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const cleanTargetId =
    (targetId || 'recipe')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/(^-|-$)/g, '') || 'recipe';

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setError(t('invalid-image-file-error') || 'Please select valid image files');
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadStatus(null);

    const newlyUploaded: string[] = [];
    const currentTotal = images.length;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const nextIndex = currentTotal + i + 1;
        setUploadStatus(
          files.length > 1
            ? `Uploading image ${i + 1} of ${files.length}...`
            : 'Uploading image...'
        );

        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', 'recipe');
        formData.append('id', cleanTargetId);
        formData.append('index', String(nextIndex));

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (data.success && data.imageKey) {
          newlyUploaded.push(data.imageKey);
        } else {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
      }

      const updated = [...images, ...newlyUploaded];
      onChange(updated);
      setUploadStatus(
        files.length > 1
          ? `Successfully uploaded ${files.length} images`
          : 'Image successfully uploaded'
      );
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleSetCover = (index: number) => {
    if (index === 0 || index >= images.length) return;
    const item = images[index];
    const filtered = images.filter((_, i) => i !== index);
    onChange([item, ...filtered]);
  };

  const handleMove = (index: number, direction: 'left' | 'right') => {
    const targetIdx = direction === 'left' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;
    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    onChange(updated);
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const handleCopy = (key: string, idx: number) => {
    navigator.clipboard.writeText(key);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    if (images.includes(trimmed)) {
      setError('This image is already added');
      return;
    }
    onChange([...images, trimmed]);
    setManualUrl('');
    setShowManualAdd(false);
    setError(null);
  };

  return (
    <div className="space-y-3">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-300">
            {label || 'Recipe Images'}
          </label>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25">
            {images.length} {images.length === 1 ? 'image' : 'images'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowManualAdd(!showManualAdd)}
          className="text-[11px] text-amber-400 hover:text-amber-300 underline cursor-pointer flex items-center gap-1"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{showManualAdd ? 'Close manual add' : 'Add image via URL/Key'}</span>
        </button>
      </div>

      {/* Manual URL input modal / row */}
      {showManualAdd && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-white/10">
          <input
            type="text"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder={`/recipe/${cleanTargetId}/${cleanTargetId}-${images.length + 1}.webp or https://...`}
            className="flex-1 glass-input px-3 py-1.5 rounded-lg text-xs font-mono"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddManualUrl();
              }
            }}
          />
          <button
            type="button"
            onClick={handleAddManualUrl}
            disabled={!manualUrl.trim()}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors disabled:opacity-50"
          >
            Add
          </button>
        </div>
      )}

      {/* Gallery of Uploaded Images */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {images.map((imgKey, idx) => {
            const previewUrl = resolveImageUrl(imgKey);
            const isCover = idx === 0;

            return (
              <div
                key={`${imgKey}-${idx}`}
                className={`relative rounded-xl border p-2.5 flex flex-col justify-between transition-all group ${
                  isCover
                    ? 'border-amber-400/60 bg-amber-500/10 shadow-md shadow-amber-500/5'
                    : 'border-white/10 bg-slate-900/40 hover:border-white/20'
                }`}
              >
                {/* Thumbnail Image */}
                <div className="relative h-28 w-full rounded-lg overflow-hidden bg-slate-950 border border-white/10 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={`Recipe image ${idx + 1}`}
                    className="size-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      const fallback = parent?.querySelector('.gallery-img-fallback');
                      if (fallback) fallback.classList.remove('hidden');
                    }}
                  />
                  <div className="gallery-img-fallback size-full hidden flex-col items-center justify-center text-slate-500 text-[10px] gap-1 p-2 text-center">
                    <ImageIcon className="w-5 h-5" />
                    <span className="truncate max-w-full">Image preview unavailable</span>
                  </div>

                  {/* Cover Badge */}
                  {isCover && (
                    <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Primary Cover</span>
                    </div>
                  )}

                  {/* Order Badge */}
                  {!isCover && (
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-slate-300 text-[10px] font-mono">
                      #{idx + 1}
                    </div>
                  )}
                </div>

                {/* Path and Actions */}
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <p
                      className="font-mono text-amber-300/90 truncate flex-1 select-all"
                      title={imgKey}
                    >
                      {imgKey}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy(imgKey, idx)}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                      title="Copy image key"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Card Controls */}
                  <div className="flex items-center justify-between pt-1 border-t border-white/5">
                    <div className="flex items-center gap-1">
                      {!isCover && (
                        <button
                          type="button"
                          onClick={() => handleSetCover(idx)}
                          className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[10px] font-medium transition-colors border border-amber-500/30"
                          title="Make this the primary recipe cover image"
                        >
                          Set as cover
                        </button>
                      )}
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMove(idx, 'left')}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Move left"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                      )}
                      {idx < images.length - 1 && (
                        <button
                          type="button"
                          onClick={() => handleMove(idx, 'right')}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Move right"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Multi-image Dropzone / Upload Area */}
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
            : images.length > 0
            ? 'border-white/10 bg-slate-900/20 hover:border-amber-500/30 hover:bg-slate-900/40'
            : 'border-white/15 bg-slate-900/30 hover:border-amber-500/40 hover:bg-slate-900/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        {isUploading ? (
          <div className="py-4 flex flex-col items-center space-y-2 text-amber-400">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
            <p className="text-xs font-medium">{uploadStatus || 'Uploading images...'}</p>
          </div>
        ) : (
          <div className="py-2 flex flex-col items-center space-y-1.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
              {images.length > 0 ? <Plus className="w-5 h-5" /> : <UploadCloud className="w-5 h-5" />}
            </div>
            <p className="text-xs font-semibold text-white">
              {images.length > 0
                ? 'Upload more recipe images (select one or multiple)'
                : 'Upload recipe images (drag and drop or click to browse)'}
            </p>
            <p className="text-[11px] text-slate-400">
              Multiple files supported. Automatically formatted as /recipe/{cleanTargetId}/{cleanTargetId}-[index].ext
            </p>
          </div>
        )}
      </div>

      {/* Status & Error Messages */}
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
      {uploadStatus && !isUploading && !error && (
        <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
          <Check className="w-3.5 h-3.5" />
          <span>{uploadStatus}</span>
        </p>
      )}
      {helperText && !error && !uploadStatus && (
        <p className="text-[11px] text-slate-400 mt-0.5">{helperText}</p>
      )}
    </div>
  );
};

export default RecipeImagesUploader;
