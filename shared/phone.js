/**
 * Turns what someone typed into E.164, or null if it isn't a phone number.
 * Numbers without a country code are read as Sri Lankan.
 * @param {string} input
 */
export function toE164(input) {
  let value = input.trim().replace(/[\s().-]/g, '');
  if (value.startsWith('00')) value = `+${value.slice(2)}`;
  if (/^0\d{9}$/.test(value)) value = `+94${value.slice(1)}`;
  else if (/^7\d{8}$/.test(value)) value = `+94${value}`;
  else if (/^94\d{9}$/.test(value)) value = `+${value}`;
  // "+94 (0)77 ..." keeps a 0 that has to go.
  value = value.replace(/^\+940(?=\d{9}$)/, '+94');

  if (!/^\+[1-9]\d{7,14}$/.test(value)) return null;
  if (value.startsWith('+94') && !/^\+94[1-9]\d{8}$/.test(value)) return null;
  return value;
}
