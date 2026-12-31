/**
 * Carries an image chosen on another page over to the image tool. The image
 * lives in memory only, so it survives client-side navigation but not a full
 * page load, which Next falls back to after a deploy or a failed request. A
 * marker in sessionStorage lets the image tool tell when that happened.
 */
const MARKER = 'image-handoff';
let pending: File | null = null;

export function handOffImage(file: File): void {
  pending = file;
  try {
    sessionStorage.setItem(MARKER, '1');
  } catch {
    // Storage is blocked. The image still carries over; only the notice is lost.
  }
}

/** Returns the waiting image once, or 'lost' if one was sent but didn't arrive. */
export function takeImage(): File | 'lost' | null {
  const file = pending;
  pending = null;
  let sent = false;
  try {
    sent = sessionStorage.getItem(MARKER) !== null;
    sessionStorage.removeItem(MARKER);
  } catch {
    // Storage is blocked.
  }
  return file ?? (sent ? 'lost' : null);
}
