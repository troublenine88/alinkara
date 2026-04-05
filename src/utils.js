const defaultSettings = {
  id: '00000000-0000-0000-0000-000000000001',
  org_name: 'ပရိယတ္တိသဒ္ဓမ္မရက္ခိတ သာမဏေကျော် စာမေးပွဲ',
  exam_iteration: '၁', exam_year: '2026',
  level1_prefix: 'LV1', level2_prefix: 'LV2', level3_prefix: 'LV3',
  pass_mahawa_lv1: 40, pass_anguttara_lv1: 40, pass_dhammapada_lv1: 40,
  pass_mahawa_lv2: 40, pass_anguttara_lv2: 40, pass_dhammapada_lv2: 40,
  pass_mahawa_lv3: 40, pass_anguttara_lv3: 40, pass_dhammapada_lv3: 40,
  dist_mark_lv1: 75, dist_mark_lv2: 75, dist_mark_lv3: 75
}

export const toMyanmarNumber = (num) => {
  if (num === null || num === undefined) return ''
  const myanmarDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉']
  return num.toString().split('').map(digit => {
    const n = parseInt(digit)
    return n >= 0 && n <= 9 ? myanmarDigits[n] : digit
  }).join('')
}