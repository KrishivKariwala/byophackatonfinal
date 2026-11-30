import { describe, expect, it } from "vitest";
import { NEIGHBOURHOODS, areasIn, canNavigate, destinationOf, directionsUrl, inIndia, isAreaCentre, isPinned, mapsSearchUrl, placeText } from "@/lib/geo";

const dest = (u: string) => new URL(u).searchParams.get("destination");
describe("places maps cannot find", () => {
  it("an invented demo address gets no directions unless someone pinned the spot", () => {
    const made = { lat: 12.93, lng: 77.62, address: "Demo address 3, Indiranagar, Bengaluru" };
    expect(canNavigate(made)).toBe(false);
    expect(canNavigate({ ...made, geo: "pin" })).toBe(true);
    expect(canNavigate({ ...made, address: "948, 12th Main Road, Indiranagar" })).toBe(true);
  });
  it("reads the area an address names", () => {
    expect(areasIn("2345, 17th Cross, 1st Sector, HSR Layout")).toEqual(["HSR Layout"]);
    expect(areasIn("5 Lake Road, jayanagar")).toEqual(["Jayanagar"]);
    expect(areasIn("2 Main Road, Vijayanagar")).toEqual([]);
    expect(areasIn("12 Church Street")).toEqual([]);
  });
});

describe("map links go to the real place", () => {
  it("an unconfirmed spot is sent as the name and address in words, never as the area's centre", () => {
    const p = { lat: NEIGHBOURHOODS.Indiranagar.lat + 0.001, lng: NEIGHBOURHOODS.Indiranagar.lng, name: "Paris Panini (Demo)", address: "948, 12th Main Road, HAL 2nd Stage, Indiranagar (demo)" };
    expect(dest(directionsUrl(p))).toBe("Paris Panini, 948, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru");
    expect(directionsUrl(p)).not.toContain(String(p.lat));
  });
  it("a spot the owner picked or measured goes by its coordinates", () => {
    expect(dest(directionsUrl({ lat: 12.97024, lng: 77.63909, geo: "pin", name: "Paris Panini", address: "x" }))).toBe("12.97024,77.63909");
    expect(dest(directionsUrl({ lat: 12.97024, lng: 77.63909, geo: "gps" }))).toBe("12.97024,77.63909");
  });
  it("a 'pin' outside India is not trusted; with no words either, the coordinates are the last resort", () => {
    expect(isPinned({ lat: 0, lng: 0, geo: "pin" })).toBe(false);
    expect(dest(directionsUrl({ lat: 0, lng: 0, geo: "pin", address: "12 Church Street, Bengaluru" }))).toBe("12 Church Street, Bengaluru");
    expect(destinationOf({ lat: 12.9, lng: 77.6 })).toBe("12.9,77.6");
  });
  it("no made-up starting point: the origin is only set when it is a real place in India", () => {
    const p = { lat: 12.9, lng: 77.6, address: "A, Bengaluru" };
    expect(new URL(directionsUrl(p)).searchParams.has("origin")).toBe(false);
    expect(new URL(directionsUrl(p, { lat: 12.95, lng: 77.62 })).searchParams.get("origin")).toBe("12.95,77.62");
    expect(new URL(directionsUrl(p, { lat: NaN, lng: 0 })).searchParams.has("origin")).toBe(false);
  });
  it("words: the restaurant's name is added once, the city is added, (demo) and outlet suffixes go", () => {
    expect(placeText({ name: "Smash Guys · HSR Layout", address: "Smash Guys, 2345, 17th Cross Rd, HSR Layout, Bengaluru" })).toBe("Smash Guys, 2345, 17th Cross Rd, HSR Layout, Bengaluru");
    expect(placeText({ name: "Cafe X", address: "5 Lake Road, Jayanagar" })).toBe("Cafe X, 5 Lake Road, Jayanagar, Bengaluru");
    expect(placeText({})).toBe("");
  });
  it("the admin's link shows the place itself", () => { expect(new URL(mapsSearchUrl({ lat: 12.97, lng: 77.64, geo: "pin" })).searchParams.get("query")).toBe("12.97,77.64"); });
  it("recognises an area's centre and India", () => {
    expect(isAreaCentre(NEIGHBOURHOODS.Koramangala)).toBe(true); expect(isAreaCentre({ lat: 12.97024, lng: 77.63909 })).toBe(false);
    expect(inIndia(12.97, 77.6)).toBe(true); expect(inIndia(51.5, -0.1)).toBe(false); expect(inIndia(NaN, 77)).toBe(false);
  });
});
