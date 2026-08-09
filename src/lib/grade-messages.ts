// Copy pools for the "what you need" callout's emotional states. Picked
// per class/term (deterministically, not via Math.random — see pickMessage)
// so the message doesn't feel canned when a student has several classes in
// the same state at once.

export const MISSED_TARGET_MESSAGES: string[] = [
  "This one didn't go the way you hoped.",
  "Sometimes the math just doesn't work in your favor.",
  "This term got away from you.",
  "Not the ending you were working toward.",
  "This one stings. It's okay to feel that.",
  "The window closed on this one.",
  "This term is behind you now.",
  "It didn't come together this time.",
  "Some terms just don't go your way.",
  "This one hurt. That means you cared.",
  "You wanted more from this. That's not a bad thing.",
  "The numbers didn't land where you needed them to.",
  "This one slipped away.",
  "Not every term ends the way you planned.",
  "The ceiling came sooner than you deserved.",
  "This term ran out of room.",
  "It didn't work out this time around.",
  "You gave it what you had. It just wasn't enough this time.",
  "This one is done. Let yourself feel it.",
  "The grade you wanted isn't there anymore. That's a hard thing to see.",
];

export const ON_TRACK_MESSAGES: string[] = [
  "You're already there — even a rough stretch won't change that.",
  "Your target is locked in. Everything from here is a bonus.",
  "Whatever happens next, this one's already a win.",
  "You've done the work. The rest is just finishing strong.",
  "This term is yours no matter what's left on the table.",
];

// A simple string hash (djb2), not Math.random() — it must return the same
// index for the same seed on both the server and the client, or React
// throws a hydration mismatch the moment this text reaches the page.
function stableIndex(seed: string, length: number): number {
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 33) ^ seed.charCodeAt(i);
  }
  return Math.abs(hash) % length;
}

export function pickMessage(pool: string[], seed: string): string {
  if (pool.length === 0) return "";
  return pool[stableIndex(seed, pool.length)] ?? pool[0] ?? "";
}
