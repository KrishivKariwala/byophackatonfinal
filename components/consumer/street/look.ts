import type { Light, Sky } from "@/lib/consumer/weather";

/** how the street looks in a given sky and light (shared by the swipe lane and the 3D street) */
export interface StreetLook {
  /** sky gradient, top to horizon (the swipe lane) */ sky: [string, string];
  /** the colour of the ground and of fog */ ground: string; fog: string; fogDensity: number;
  /** 0 (lights off) to 1 (bright): the string lights and the doorways */ glow: number;
  /** how bright the day is (0 to 1), for the shop fronts */ bright: number;
  rain: number; /** 0 none, 1 rain, 2 storm */ wet: boolean; lightning: boolean; stars: boolean;
  /** the 3D street */ scene: SceneLook;
}
export interface SceneLook {
  /** the sky picture (a real photographed sky) */ hdri: string; skyIntensity: number; envIntensity: number; exposure: number;
  sun: { dir: [number, number, number]; color: string; intensity: number; shadows: boolean };
  fogColor: string; fogDensity: number;
  /** how much the street lamps and doorways are lit, 0 to 1 */ lamps: number;
  bloom: number; light: Light; sky: Sky;
}

const HDRI: Record<"day" | "dawn" | "dusk" | "overcast" | "night", string> = {
  day: "kloofendal_48d_partly_cloudy_puresky", dawn: "qwantani_dawn_puresky", dusk: "qwantani_dusk_2_puresky", overcast: "kloofendal_overcast_puresky", night: "qwantani_night_puresky",
};

function sceneLook(sky: Sky, light: Light): SceneLook {
  const grey = sky === "cloudy" || sky === "rain" || sky === "storm" || sky === "fog";
  const rain = sky === "rain" || sky === "storm";
  const hdri = light === "night" ? HDRI.night : grey ? HDRI.overcast : HDRI[light];
  const L = { day: { exp: 0.95, env: 1, sky: 1, fog: "#b7cde3", fogD: 0.011 }, dawn: { exp: 0.95, env: 0.8, sky: 1, fog: "#e5b99c", fogD: 0.013 }, dusk: { exp: 0.9, env: 0.7, sky: 1, fog: "#c98b73", fogD: 0.013 }, night: { exp: 0.85, env: 0.3, sky: 0.55, fog: "#0b1224", fogD: 0.016 } }[light];
  let exposure = L.exp, env = L.env, skyI = L.sky, fogColor = L.fog, fogD = L.fogD;
  const sun = { dir: [0.45, 0.78, 0.4] as [number, number, number], color: "#fff0d8", intensity: 3, shadows: true };
  if (light === "day") { sun.dir = [0.45, 0.78, 0.4]; sun.intensity = 3.4; }
  if (light === "dawn") { sun.dir = [-0.75, 0.2, 0.45]; sun.color = "#ffb47e"; sun.intensity = 2.6; }
  if (light === "dusk") { sun.dir = [0.75, 0.16, -0.35]; sun.color = "#ff9a5c"; sun.intensity = 2.4; }
  if (light === "night") { sun.dir = [-0.3, 0.7, 0.5]; sun.color = "#7f9bff"; sun.intensity = 0.45; sun.shadows = false; }
  if (grey) {
    // cloud: a soft, even light and no hard shadows
    sun.intensity *= sky === "cloudy" ? 0.3 : sky === "fog" ? 0.15 : 0.1; sun.shadows = false;
    env *= sky === "storm" ? 0.55 : rain ? 0.7 : 0.85; exposure *= rain ? 0.9 : 1;
    fogColor = light === "night" ? "#10151f" : light === "day" ? (rain ? "#7d8791" : "#a9b4be") : light === "dawn" ? "#a99a98" : "#8f7d7d";
    skyI = light === "night" ? 0.3 : sky === "storm" ? 0.5 : rain ? 0.7 : 0.9;
  }
  if (sky === "fog") fogD = 0.05; else if (rain) fogD = sky === "storm" ? 0.032 : 0.024;
  const lamps = Math.min(1, ({ day: 0, dawn: 0.55, dusk: 0.85, night: 1 }[light]) + (grey && light === "day" ? (rain ? 0.35 : 0.1) : 0));
  return { hdri, skyIntensity: skyI, envIntensity: env, exposure, sun, fogColor, fogDensity: fogD, lamps, bloom: 0.25 + lamps * 0.45, light, sky };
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
  return { sky: [s0, s1], ground: rain ? "#3a3d44" : ground, fog, fogDensity: sky === "fog" ? 0.09 : rain ? 0.05 : light === "night" ? 0.035 : 0.022, glow, bright, rain, wet: rain > 0, lightning: sky === "storm", stars: light === "night" && sky === "clear", scene: sceneLook(sky, light) };
}
