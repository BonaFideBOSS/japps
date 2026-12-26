// The player's own volume. Whether there is any sound at all is the site's one
// switch, see use-game-sound.ts.

/** Quiet enough for a first visit in a silent room. */
export const USUAL = 0.6;
const KEY = "japps:dubai-drive:volume";

/** The saved volume from 0 to 1; anything unexpected counts as the usual one. */
export function savedVolume(): number {
  try {
    const value = localStorage.getItem(KEY);
    if (!value?.trim()) return USUAL;
    const share = Number(value);
    return share >= 0 && share <= 1 ? share : USUAL;
  } catch {
    return USUAL;
  }
}

export function saveVolume(share: number) {
  try {
    localStorage.setItem(KEY, String(share));
  } catch {
    // Private windows may refuse; the choice then lasts for this visit.
  }
}

/** Ears hear steps of loudness, not of voltage. */
export const gainOf = (share: number) => share ** 2;
