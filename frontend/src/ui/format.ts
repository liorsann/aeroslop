const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const precise = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat('he-IL', {
  dateStyle: 'short',
  timeStyle: 'short',
});

/**
 * Invisible Unicode marks around a left-to-right value. Without them "1,970 lb" is displayed as
 * "lb 1,970" in Hebrew text, and a minus sign ends up on the wrong side.
 */
const leftToRight = (text: string) => `\u2066${text}\u2069`;

export const formatNumber = (value: number) =>
  // Rounding a tiny negative value would show "-0".
  leftToRight(whole.format(Math.round(value) + 0));
export const formatWeight = (value: number) =>
  leftToRight(`${precise.format(value)} lb`);
export const formatMoment = (value: number) =>
  leftToRight(`${whole.format(Math.round(value) + 0)} lb·ft`);
export const formatDistance = (value: number) =>
  leftToRight(`${precise.format(value)} ft`);
export const formatDate = (value: string) => date.format(new Date(value));

/** Keeps a name in its own direction inside a sentence, whatever language it is in. */
export const isolate = (name: string) => `\u2068${name}\u2069`;
