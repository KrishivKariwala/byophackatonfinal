import { kitchenEnabled, themeForRestaurant, type KitchenTheme } from "../kitchen-themes";
import { readableOn, tileColour } from "./taxonomy";
import { SEP, areaOf } from "../restaurant-name";

/**
 * How a restaurant looks to a customer: its own theme (colours, lettering) when it has one, and a colour for its photo-less tiles either way. Restaurants with a
 * theme are the ones that went through the custom-look process; the others use the website's look with a stable warm colour of their own. (Themes show on test
 * deployments only, as the 3D kitchens do.)
 */
export interface Look { plain: string; theme: KitchenTheme | null; tile: string; ink: "#ffffff" | "#1b1209" }
export function lookOf(restaurant: string, seed?: string): Look {
  const plain = restaurant.replace(/\s*\(Demo\)\s*$/, "").trim();
  const theme = kitchenEnabled() ? themeForRestaurant(plain) : null;
  const tile = theme ? theme.colors.brand : tileColour(plain || seed || "restaurant");
  return { plain, theme, tile, ink: readableOn(tile) };
}

/** the area a customer sees for an outlet: the part after the dot in its name ("Sanjay Nagar" for "Paris Panini · Sanjay Nagar"), else its neighbourhood */
export const outletArea = (o: { name?: string; address: string; neighbourhood: string }): string => (o.name?.includes(SEP) ? areaOf(o) : o.neighbourhood);
