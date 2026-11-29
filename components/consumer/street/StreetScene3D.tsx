"use client";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, useProgress } from "@react-three/drei";
import { Suspense, memo, useEffect, useMemo, useRef, useState } from "react";
import type { StreetShop } from "@/lib/consumer/street";
import type { StreetLook } from "./look";
import { PLOTS, START } from "./geometry";
import { Buildings } from "./scene/Buildings";
import { Ground } from "./scene/Ground";
import { PostFX } from "./scene/PostFX";
import { Chairs, Lamps, Wires } from "./scene/Props";
import { Rig, type StreetApi } from "./scene/Rig";
import { Shop, type ShopApi } from "./scene/Shop";
import { Rain, SkyAndLight, Splashes } from "./scene/Weather";

export type { StreetApi } from "./scene/Rig";
export interface StreetSceneProps {
  shops: StreetShop[]; look: StreetLook; api: StreetApi; eventSource: React.RefObject<HTMLElement | null>; quality: "high" | "low"; reduce: boolean;
  /** the words painted in the scene, in the visitor's language */ soon: string;
  /** the shop being walked into, if any */ entering: number | null;
  /** how much of the street's pictures have arrived, 0 to 100 */ onLoadProgress?: (pct: number) => void; /** the street cannot keep up on this machine */ onSlow?: () => void;
  onEnter: (i: number) => void; onNearest: (i: number | null) => void; onReady: () => void; onEnterProgress: (t: number) => void; onEntered: () => void; onThunder?: () => void;
}

/**
 * The Walking Street in 3D: a real street under a photographed sky, with each restaurant's own shopfront (from the vendor side) standing between ordinary buildings,
 * lit by the weather of the moment: rain that falls and splashes, wet tarmac that mirrors the lights, lightning in a storm, lamps and lit windows after dark.
 * You walk it by scrolling, look around by dragging, and walk into a restaurant through its own door. The street has five plots: the restaurants that have their own kitchen stand
 * on the first ones (left, right, left) and the rest are empty.
 */
/** reports the loading of the textures and the sky while the street opens */
function LoadProgress({ onProgress }: { onProgress?: (pct: number) => void }) {
  const { progress } = useProgress();
  useEffect(() => { onProgress?.(progress); }, [progress, onProgress]);
  return null;
}

function StreetScene3DInner({ shops, look, api, eventSource, quality, reduce, soon, entering, onLoadProgress, onSlow, onEnter, onNearest, onReady, onEnterProgress, onEntered, onThunder }: StreetSceneProps) {
  const high = quality === "high", sc = look.scene, n = PLOTS, count = shops.length;
  const doorOpen = useRef<number[]>(Array.from({ length: count }, () => 0)), hover = useRef(-1);
  const shopApi = useMemo<ShopApi>(() => ({ doorOpen, hover }), []);
  const rain = look.rain > 0 && !reduce;
  // judge the smoothness only a few seconds after the street is drawn (opening it is always a little rough)
  const [watch, setWatch] = useState(false);
  const readyThen = useMemo(() => () => { onReady(); setTimeout(() => setWatch(true), 4000); }, [onReady]);
  return (
    <Canvas flat shadows={high ? "soft" : false} dpr={high ? [1, 1.5] : [1, 1.25]} gl={{ antialias: false, powerPreference: "high-performance" }} camera={{ fov: 62, near: 0.1, far: 240, position: [0, 1.62, START] }}
      eventSource={eventSource as React.RefObject<HTMLElement>} eventPrefix="client" style={{ position: "absolute", inset: 0 }} aria-hidden="true" onCreated={({ gl }) => { gl.outputColorSpace = THREE.SRGBColorSpace; }}>
      <LoadProgress onProgress={onLoadProgress} />
      {watch && high && onSlow && <PerformanceMonitor ms={300} iterations={8} flipflops={1} onDecline={onSlow} />}
      <Suspense fallback={null}>
        <SkyAndLight look={sc} shadows={high} onFlash={onThunder} />
        <Ground n={n} look={sc} high={high} />
        <Buildings shops={shops} look={sc} soon={soon} />
        {shops.map((s, i) => <Shop key={s.themeId} shop={s} i={i} look={sc} api={shopApi} onEnter={onEnter} onHover={() => undefined} high={high} />)}
        <Lamps n={n} look={sc} />
        <Chairs shops={shops} />
        <Wires n={n} look={sc} shops={shops} />
        {rain && <><Rain look={sc} high={high} /><Splashes look={sc} high={high} /></>}
        <Rig shops={shops} api={api} doorOpen={doorOpen} entering={entering} reduce={reduce} onNearest={onNearest} onEnterProgress={onEnterProgress} onEntered={onEntered} onReady={readyThen} />
        <PostFX look={sc} high={high} />
      </Suspense>
    </Canvas>
  );
}

/** the scene only redraws its React tree when what it was given changes, not each time the page around it updates */
export default memo(StreetScene3DInner);
