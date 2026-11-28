/**
 * A vendor account can run several restaurants. An outlet's name is "<restaurant> · <area>" (for example "Smash Guys · Indiranagar"), so the restaurant is the
 * part before the dot and no extra data is stored. A plain outlet name ("Koramangala") belongs to the vendor's own business name.
 */
export const SEP = " · ";
export const restaurantOf = (outlet: { name?: string; address: string }, fallback: string): string => (outlet.name?.includes(SEP) ? outlet.name.split(SEP)[0] : fallback).trim();
export const areaOf = (outlet: { name?: string; address: string }): string => (outlet.name?.includes(SEP) ? outlet.name.split(SEP).slice(1).join(SEP) : outlet.name ?? outlet.address).trim();

/**
 * The name that customers and charities see for a vendor at one of its outlets: the restaurant's own name when the outlet belongs to a restaurant of the
 * account ("Smash Guys"), otherwise the account's business name. A demo account's "(Demo)" marking is kept. Legal and admin pages (receipts, certificates, the
 * approval queue) keep using the account's business name, because that is the business that is registered and pays.
 */
export function shownName(vendor: { businessName: string }, outlet?: { name?: string } | null): string {
  const account = vendor.businessName;
  if (!outlet?.name?.includes(SEP)) return account;
  const restaurant = outlet.name.split(SEP)[0].trim();
  if (!restaurant) return account;
  // "Crumb & Co. · Koramangala" under the account "Crumb & Co. Bakery (Demo)" is the same business in its short form, not another restaurant
  const plain = (x: string) => x.replace(/\s*\(Demo\)\s*$/, "").trim().toLowerCase();
  if (plain(account).startsWith(plain(restaurant))) return account;
  return /\(Demo\)\s*$/.test(account) ? `${restaurant} (Demo)` : restaurant;
}
