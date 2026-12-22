/**
 * Wraps a name in invisible Unicode marks that keep its own reading direction. Without them a name
 * such as "370 Gal Tank" is displayed as "Gal Tank 370" in the middle of a Hebrew sentence.
 */
export function isolate(name: string): string {
  return `\u2068${name}\u2069`;
}
