// Marks one blank of a program in a fill step.
//
// The blank is still one exact piece of code. What is forgiven is only what
// the language itself does not care about: spaces around brackets, commas and
// between words, 'a' for "a", and SQL keywords or a hex color typed in the
// other case. Curly quotes are forgiven too, because phones type them unasked.
//
// 'a' and "a" are the same thing in Python, JavaScript and TypeScript but not
// in C++ or SQL, so a blank there must not hold a quoted text;
// tools/check-fill-templates.mjs refuses one.

/** The blank with its quotes made alike and its meaningless spaces gone. */
export function plainCode(s: string): string {
  const straight = s.trim().replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
  return straight
    .split(/("[^"]*"|'[^']*')/)
    .map((piece, i) =>
      i % 2 === 1
        ? `"${piece.slice(1, -1)}"`
        : piece.replace(/\s+/g, ' ').replace(/ ?([()[\]{},]) ?/g, '$1'),
    )
    .join('')
}

/** GROUP BY, FROM, … — but not a lone T, which is a name and has a case. */
const isKeyword = (want: string) => /^[A-Z]{2,}( [A-Z]+)*$/.test(want)

export function sameCode(typed: string, want: string): boolean {
  const a = plainCode(typed)
  const b = plainCode(want)
  if (a === b) return true
  if (isKeyword(want)) return a.toUpperCase() === b
  // one channel of a hex color
  return want === 'ff' && a === 'FF'
}
