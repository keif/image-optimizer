import { describeError, MAX_UPLOAD_BYTES } from './result.ts';
import type { OutputFileInfo, PackingOptions, SheetMetadata } from './types';

export type SpriteMode = 'pack' | 'import';

/** The API's limits for one side of a sheet, in pixels. */
export const MIN_SIDE = 256;
export const MAX_SIDE = 12288;
const DEFAULT_SIDE = 2048;

/** The most files the API can read from one form. */
export const MAX_SPRITES = 1000;

/** An imported sheet comes with Sparrow XML, so that's what it goes back out as. */
export const DEFAULT_FORMATS: Record<SpriteMode, string[]> = { pack: ['json'], import: ['sparrow'] };

export const DEFAULT_PACKING: PackingOptions = {
  padding: 2,
  powerOfTwo: false,
  trimTransparency: false,
  maxWidth: DEFAULT_SIDE,
  maxHeight: DEFAULT_SIDE,
  outputFormats: DEFAULT_FORMATS.pack,
  packingMode: 'smart',
  compressionQuality: 'balanced',
};

export const EXPORT_GROUPS = [
  {
    label: 'Game engines',
    formats: [
      { value: 'godot', label: 'Godot' },
      { value: 'unity', label: 'Unity' },
      { value: 'cocos2d', label: 'Cocos2d' },
      { value: 'sparrow', label: 'Sparrow' },
      { value: 'texturepacker', label: 'TexturePacker' },
    ],
  },
  {
    label: 'Web and data',
    formats: [
      { value: 'json', label: 'JSON' },
      { value: 'css', label: 'CSS' },
      { value: 'xml', label: 'XML' },
      { value: 'csv', label: 'CSV' },
    ],
  },
];

const LABELS = new Map(EXPORT_GROUPS.flatMap((g) => g.formats).map((f) => [f.value, f.label]));

/** These formats can only describe one sheet, so the API writes the first and leaves out the rest. */
const FIRST_SHEET_ONLY = ['unity', 'sparrow', 'texturepacker', 'cocos2d'];

export const exportLabel = (format: string) => LABELS.get(format) ?? format.toUpperCase();

export const missingLaterSheets = (formats: string[], sheetCount: number) =>
  sheetCount > 1 ? formats.filter((f) => FIRST_SHEET_ONLY.includes(f)) : [];

/** Must match the name the exported data files point at, or they won't find the image. */
export const sheetFileName = (index: number) => `spritesheet-${index}.png`;

export interface DataFile extends OutputFileInfo {
  format: string;
  name: string;
}

/** Names each data file, adding the format when two share an extension (Sparrow and XML, say). */
export function dataFiles(outputFiles: Record<string, OutputFileInfo | null>): DataFile[] {
  const files = Object.entries(outputFiles).filter((e): e is [string, OutputFileInfo] => e[1]?.content != null);
  return files.map(([format, info]) => {
    const shared =
      info.extension !== `.${format}` &&
      files.some(([other, o]) => other !== format && o.extension === info.extension);
    return { ...info, format, name: `spritesheet${shared ? `-${format}` : ''}${info.extension}` };
  });
}

/** Keeps a typed size inside what the API accepts. */
export function clampSide(value: string): number {
  const side = parseInt(value, 10);
  return Number.isNaN(side) ? DEFAULT_SIDE : Math.min(Math.max(side, MIN_SIDE), MAX_SIDE);
}

/** Share of all the sheets covered by sprites, 0 to 1. */
export function filled(sheets: Pick<SheetMetadata, 'width' | 'height' | 'efficiency'>[]): number {
  const area = sheets.reduce((sum, s) => sum + s.width * s.height, 0);
  return area > 0 ? sheets.reduce((sum, s) => sum + s.width * s.height * s.efficiency, 0) / area : 0;
}

/** Request size, with about 300 bytes of form headers for each file. */
export const uploadSize = (files: Pick<File, 'size' | 'name'>[]) =>
  files.reduce((sum, f) => sum + f.size + f.name.length + 300, 0);

export const isTooBig = (files: Pick<File, 'size' | 'name'>[]) => uploadSize(files) > MAX_UPLOAD_BYTES;

/** File names used more than once. Exported data finds sprites by name, so these get mixed up. */
export function repeatedNames(files: Pick<File, 'name'>[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const { name } of files) (seen.has(name) ? repeated : seen).add(name);
  return [...repeated];
}

/** One setting to change when a fixed-up sheet came out bigger than the one it replaces. */
export function suggestSheetFix(options: PackingOptions): { label: string; options: PackingOptions } | null {
  if (options.powerOfTwo) return { label: 'Turn off power of two', options: { ...options, powerOfTwo: false } };
  if (options.compressionQuality !== 'best') {
    return { label: 'Try the smallest PNG', options: { ...options, compressionQuality: 'best' } };
  }
  return null;
}

/** Puts the API's packing errors into words that match the settings on the page. */
export function describePackError(err: unknown): string {
  const message = describeError(err).replace(/^Failed to pack sprites: /i, '');

  const tooBig = message.match(
    /largest sprite '(.+)' is (\d+)x(\d+) pixels, but max sheet dimensions are (\d+)x(\d+)\. Try increasing maxWidth and maxHeight to (\d+)x(\d+)/
  );
  if (tooBig) {
    const [, name, w, h, sheetW, sheetH, newW, newH] = tooBig;
    return `${name} is ${w} × ${h}, which doesn't fit on a ${sheetW} × ${sheetH} sheet. Set the max size to ${newW} × ${newH}.`;
  }
  const empty = message.match(/frame '(.+)' is fully transparent/);
  if (empty) return `${empty[1]} is completely transparent. Remove it, or turn off "Trim transparent edges".`;
  if (message.includes('too many atlas splits')) {
    return 'These sprites need more than 10 sheets. Raise the max width and height, or pack fewer at once.';
  }
  return message.charAt(0).toUpperCase() + message.slice(1);
}
