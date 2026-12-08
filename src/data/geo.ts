// Countries offered in forms and the member directory. Names come from Intl.DisplayNames in the page language,
// so no country names live in the message files. num = ISO 3166-1 numeric (matches world-atlas and src/data/brics.ts).
// mask: national number pattern ("#" = digit); len: allowed national number lengths.
export type Country = { a2: string; num: string; dial: string; mask?: string; len: [number, number] };

const generic: [number, number] = [6, 12];

export const countries: Country[] = [
  { a2: "KZ", num: "398", dial: "7", mask: "(###) ###-##-##", len: [10, 10] },
  { a2: "RU", num: "643", dial: "7", mask: "(###) ###-##-##", len: [10, 10] },
  { a2: "CN", num: "156", dial: "86", mask: "### #### ####", len: [11, 11] },
  { a2: "IN", num: "356", dial: "91", mask: "##### #####", len: [10, 10] },
  { a2: "BR", num: "076", dial: "55", mask: "(##) #####-####", len: [10, 11] },
  { a2: "ZA", num: "710", dial: "27", mask: "## ### ####", len: [9, 9] },
  { a2: "EG", num: "818", dial: "20", len: [9, 10] },
  { a2: "ET", num: "231", dial: "251", mask: "## ### ####", len: [9, 9] },
  { a2: "IR", num: "364", dial: "98", mask: "### ### ####", len: [10, 10] },
  { a2: "AE", num: "784", dial: "971", mask: "## ### ####", len: [8, 9] },
  { a2: "ID", num: "360", dial: "62", len: [9, 12] },
  { a2: "SA", num: "682", dial: "966", mask: "## ### ####", len: [9, 9] },
  { a2: "BY", num: "112", dial: "375", mask: "(##) ###-##-##", len: [9, 9] },
  { a2: "BO", num: "068", dial: "591", len: [8, 8] },
  { a2: "CU", num: "192", dial: "53", len: [8, 8] },
  { a2: "MY", num: "458", dial: "60", len: [9, 10] },
  { a2: "NG", num: "566", dial: "234", len: [10, 10] },
  { a2: "TH", num: "764", dial: "66", len: [9, 9] },
  { a2: "UG", num: "800", dial: "256", len: [9, 9] },
  { a2: "UZ", num: "860", dial: "998", mask: "(##) ###-##-##", len: [9, 9] },
  { a2: "VN", num: "704", dial: "84", len: [9, 10] },
  { a2: "KG", num: "417", dial: "996", mask: "(###) ###-###", len: [9, 9] },
  { a2: "TJ", num: "762", dial: "992", len: [9, 9] },
  { a2: "TM", num: "795", dial: "993", len: [8, 8] },
  { a2: "AZ", num: "031", dial: "994", mask: "(##) ###-##-##", len: [9, 9] },
  { a2: "GE", num: "268", dial: "995", len: [9, 9] },
  { a2: "AM", num: "051", dial: "374", len: [8, 8] },
  { a2: "MN", num: "496", dial: "976", len: [8, 8] },
  { a2: "TR", num: "792", dial: "90", mask: "(###) ### ## ##", len: [10, 10] },
  { a2: "PK", num: "586", dial: "92", len: [10, 10] },
  { a2: "BD", num: "050", dial: "880", len: [10, 10] },
  { a2: "QA", num: "634", dial: "974", len: [8, 8] },
  { a2: "KW", num: "414", dial: "965", len: [8, 8] },
  { a2: "OM", num: "512", dial: "968", len: [8, 8] },
  { a2: "KR", num: "410", dial: "82", len: [9, 10] },
  { a2: "JP", num: "392", dial: "81", len: [10, 10] },
  { a2: "DE", num: "276", dial: "49", len: generic },
  { a2: "FR", num: "250", dial: "33", len: [9, 9] },
  { a2: "IT", num: "380", dial: "39", len: [9, 11] },
  { a2: "GB", num: "826", dial: "44", len: [10, 10] },
  { a2: "US", num: "840", dial: "1", mask: "(###) ###-####", len: [10, 10] },
];

export const countryByA2 = (a2: string) => countries.find((c) => c.a2 === a2);

/** Apply a "#" mask to digits; without a mask, digits are grouped by three. */
export function formatNational(digits: string, mask?: string): string {
  if (!mask) return digits.replace(/(\d{3})(?=\d)/g, "$1 ");
  let out = "";
  let i = 0;
  for (const ch of mask) {
    if (i >= digits.length) break;
    out += ch === "#" ? digits[i++] : ch;
  }
  return out + digits.slice(i);
}

/** E.164 number or null when the national part does not fit the country. */
export function toE164(a2: string, national: string): string | null {
  const c = countryByA2(a2);
  const digits = national.replace(/\D/g, "");
  if (!c || digits.length < c.len[0] || digits.length > c.len[1]) return null;
  if ((c.a2 === "KZ" && !/^[67]/.test(digits)) || (c.a2 === "RU" && !/^[3-9]/.test(digits))) return null;
  return `+${c.dial}${digits}`;
}

// Kazakhstan: 3 cities of republican significance, 17 regions (oblys), plus Baikonur (content plan 8, TZ 5.4).
// Names live in messages `geo.regions.<code>`. lon/lat: approximate point for the region marker on the map (not a boundary).
export const kzRegions = [
  { code: "astana", kind: "city", lon: 71.43, lat: 51.13 },
  { code: "almaty", kind: "city", lon: 76.89, lat: 43.24 },
  { code: "shymkent", kind: "city", lon: 69.59, lat: 42.32 },
  { code: "abai", kind: "region", lon: 79.3, lat: 48.6 },
  { code: "akmola", kind: "region", lon: 69.4, lat: 52.6 },
  { code: "aktobe", kind: "region", lon: 58.2, lat: 48.4 },
  { code: "almatyRegion", kind: "region", lon: 76.2, lat: 44.6 },
  { code: "atyrau", kind: "region", lon: 52.6, lat: 47.3 },
  { code: "eastKz", kind: "region", lon: 83.6, lat: 49.4 },
  { code: "zhambyl", kind: "region", lon: 72, lat: 44.3 },
  { code: "zhetisu", kind: "region", lon: 79.4, lat: 45.3 },
  { code: "westKz", kind: "region", lon: 51.2, lat: 50.4 },
  { code: "karaganda", kind: "region", lon: 74.3, lat: 48.4 },
  { code: "kostanay", kind: "region", lon: 63.6, lat: 51.4 },
  { code: "kyzylorda", kind: "region", lon: 64.4, lat: 44.9 },
  { code: "mangystau", kind: "region", lon: 53.6, lat: 44 },
  { code: "pavlodar", kind: "region", lon: 76.4, lat: 52.2 },
  { code: "northKz", kind: "region", lon: 69.4, lat: 54.1 },
  { code: "turkestan", kind: "region", lon: 67.9, lat: 43.8 },
  { code: "ulytau", kind: "region", lon: 66.8, lat: 48 },
  { code: "baikonur", kind: "special", lon: 63.3, lat: 45.9 },
] as const;
export type KzRegion = (typeof kzRegions)[number]["code"];

export const communities = ["business", "art", "science", "media", "medicine", "women", "youth", "international", "experts"] as const;
export type Community = (typeof communities)[number];

// Working tier names from the content plan (9); conditions and prices are approved by the club.
export const membershipTiers = ["participant", "resident", "corporate", "strategic", "honorary"] as const;
export type MembershipTier = (typeof membershipTiers)[number];
