/** In a formula a plain comma separates the items of a list: `-1,0,1`, `(5,2)`, `[0,5]`. A comma that is part of a number is written `{,}` (see tex.ts).
 *  The widgets of the articles build their formulas from numbers formatted the reader's way, `0,25` in Indonesian and `1,000` in English, so those commas
 *  are braced here before a formula is drawn. Authored text writes the braces itself. */
export function braceNumberCommas(src: string, lang: 'en' | 'id'): string {
  // words inside \text{...} are printed as they stand, braces and all, so they are left alone
  return src
    .split(/(\\(?:text|textrm|mathrm|operatorname)\{[^{}]*\})/)
    .map((part, i) => {
      if (i % 2) return part
      // Indonesian: one comma between two numbers is the decimal mark; a chain of them (1,2,3) is a list
      if (lang === 'id') return part.replace(/(?<!\d|\d,|\{,\})(\d+),(?=\d+(?!\d|,\d|\{,\}))/g, '$1{,}')
      // English: commas before groups of exactly three digits
      return part.replace(/(?<![\d,.]|\{,\})\d{1,3}(?:,\d{3})+(?![\d,])/g, (n) => n.replace(/,/g, '{,}'))
    })
    .join('')
}
