// Receipt printers print a code page, not Unicode. Everything is folded to
// plain ASCII; Devanagari has no ASCII form, so it is left out.

const REPLACEMENTS: [RegExp, string][] = [
  [/[×✕]/g, 'x'],
  [/[−–—]/g, '-'],
  [/[‘’]/g, "'"],
  [/[“”]/g, '"'],
  [/…/g, '...'],
  [/₹|रू|रु\.?/g, 'Rs'],
];

export function toAscii(text: string): string {
  let out = text;
  for (const [pattern, value] of REPLACEMENTS) out = out.replace(pattern, value);
  return out
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e\n]/g, '')
    .replace(/ {2,}/g, ' ')
    .trim();
}

/** Breaks text into lines of at most `width`, on spaces where it can. */
export function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(' ').filter(Boolean)) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= width) current = next;
    else {
      if (current) lines.push(current);
      current = word;
      while (current.length > width) {
        lines.push(current.slice(0, width));
        current = current.slice(width);
      }
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

/**
 * Left text and right text on one line. A long left side wraps at full
 * width; the right side goes on its last line, or under it if it can't fit.
 */
export function columns(left: string, right: string, width: number): string[] {
  const lines = wrap(left, width);
  const last = lines[lines.length - 1] ?? '';
  const gap = width - last.length - right.length;
  if (gap >= 1) lines[lines.length - 1] = last + ' '.repeat(gap) + right;
  else lines.push(right.padStart(width));
  return lines;
}
