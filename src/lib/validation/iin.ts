// Kazakhstan IIN (individuals) and BIN (legal entities): 12 digits, the last one is a checksum.
// Checksum: weights 1..11 over the first 11 digits, mod 11; if the result is 10, repeat with weights 3..11,1,2;
// a second 10 means the number is invalid. Same algorithm for IIN and BIN.
const W1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const W2 = [3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2];

export function checksumOk(value: string): boolean {
  if (!/^\d{12}$/.test(value)) return false;
  const d = [...value].map(Number);
  const sum = (w: number[]) => w.reduce((acc, wi, i) => acc + wi * d[i], 0) % 11;
  let check = sum(W1);
  if (check === 10) check = sum(W2);
  if (check === 10) return false;
  return check === d[11];
}

// IIN: YYMMDD birth date, then the century/sex digit 1-6.
export function isIin(value: string): boolean {
  if (!checksumOk(value)) return false;
  const month = Number(value.slice(2, 4));
  const day = Number(value.slice(4, 6));
  const centurySex = Number(value[6]);
  return month >= 1 && month <= 12 && day >= 1 && day <= 31 && centurySex >= 1 && centurySex <= 6;
}

// BIN: YYMM of registration, then the entity type digit 4-6 (resident / non-resident legal entity, IE joint venture).
export function isBin(value: string): boolean {
  if (!checksumOk(value)) return false;
  const month = Number(value.slice(2, 4));
  const kind = Number(value[4]);
  return month >= 1 && month <= 12 && kind >= 4 && kind <= 6;
}

export const isIinOrBin = (value: string) => isIin(value) || isBin(value);
