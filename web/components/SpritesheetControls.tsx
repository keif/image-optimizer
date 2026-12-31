import type { ReactNode } from 'react';
import { Check, Field, Range } from './fields';
import { clampSide, EXPORT_GROUPS, MAX_SIDE, MIN_SIDE, type SpriteMode } from '@/lib/sprites';
import type { PackingOptions } from '@/lib/types';

function Group({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="border-t py-3.5 first-of-type:border-t-0 first-of-type:pt-0">
      <summary className="font-bold">{title}</summary>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </details>
  );
}

interface SpritesheetControlsProps {
  mode: SpriteMode;
  options: PackingOptions;
  onChange: (options: PackingOptions) => void;
  deduplicate: boolean;
  onDeduplicateChange: (deduplicate: boolean) => void;
  disabled?: boolean;
}

export default function SpritesheetControls({
  mode,
  options,
  onChange,
  deduplicate,
  onDeduplicateChange,
  disabled,
}: SpritesheetControlsProps) {
  const set = (change: Partial<PackingOptions>) => onChange({ ...options, ...change });

  // Uncontrolled, so a half-typed number isn't corrected until you leave the field.
  const side = (key: 'maxWidth' | 'maxHeight') => (
    <input
      type="number"
      inputMode="numeric"
      min={MIN_SIDE}
      max={MAX_SIDE}
      defaultValue={options[key]}
      onChange={(e) => {
        if (clampSide(e.target.value) === Number(e.target.value)) set({ [key]: Number(e.target.value) });
      }}
      onBlur={(e) => {
        const value = clampSide(e.target.value);
        e.target.value = String(value);
        set({ [key]: value });
      }}
      className="input"
    />
  );

  const toggleFormat = (format: string, on: boolean) =>
    set({ outputFormats: on ? [...options.outputFormats, format] : options.outputFormats.filter((f) => f !== format) });

  return (
    <fieldset disabled={disabled} className="min-w-0 disabled:opacity-60">
      <legend className="sr-only">Settings</legend>

      <Group title="Fit" open>
        <Range
          label="Padding"
          max={32}
          unit="px"
          value={options.padding}
          hint="Space around each sprite, so neighbours don't bleed in."
          onChange={(padding) => set({ padding })}
        />
        <div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Max width">{side('maxWidth')}</Field>
            <Field label="Max height">{side('maxHeight')}</Field>
          </div>
          <p className="mt-1.5 text-[13px] text-muted">
            In pixels. Fits sprites up to {options.maxWidth - options.padding * 2} ×{' '}
            {options.maxHeight - options.padding * 2}. If they don&apos;t all fit on one sheet, you get more.
          </p>
        </div>
        <Check
          label="Power of two"
          hint="256, 512, 1024… for older GPUs."
          checked={options.powerOfTwo}
          onChange={(powerOfTwo) => set({ powerOfTwo })}
        />
        {mode === 'pack' && (
          <Check
            label="Shrink giant sprites"
            hint={`Only ones over ${MAX_SIDE.toLocaleString('en-US')} px on a side.`}
            checked={options.autoResize}
            onChange={(autoResize) => set({ autoResize })}
          />
        )}
      </Group>

      <Group title="Sprites" open={mode === 'import'}>
        {mode === 'import' && (
          <Check
            label="Remove duplicates"
            hint="Identical frames share one spot. Only the Sparrow export keeps every frame's name."
            checked={deduplicate}
            onChange={onDeduplicateChange}
          />
        )}
        <Check
          label="Trim transparent edges"
          hint="Sparrow, TexturePacker and Cocos2d exports remember what was trimmed. The others don't."
          checked={options.trimTransparency}
          onChange={(trimTransparency) => set({ trimTransparency })}
        />
        {options.trimTransparency && (
          <>
            <Field label="Only trim">
              <input
                type="text"
                value={options.trimOnly ?? ''}
                onChange={(e) => set({ trimOnly: e.target.value })}
                placeholder="*walk*, *run*"
                className="input"
              />
            </Field>
            <Field label="Trim all except">
              <input
                type="text"
                value={options.trimExcept ?? ''}
                onChange={(e) => set({ trimExcept: e.target.value })}
                placeholder="*idle*"
                disabled={Boolean(options.trimOnly?.trim())}
                className="input disabled:opacity-45"
              />
            </Field>
            <p className="-mt-2 text-[13px] text-muted">
              Match sprite names, with * for anything. Fill in one, or leave both empty to trim every sprite.
            </p>
          </>
        )}
        <Check
          label="Keep frame order"
          hint="Packs sprites in the order they came. Can leave bigger gaps."
          checked={options.packingMode === 'preserve'}
          onChange={(keep) => set({ packingMode: keep ? 'preserve' : 'smart' })}
        />
      </Group>

      <Group title="Export" open>
        <Field label="PNG file size">
          <select
            value={options.compressionQuality}
            onChange={(e) => set({ compressionQuality: e.target.value as PackingOptions['compressionQuality'] })}
            className="input"
          >
            <option value="balanced">Balanced (recommended)</option>
            <option value="best">Smallest, but slower</option>
            <option value="fast">Bigger, but faster</option>
          </select>
        </Field>
        {EXPORT_GROUPS.map((group) => (
          <fieldset key={group.label} className="min-w-0">
            <legend className="mb-2 text-xs font-bold text-muted">{group.label}</legend>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              {group.formats.map(({ value, label }) => (
                <Check
                  key={value}
                  label={label}
                  checked={options.outputFormats.includes(value)}
                  onChange={(on) => toggleFormat(value, on)}
                />
              ))}
            </div>
          </fieldset>
        ))}
        {options.outputFormats.length === 0 && (
          <p className="text-[13px] font-semibold text-bad">Pick at least one format.</p>
        )}
      </Group>
    </fieldset>
  );
}
