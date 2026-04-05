export const toMyanmarNumber = (num) => {
  if (num === null || num === undefined) return ''
  const myanmarDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉']
  return num.toString().split('').map(digit => {
    const n = parseInt(digit)
    return n >= 0 && n <= 9 ? myanmarDigits[n] : digit
  }).join('')
}
