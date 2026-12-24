'use client';

import { useId, type ReactNode } from 'react';
import type { OptimizationOptions } from '@/lib/types';

type Format = NonNullable<OptimizationOptions['format']>;

const FORMATS: { value: Format | undefined; label: string }[] = [
  { value: undefined, label: 'Same' },
  { value: 'webp', label: 'WebP' },
  { value: 'avif', label: 'AVIF' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'gif', label: 'GIF' },
];

const labelClass = 'mb-2 flex justify-between text-[15px] font-semibold';

function Range({
  label,
  value,
  min = 0,
  max,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  hint?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label} <span className="tabular-nums">{value}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-mint-700"
      />
      {hint && <p className="mt-1 text-[13px] text-muted">{hint}</p>}
    </div>
  );
}

function Check({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[15px]">
      <input
        type="checkbox"
        checked={checked ?? false}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-[3px] size-[18px] shrink-0 accent-mint-700"
      />
      <span>
        {label}
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}

interface OptimizationControlsProps {
  options: OptimizationOptions;
  onChange: (options: OptimizationOptions) => void;
  disabled?: boolean;
  originalFormat?: Format;
}

export default function OptimizationControls({ options, onChange, disabled, originalFormat }: OptimizationControlsProps) {
  const formatLabelId = useId();
  const set = (change: Partial<OptimizationOptions>) => onChange({ ...options, ...change });
  const format = options.format ?? originalFormat;

  const dimension = (key: 'width' | 'height') => (
    <input
      type="number"
      min={1}
      inputMode="numeric"
      placeholder="Auto"
      value={options[key] ?? ''}
      onChange={(e) => {
        const value = parseInt(e.target.value, 10);
        set({ [key]: value > 0 ? value : undefined });
      }}
      className="input"
    />
  );

  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-5 disabled:opacity-60">
      <legend className="sr-only">Settings</legend>

      <Range
        label="Quality"
        min={1}
        max={100}
        value={options.quality ?? 80}
        hint="Lower is smaller. Higher looks better."
        onChange={(quality) => set({ quality })}
      />

      <div>
        <p id={formatLabelId} className={labelClass}>
          Format
        </p>
        <div role="group" aria-labelledby={formatLabelId} className="flex flex-wrap gap-1.5">
          {FORMATS.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              className="toggle"
              aria-pressed={options.format === value}
              onClick={() => set({ format: value })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Width">{dimension('width')}</Field>
          <Field label="Height">{dimension('height')}</Field>
        </div>
        <p className="mt-1.5 text-[13px] text-muted">In pixels. Leave them empty to keep the size. Set just one to keep the shape; set both and any gap is filled in.</p>
      </div>

      <details className="border-t pt-3.5">
        <summary className="font-bold">More options</summary>
        <div className="mt-4 flex flex-col gap-4">
          <Check
            label="Lossless"
            hint={
              format === 'jpeg'
                ? 'JPEG always loses a little. Pick WebP or PNG to keep every pixel.'
                : 'Keeps every pixel. Bigger for photos.'
            }
            checked={options.losslessMode}
            onChange={(losslessMode) => set({ losslessMode })}
          />
          <Check
            label="Convert to sRGB"
            hint="Colours look the same everywhere."
            checked={options.forceSRGB}
            onChange={(forceSRGB) => set({ forceSRGB })}
          />

          {(options.width || options.height) && (
            <Field label="Resize method">
              <select
                value={options.interpolator ?? 'bicubic'}
                onChange={(e) => set({ interpolator: e.target.value as OptimizationOptions['interpolator'] })}
                className="input"
              >
                <option value="bicubic">Bicubic (best for most)</option>
                <option value="nohalo">NoHalo (sharper)</option>
                <option value="bilinear">Bilinear (faster)</option>
                <option value="nearest">Nearest (pixel art)</option>
              </select>
            </Field>
          )}

          {format === 'jpeg' && (
            <>
              <Check
                label="Progressive"
                hint="Shows a rough version first, then sharpens."
                checked={options.progressive}
                onChange={(progressive) => set({ progressive })}
              />
              <Check
                label="Optimize Huffman tables"
                hint="A bit smaller, a bit slower."
                checked={options.optimizeCoding}
                onChange={(optimizeCoding) => set({ optimizeCoding })}
              />
              <Field label="Chroma subsampling">
                <select
                  value={options.subsample ?? 0}
                  onChange={(e) => set({ subsample: Number(e.target.value) })}
                  className="input"
                >
                  <option value="0">Auto</option>
                  <option value="1">4:4:4 (best quality)</option>
                  <option value="2">4:2:2 (balanced)</option>
                  <option value="3">4:2:0 (smallest)</option>
                </select>
              </Field>
              <Range
                label="Smoothing"
                max={100}
                value={options.smooth ?? 0}
                hint="A slight blur makes the file smaller."
                onChange={(smooth) => set({ smooth })}
              />
            </>
          )}

          {format === 'png' && (
            <>
              <Range
                label="Compression level"
                max={9}
                value={options.compression ?? 6}
                hint="Higher is smaller and slower."
                onChange={(compression) => set({ compression })}
              />
              <Range
                label="OxiPNG level"
                max={6}
                value={options.oxipngLevel ?? 2}
                hint="Higher is smaller and slower."
                onChange={(oxipngLevel) => set({ oxipngLevel })}
              />
              <Check
                label="Interlaced"
                hint="Shows a rough version first, then sharpens."
                checked={options.interlace}
                onChange={(interlace) => set({ interlace })}
              />
              <Check
                label="Limit to 256 colours"
                hint="Much smaller for logos and flat art."
                checked={options.palette}
                onChange={(palette) => set({ palette })}
              />
            </>
          )}

          {format === 'webp' && (
            <>
              <Check
                label="WebP lossless encoding"
                hint="Keeps every pixel. Bigger for photos."
                checked={options.lossless}
                onChange={(lossless) => set({ lossless })}
              />
              <Range
                label="Compression effort"
                max={6}
                value={options.effort ?? 4}
                hint="Higher is smaller and slower."
                onChange={(effort) => set({ effort })}
              />
              <Range
                label="Encoding method"
                max={6}
                value={options.webpMethod ?? 4}
                hint="Higher is smaller and slower."
                onChange={(webpMethod) => set({ webpMethod })}
              />
            </>
          )}
        </div>
      </details>
    </fieldset>
  );
}
