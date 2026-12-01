/**
 * The choices on the "Add a restaurant" request form and the limits it is checked against. Pure data (no server code), so the form in the browser and the
 * service on the server read the same numbers. Labels live in the translation catalogs under rr.style.*, rr.font.*, rr.room.*.
 */
export const REQUEST_STYLES = ["classic", "cosy", "modern", "bold", "elegant", "playful", "rustic"] as const;
export const REQUEST_FONT_FEELS = ["serif", "poster", "rounded", "script", "clean"] as const;
export const REQUEST_ROOMS = ["round", "diner", "hall", "garden", "open"] as const;
export const REQUEST_LIMITS = {
  nameMin: 2, nameMax: 60, taglineMax: 80, cuisineMax: 60, branchMin: 2, branchMax: 40, addressMin: 5, addressMax: 200, hoursMax: 80,
  contactMax: 60, bestTimeMax: 60, moodMax: 600, linkMax: 200, links: 3, colors: 3, styles: 4,
  photosMin: 0, photosMax: 12,   // photos and the menu are optional extras
  menuMin: 0, menuMax: 40, documentsMax: 4, itemNameMax: 60, itemDescMax: 200, priceMax: 5000,
  messageMax: 2000, attachmentsMax: 4,
  openPerVendor: 5,
} as const;
/** the statuses a request moves through (the label is rr.status.<status>) */
export const REQUEST_STATUSES = ["Submitted", "Needs info", "Approved", "Rejected", "Withdrawn"] as const;
/** a request in one of these is still being looked at */
export const OPEN_STATUSES = ["Submitted", "Needs info"] as const;
