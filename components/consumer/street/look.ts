import type { Light, Sky } from "@/lib/consumer/weather";

/** how the street looks in a given sky and light (shared by the swipe lane and the 3D street) */
export interface StreetLook {
  /** sky gradient, top to horizon */ sky: [string, string];
  /** the colour of the ground and of fog in 3D */ ground: string; fog: string; fogDensity: number;
  /** 0 (lights off) to 1 (bright): the string lights and the doorways */ glow: number;
  /** how bright the day is (0 to 1), for the shop fronts */ bright: number;
  rain: number; /** 0 none, 1 rain, 2 storm */ wet: boolean; lightning: boolean; stars: boolean;
}
export function streetLook(sky: Sky, light: Light): StreetLook {
  const base: Record<Light, { sky: [string, string]; fog: string; glow: number; bright: number; ground: string }> = {
    day: { sky: ["#7fc4f7", "#e9f4ff"], fog: "#cfe6fb", glow: 0.15, bright: 1, ground: "#8d8478" },
    dawn: { sky: ["#f3b58a", "#fde3c4"], fog: "#f7d5b5", glow: 0.55, bright: 0.8, ground: "#7c6f66" },
    dusk: { sky: ["#3d3a6e", "#f2a35e"], fog: "#c98a6a", glow: 0.85, bright: 0.6, ground: "#5f5249" },
    night: { sky: ["#070b24", "#232c5a"], fog: "#141a3c", glow: 1, bright: 0.28, ground: "#2c2a31" },
  };
  const b = base[light];
  let [s0, s1] = b.sky, fog = b.fog, bright = b.bright, glow = b.glow;
  const ground = b.ground;
  const rain = sky === "storm" ? 2 : sky === "rain" ? 1 : 0;
  if (sky === "cloudy" || sky === "rain" || sky === "storm" || sky === "fog") {
    const grey = light === "night" ? ["#0b1022", "#1e2540"] : light === "day" ? (rain ? ["#56626f", "#a3adb7"] : ["#8f9ba7", "#d3d9df"]) : ["#4b4a63", "#b08a78"];
    [s0, s1] = grey as [string, string]; fog = rain ? "#8a95a0" : "#b9c1c8";
    bright *= rain ? 0.62 : 0.82; glow = Math.min(1, glow + (rain ? 0.35 : 0.15));
  }
  if (sky === "storm") { s0 = "#2d3441"; s1 = "#6b7480"; bright *= 0.8; }
  if (sky === "fog") { s0 = "#b8bec4"; s1 = "#dde1e4"; }
  return { sky: [s0, s1], ground: rain ? "#3a3d44" : ground, fog, fogDensity: sky === "fog" ? 0.09 : rain ? 0.05 : light === "night" ? 0.035 : 0.022, glow, bright, rain, wet: rain > 0, lightning: sky === "storm", stars: light === "night" && sky === "clear" };
}
