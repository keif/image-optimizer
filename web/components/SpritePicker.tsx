import Blob from './Blob';
import { formatBytes } from '@/lib/result';
import type { SpriteMode } from '@/lib/sprites';

export interface Picture {
  file: File;
  /** An object URL, which is also what tells two pictures apart. */
  url: string;
}

const CHIPS = [
  { label: 'PNG', color: 'bg-mint text-ink' },
  { label: 'WebP', color: 'bg-panel' },
  { label: 'JPEG', color: 'bg-peach text-ink' },
  { label: 'GIF', color: 'bg-panel' },
];

const ZONE = {
  pack: {
    title: 'Drop your sprites here',
    hint: 'or choose them from your computer, up to 20 MB in total',
    button: 'Choose sprites',
  },
  import: {
    title: 'Drop a sheet and its XML here',
    hint: 'or choose both from your computer. The XML needs to be in Sparrow format.',
    button: 'Choose files',
  },
};

/** The empty state. The canvas around it takes the drop. */
export function SpriteDropZone({ mode, dragging, onOpen }: { mode: SpriteMode; dragging: boolean; onOpen: () => void }) {
  const { title, hint, button } = ZONE[mode];
  return (
    <div className="px-1 py-6 tab:px-10 tab:py-12">
      <div
        onClick={onOpen}
        className={`relative mx-auto max-w-[520px] cursor-pointer rounded-zone border-[3px] border-dashed border-mint-700 px-5 pt-10 pb-9 text-center shadow-signature transition-transform duration-300 ease-squish motion-reduce:transition-none tab:px-8 ${
          dragging ? 'bg-panel' : 'bg-raised tab:-rotate-[1.2deg] tab:hover:rotate-0'
        }`}
      >
        <Blob className="absolute -bottom-3 -left-2.5 w-[72px] rotate-6 tab:-bottom-3.5 tab:-left-[26px] tab:w-[104px]" />
        <h2 className="text-2xl font-extrabold">{dragging ? 'Let go to add them' : title}</h2>
        <p className="mx-auto mt-1 mb-5 max-w-[36ch] text-[15px] text-muted">{hint}</p>
        {/* The click bubbles to the zone, which opens the file picker. */}
        <button type="button" className="btn btn-ink">
          {button}
        </button>
        <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Supported formats">
          {CHIPS.map(({ label, color }) => (
            <li key={label} className={`rounded-full px-[11px] py-[5px] text-xs font-bold ${color}`}>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SpriteGrid({ sprites, onRemove }: { sprites: Picture[]; onRemove: (url: string) => void }) {
  return (
    <ul
      aria-label="Your sprites"
      className="grid max-h-[60vh] grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2.5 overflow-y-auto p-1"
    >
      {sprites.map(({ file, url }, i) => (
        <li key={url} className="relative min-w-0 rounded-xl border bg-raised p-2">
          <img src={url} alt="" loading="lazy" className="rr-block h-16 w-full object-contain" />
          <p id={`sprite-${i}`} className="rr-mask mt-1.5 truncate text-xs text-muted">
            {file.name}
          </p>
          {/* Labelled by the name above, which the heatmap recorder masks. An aria-label would leak it. */}
          <button
            type="button"
            id={`remove-${i}`}
            aria-label="Remove"
            aria-labelledby={`remove-${i} sprite-${i}`}
            onClick={() => onRemove(url)}
            className="absolute top-1 right-1 grid size-6 place-items-center rounded-lg bg-ink/78 text-sm leading-none font-bold text-cream"
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ImportFiles({ sheet, xml, onOpen }: { sheet: Picture | null; xml: File | null; onOpen: () => void }) {
  return (
    <div>
      {sheet && (
        <img src={sheet.url} alt="Your sheet" className="rr-block mx-auto max-h-[60vh] max-w-full border-2 border-fg object-contain" />
      )}
      <div className="note mt-4 border">
        <strong className="block">
          {!sheet ? 'Now add the sheet image.' : !xml ? 'Now add its XML.' : 'Ready to fix up.'}
        </strong>
        {sheet && (
          <p className="tabular-nums">
            <span className="rr-mask break-all">{sheet.file.name}</span> · {formatBytes(sheet.file.size)}
          </p>
        )}
        {xml && (
          <p className="tabular-nums">
            <span className="rr-mask break-all">{xml.name}</span> · {formatBytes(xml.size)}
          </p>
        )}
        {!sheet && 'The XML only says where each sprite is. '}
        {!xml && 'It tells us where each sprite is. It needs to be in Sparrow format. '}
        <button type="button" onClick={onOpen} className="text-link font-semibold">
          {!sheet ? 'Choose the image' : !xml ? 'Choose the XML file' : 'Swap a file'}
        </button>
      </div>
    </div>
  );
}
