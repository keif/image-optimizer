/**
 * Carries an image chosen on another page over to the image tool. It lives in
 * memory only, so it survives client-side navigation but not a reload.
 */
let pending: File | null = null;

export function handOffImage(file: File): void {
  pending = file;
}

/** Returns the waiting image once, then forgets it. */
export function takeImage(): File | null {
  const file = pending;
  pending = null;
  return file;
}
