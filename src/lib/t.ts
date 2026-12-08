// next-intl types keys strictly; menus and data tables build keys from data, so they need a loose signature.
export type LooseT = (key: string, values?: Record<string, string | number>) => string;
export const loose = (t: unknown) => t as LooseT;
