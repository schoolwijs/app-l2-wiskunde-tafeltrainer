// Error patterns for a wrong answer to `a × b`. Pure functions: no DOM, no SDK.
// The codes are the `errorTypes` keys in schoolwijs.json; the speler groups them into error patterns
// for the teacher.

export const ERROR_TYPES = ['buurtafel', 'optelling', 'omgewisseld', 'andere'];

// The product one step next to a × b: the neighbouring table ((a ± 1) × b) or one step
// further/back in the same table (a × (b ± 1)). A factor 0 does not count.
function neighbour(a, b, response) {
  const candidates = [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]];
  const hit = candidates.find(([x, y]) => x >= 1 && y >= 1 && x * y === response);
  return hit ? { a: hit[0], b: hit[1] } : null;
}

// The digits of the right answer in reverse order, e.g. 21 for 12 (but not 3 for 30).
function swapped(expected, response) {
  const digits = String(expected);
  const reversed = [...digits].reverse().join('');
  return digits.length > 1 && reversed[0] !== '0' && reversed !== digits && Number(reversed) === response;
}

/**
 * Why is `response` wrong for `a × b`? Returns null when it is right, otherwise `{ type }`
 * (plus the neighbouring product `{ a, b }` for 'buurtafel').
 * When several patterns fit, the first one wins: buurtafel, optelling, omgewisseld.
 */
export function classifyError(a, b, response) {
  const expected = a * b;
  if (response === expected) return null;
  const near = neighbour(a, b, response);
  if (near) return { type: 'buurtafel', ...near };
  if (response === a + b) return { type: 'optelling' };
  if (swapped(expected, response)) return { type: 'omgewisseld' };
  return { type: 'andere' };
}
