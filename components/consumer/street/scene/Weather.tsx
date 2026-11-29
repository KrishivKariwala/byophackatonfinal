"use client";
import * as THREE from "three";
import { Environment } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { SceneLook } from "../look";
import { ROAD_HALF } from "../geometry";

/** The real photographed sky (it drifts slowly), the sun or moon with soft shadows that follow the walker, the fog, and lightning in a storm. */
export function SkyAndLight({ look, shadows, onFlash }: { look: SceneLook; shadows: boolean; onFlash?: (strength: number) => void }) {
  const sun = useRef<THREE.DirectionalLight>(null), amb = useRef<THREE.AmbientLight>(null);
  const { scene, camera, gl } = useThree();
  const flash = useRef({ v: 0, next: 4 });
  const snap = useRef({ x: Number.NaN, z: Number.NaN });
  const dir = useMemo(() => new THREE.Vector3(...look.sun.dir).normalize(), [look.sun.dir]);
  const base = useRef({ sky: look.skyIntensity, env: look.envIntensity });
  base.current = { sky: look.skyIntensity, env: look.envIntensity };
  // The street does not move, only the walker does: the shadows are drawn again only when the sun's box has stepped along with the walker (every few metres), not on every frame.
  useEffect(() => { gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; snap.current = { x: Number.NaN, z: Number.NaN }; return () => { gl.shadowMap.autoUpdate = true; }; }, [gl, shadows, dir]);
  useEffect(() => { scene.fog = new THREE.FogExp2(look.fogColor, look.fogDensity); return () => { scene.fog = null; }; }, [scene, look.fogColor, look.fogDensity]);
  useFrame((st, dt) => {
    scene.backgroundRotation.y += dt * 0.004; scene.environmentRotation.y += dt * 0.004; // the clouds drift
    const L = sun.current, cx = Math.round(camera.position.x / 4) * 4, cz = Math.round(camera.position.z / 2) * 2;
    if (L && (cx !== snap.current.x || cz !== snap.current.z)) { snap.current = { x: cx, z: cz }; L.position.set(cx + dir.x * 70, dir.y * 70, cz + dir.z * 70); L.target.position.set(cx, 0, cz - 14); L.target.updateMatrixWorld(); gl.shadowMap.needsUpdate = true; }
    if (look.sky === "storm") {
      const f = flash.current, t = st.clock.elapsedTime;
      if (t > f.next) { f.v = 1; f.next = t + 5 + Math.random() * 7; onFlash?.(1); setTimeout(() => { f.v = 0.85; }, 120); }
      f.v = Math.max(0, f.v - dt * (f.v > 0.9 ? 9 : 3.2));
    }
    const f = flash.current.v;
    scene.backgroundIntensity = base.current.sky * (1 + f * 2.2); scene.environmentIntensity = base.current.env * (1 + f * 3.2);
    if (amb.current) amb.current.intensity = 0.05 + f * 1.1;
  });
  return (
    <>
      <Environment files={`/street/sky/${look.hdri}.hdr`} background environmentIntensity={look.envIntensity} backgroundIntensity={look.skyIntensity} />
      <ambientLight ref={amb} intensity={0.05} color="#aab8ff" />
      <directionalLight ref={sun} color={look.sun.color} intensity={look.sun.intensity} castShadow={shadows && look.sun.shadows}
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-near={5} shadow-camera-far={160} shadow-bias={-0.0004} shadow-normalBias={0.04} />
    </>
  );
}

/** the rain's colour and brightness for the light of the moment */
const lightLevel = (look: SceneLook) => (look.light === "night" ? 0.42 : look.light === "dusk" || look.light === "dawn" ? 0.75 : 1);

const STREAK_V = `
attribute vec4 aSeed;
uniform float uTime, uSpeed, uLen, uWidth, uFog; uniform vec3 uCam, uBox; uniform vec2 uWind, uRes;
varying float vAlpha; varying vec2 vUv;
float wrap(float v, float lo, float size) { return lo + mod(v - lo, size); }
void main() {
  float sp = uSpeed * (0.9 + aSeed.w * 0.25);
  float wx = wrap(aSeed.x * uBox.x + uWind.x * uTime * 0.0, uCam.x - uBox.x * 0.5, uBox.x);
  float wz = wrap(aSeed.z * uBox.z, uCam.z - uBox.z + 5.0, uBox.z);
  float wy = mod(aSeed.y * uBox.y - uTime * sp, uBox.y);
  vec3 head = vec3(wx + uWind.x * (uBox.y - wy) * 0.0, wy, wz);
  vec3 vel = vec3(uWind.x, -sp, uWind.y);
  vec3 tail = head - vel * uLen * (0.7 + aSeed.w * 0.6);
  vec4 c0 = projectionMatrix * viewMatrix * vec4(head, 1.0), c1 = projectionMatrix * viewMatrix * vec4(tail, 1.0);
  vec2 s0 = c0.xy / c0.w, s1 = c1.xy / c1.w;
  vec2 d = (s0 - s1) * uRes; float L = length(d); d = L > 0.0001 ? d / L : vec2(0.0, 1.0);
  vec2 n = vec2(-d.y, d.x);
  vec4 c = mix(c1, c0, position.y + 0.5);
  float depth = max(c.w, 0.01);
  float wpx = uWidth * clamp(5.0 / depth, 0.4, 1.7);
  c.xy += n * position.x * wpx / uRes * c.w * 2.0;
  gl_Position = c; vUv = position.xy + 0.5;
  vAlpha = smoothstep(0.5, 2.2, depth) * exp(-depth * uFog) * (0.55 + aSeed.w * 0.45);
}`;
const STREAK_F = `
uniform vec3 uColor; uniform float uOpacity; varying float vAlpha; varying vec2 vUv;
void main() {
  float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
  float along = smoothstep(0.0, 0.35, vUv.y) * (0.45 + 0.55 * vUv.y);
  float a = across * across * along * vAlpha * uOpacity;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor, a);
}`;

