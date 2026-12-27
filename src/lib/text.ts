export function formatPoints(points: number): string {
  return points === 1 ? '1 punto' : `${points} puntos`;
}

/** "Caro, Beto y Ana" */
export function formatNames(names: string[]): string {
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

/**
 * Lays a term out in at most two lines, breaking only between words and
 * keeping the two lines as even as possible. With the line count fixed, iOS can't
 * split a long word across lines (e.g. "supermercad / o"): if a word doesn't fit,
 * the text shrinks instead.
 */
export function splitLines(term: string): string[] {
  const words = term.trim().split(/\s+/);
  if (words.length < 2) return [term.trim()];
  let best: string[] = [term.trim()];
  let bestWidth = Infinity;
  for (let index = 1; index < words.length; index += 1) {
    const first = words.slice(0, index).join(' ');
    const second = words.slice(index).join(' ');
    const width = Math.max(first.length, second.length);
    if (width < bestWidth) {
      bestWidth = width;
      best = [first, second];
    }
  }
  return best;
}

export function claimTitle(points: number): string {
  return points === 1 ? '¿De quién es este punto?' : `¿De quién son estos ${points} puntos?`;
}
