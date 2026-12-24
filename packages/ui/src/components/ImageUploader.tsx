import { useRef, type ChangeEvent } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { cn } from '../utils/cn';

export interface ImageUploaderProps {
  label?: string;
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  hint?: string;
  className?: string;
}

export function ImageUploader({
  label = 'Upload images',
  images,
  onChange,
  maxImages = 6,
  hint = 'PNG, JPG, or WEBP up to 5 MB each.',
  className,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    const remaining = Math.max(0, maxImages - images.length);
    const urls = files.slice(0, remaining).map((file) => URL.createObjectURL(file));
    onChange([...images, ...urls]);
    event.target.value = '';
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label ? (
        <span className="block text-xs font-semibold text-pw-teal">{label}</span>
      ) : null}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-pw-sky bg-pw-ice/40 px-4 py-6 text-center transition hover:border-pw-cyan hover:bg-pw-ice/70"
      >
        <UploadCloud className="mb-2 h-6 w-6 text-pw-cyan" />
        <span className="text-sm font-semibold text-pw-teal">
          Click to choose photos
        </span>
        <span className="mt-0.5 text-xs text-slate-500">{hint}</span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        onChange={handleFiles}
      />

      {images.length > 0 ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-pw-border bg-white"
            >
              <img src={src} alt={`Upload ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => removeImage(index)}
                className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-pw-teal/85 text-white opacity-90 transition hover:bg-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