/** Falling rain drawn as thousands of motion-blurred streaks that keep their place in the world as you walk: near ones long and bright, far ones fine and fogged. */
export function Rain({ look, high }: { look: SceneLook; high: boolean }) {
  const storm = look.sky === "storm", n = high ? (storm ? 14000 : 9500) : storm ? 5200 : 3400;
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { size, gl } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
    const seed = new Float32Array(n * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = n; return g;
  }, [n]);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uSpeed: { value: 12 }, uLen: { value: 0.07 }, uWidth: { value: 2.1 }, uFog: { value: 0.04 },
    uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(22, 13, 38) }, uWind: { value: new THREE.Vector2(1.1, 0) },
    uRes: { value: new THREE.Vector2(1, 1) }, uColor: { value: new THREE.Color("#e9f1ff") }, uOpacity: { value: 0.9 },
  }), []);
  // a change of weather changes the values in place (a compiled shader keeps the uniform objects it first saw)
  useEffect(() => { uniforms.uSpeed.value = storm ? 17 : 12; uniforms.uWidth.value = high ? 2.1 : 2.6; uniforms.uWind.value.set(storm ? 3.2 : 1.1, 0); uniforms.uColor.value.set("#e9f1ff").multiplyScalar(lightLevel(look)); uniforms.uOpacity.value = storm ? 1.1 : 0.9; }, [uniforms, storm, high, look]);
  useFrame((st) => {
    const u = uniforms; u.uTime.value = st.clock.elapsedTime; u.uCam.value.copy(st.camera.position);
    u.uRes.value.set(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio());
  });
  return <mesh geometry={geo} frustumCulled={false} renderOrder={5}><shaderMaterial ref={mat} uniforms={uniforms} vertexShader={STREAK_V} fragmentShader={STREAK_F} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.NormalBlending} /></mesh>;
}

const SPLASH_V = `
attribute vec4 aSeed; uniform float uTime; uniform vec3 uCam; uniform float uSize; varying vec2 vUv; varying float vPhase; varying float vPower;
void main() {
  float period = 0.5 + aSeed.w * 0.6;
  vPhase = fract(uTime / period + aSeed.y);
  float wx = -6.5 + mod(aSeed.x * 13.0 + 6.5, 13.0);
  float wz = (uCam.z - 26.0) + mod(aSeed.z * 30.0 - (uCam.z - 26.0), 30.0);
  float onRoad = step(abs(wx), ${ROAD_HALF.toFixed(2)});
  vec3 p = vec3(wx, mix(0.17, 0.012, onRoad), wz);
  float r = uSize * (0.35 + aSeed.w * 0.65);
  vUv = uv; vPower = 0.5 + aSeed.w * 0.5;
  vec3 world = p + vec3(position.x * r, 0.0, position.y * r);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;
const SPLASH_F = `
varying vec2 vUv; varying float vPhase; varying float vPower; uniform vec3 uColor;
void main() {
  vec2 q = vUv * 2.0 - 1.0; float d = length(q);
  float rad = 0.15 + vPhase * 0.85;
  float ring = (1.0 - smoothstep(0.0, 0.1, abs(d - rad))) * (1.0 - vPhase) * (1.0 - vPhase);
  float dot = (1.0 - smoothstep(0.0, 0.16, d)) * (1.0 - smoothstep(0.0, 0.25, vPhase));
  float a = (ring * 0.95 + dot * 0.9) * vPower;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor, a);
}`;

/** where the rain lands: small rings spreading on the wet road and pavements, a bright dot at the moment of impact */
export function Splashes({ look, high }: { look: SceneLook; high: boolean }) {
  const n = high ? 1500 : 420;
  const geo = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
    const seed = new Float32Array(n * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = n; return g;
  }, [n]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSize: { value: 0.5 }, uColor: { value: new THREE.Color("#dbe6f2") } }), []);
  useEffect(() => { uniforms.uSize.value = look.sky === "storm" ? 0.62 : 0.5; uniforms.uColor.value.set("#dbe6f2").multiplyScalar(lightLevel(look)); }, [uniforms, look]);
  useFrame((st) => { uniforms.uTime.value = st.clock.elapsedTime; uniforms.uCam.value.copy(st.camera.position); });
  return <mesh geometry={geo} frustumCulled={false} renderOrder={4}><shaderMaterial uniforms={uniforms} vertexShader={SPLASH_V} fragmentShader={SPLASH_F} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>;
}
