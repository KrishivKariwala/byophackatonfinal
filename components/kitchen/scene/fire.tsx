"use client";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { useFx } from "./quality";

/**
 * A real-looking wood fire, drawn with small shaders instead of a picture: tongues of flame whose edges are torn by moving noise, a bed of coals with cracks
 * that glow and fade, embers that lift off and die, and smoke that rises, spreads and thins out. Nothing here is an image or a looped animation; every frame is
 * computed from the clock, so no two moments look the same.
 */
const GLSL_NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453123); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
`;
const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FLAME_FRAG = /* glsl */ `
uniform float uTime, uSeed, uPower; varying vec2 vUv;
${GLSL_NOISE}
void main(){
  float x = (vUv.x - 0.5) * 2.0, y = vUv.y, t = uTime;
  // the flame is pulled upward through two layers of moving noise; the higher, the more it wanders and tears
  vec2 q = vec2(vUv.x * 3.2, y * 2.6 - t * 1.7);
  float n = fbm(q), n2 = fbm(q * 1.9 + vec2(5.2, -t * 2.4));
  float sway = ((n - 0.5) * 0.9 + (n2 - 0.5) * 0.5) * y * 1.1 + sin(t * 1.3 + uSeed) * 0.07 * y;
  float width = mix(0.62, 0.05, pow(y, 0.8));
  float body = 1.0 - smoothstep(0.0, 1.0, abs(x + sway) / width);
  float top = 1.0 - smoothstep(0.5, 1.0, y + (n - 0.5) * 0.55 + (n2 - 0.5) * 0.25);   // a ragged tip
  float f = body * top * smoothstep(0.0, 0.07, y);
  f *= smoothstep(0.12, 0.7, n * 1.35 + (1.0 - y) * 0.6);                              // tongues, not a blob
  vec3 col = mix(vec3(0.5, 0.05, 0.0), vec3(1.0, 0.42, 0.04), smoothstep(0.0, 0.4, f));
  col = mix(col, vec3(1.0, 0.78, 0.28), smoothstep(0.4, 0.8, f));
  col = mix(col, vec3(1.0, 0.96, 0.78), smoothstep(0.78, 1.0, f) * (1.0 - y));         // white-hot at the root
  float flicker = 0.86 + 0.14 * sin(t * 11.0 + uSeed * 7.0) * sin(t * 6.3 + uSeed);
  gl_FragColor = vec4(col * uPower * flicker, clamp(f * 1.25, 0.0, 1.0));
}`;

const COAL_FRAG = /* glsl */ `
uniform float uTime, uSeed; varying vec2 vUv;
${GLSL_NOISE}
void main(){
  vec2 p = vUv * 9.0;
  float lumps = fbm(p);
  float cracks = smoothstep(0.46, 0.7, fbm(p * 1.6 + 3.0));                                     // hot seams between the lumps
  float breathe = 0.55 + 0.45 * noise(p * 0.8 + vec2(uTime * 0.55, -uTime * 0.4));
  float heat = clamp(cracks * breathe * 1.25 + smoothstep(0.62, 0.85, lumps) * breathe * 0.5, 0.0, 1.0);
  vec3 ash = vec3(0.07, 0.04, 0.03) + vec3(0.12) * smoothstep(0.55, 0.9, noise(p * 3.0));       // grey ash on the cold coals
  vec3 hot = mix(vec3(0.9, 0.2, 0.02), vec3(1.0, 0.7, 0.2), smoothstep(0.55, 1.0, heat));
  float edge = smoothstep(0.5, 0.36, length(vUv - 0.5));                                        // fades into the hearth at the rim
  gl_FragColor = vec4(mix(ash, hot * 1.15, heat), edge);
}`;

const useTime = (mats: THREE.ShaderMaterial[]) => useFrame(({ clock }) => { for (const m of mats) m.uniforms.uTime.value = clock.elapsedTime; });

/** one tongue of flame: a plane standing on y = 0, w wide and h tall; give each its own seed so none move together */
export function Flame({ position, w = 0.4, h = 0.75, seed = 0, rotY = 0, power = 1.1 }: { position: [number, number, number]; w?: number; h?: number; seed?: number; rotY?: number; power?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FLAME_FRAG, uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uPower: { value: power } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), [seed, power]);
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); return g; }, [w, h]);
  useTime([mat]);
  return <mesh position={position} rotation-y={rotY} geometry={geo} material={mat} renderOrder={5} />;
}

/** the bed of coals: an oval laid flat, hot seams moving slowly under grey ash */
export function CoalBed({ position, radius = 0.55, squash = 0.8 }: { position: [number, number, number]; radius?: number; squash?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COAL_FRAG, uniforms: { uTime: { value: 0 }, uSeed: { value: 3.7 } }, transparent: true, depthWrite: false, toneMapped: false }), []);
  useTime([mat]);
  return <mesh position={position} rotation-x={-Math.PI / 2} scale={[1, squash, 1]} material={mat} renderOrder={2}><planeGeometry args={[radius * 2, radius * 2]} /></mesh>;
}

/** sparks that lift off the coals, wander, shrink and go out */
export function Embers({ origin, spread = [0.5, 0.3], count = 34, lift = 0.9, forward = 0.7 }: { origin: [number, number, number]; spread?: [number, number]; count?: number; lift?: number; forward?: number }) {
  const fx = useFx(), { size, viewport, camera } = useThree();
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(count * 3), seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos.set([origin[0] + (Math.random() - 0.5) * spread[0], origin[1], origin[2] + (Math.random() - 0.5) * spread[1]], i * 3);
      seed.set([Math.random(), 0.5 + Math.random(), Math.random(), 0.010 + Math.random() * 0.016], i * 4);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPx: { value: 800 }, uLift: { value: lift }, uFwd: { value: forward } },
      vertexShader: /* glsl */ `uniform float uTime, uPx, uLift, uFwd; attribute vec4 aSeed; varying float vA;
        void main(){
          float life = fract(uTime * aSeed.y * 0.2 + aSeed.x);
          vec3 p = position; p.y += life * uLift * (0.5 + aSeed.y * 0.6);
          p.x += sin(uTime * 1.9 + aSeed.x * 30.0) * 0.07 * life + (aSeed.z - 0.5) * 0.55 * life;
          p.z += life * uFwd * (0.3 + aSeed.z);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.5, aSeed.w * (1.0 - life * 0.55) * uPx / -mv.z);
          vA = (1.0 - life) * smoothstep(0.0, 0.06, life) * (0.65 + 0.35 * sin(uTime * 17.0 + aSeed.x * 50.0));
        }`,
      fragmentShader: /* glsl */ `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA; gl_FragColor = vec4(vec3(1.0, 0.55, 0.16) * 1.5, a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    });
    return { geo: g, mat: m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.elapsedTime; const fov = (camera as THREE.PerspectiveCamera).fov ?? 58; mat.uniforms.uPx.value = (size.height * viewport.dpr) / (2 * Math.tan((fov * Math.PI) / 360)); });
  if (!fx) return null;
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />;
}

/** a cloudy, uneven puff: several soft blobs painted over each other, so smoke does not look like round discs */
function puffTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) {
    const x = 64 + (r() - 0.5) * 46, y = 64 + (r() - 0.5) * 46, rad = 18 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(255,255,255,${0.16 + r() * 0.14})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** smoke: puffs start warm (lit by the fire), rise along a lazy curve, swell and thin out until they are gone */
export function Smoke({ origin, spread = [0.5, 0.1], height = 1.0, count = 22, size: puff = 0.34, period = 7 }: { origin: [number, number, number]; spread?: [number, number]; height?: number; count?: number; size?: number; period?: number }) {
  const fx = useFx(), { size, viewport, camera } = useThree();
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(count * 3), seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos.set([origin[0] + (Math.random() - 0.5) * spread[0], origin[1], origin[2] + (Math.random() - 0.5) * spread[1]], i * 3);
      seed.set([i / count + Math.random() * 0.02, 0.8 + Math.random() * 0.5, Math.random(), 0.7 + Math.random() * 0.6], i * 4);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPx: { value: 800 }, uH: { value: height }, uSize: { value: puff }, uPeriod: { value: period }, uMap: { value: puffTexture() } },
      vertexShader: /* glsl */ `uniform float uTime, uPx, uH, uSize, uPeriod; attribute vec4 aSeed; varying float vLife; varying float vRot; varying float vA;
        void main(){
          float life = fract(uTime / (uPeriod * aSeed.y) + aSeed.x);
          vec3 p = position; p.y += life * uH;
          p.x += (sin(uTime * 0.5 + aSeed.z * 20.0) * 0.12 + (aSeed.z - 0.5) * 0.3) * life * life * 2.0;       // a lazy, widening drift
          p.z += life * 0.18 * (0.5 + aSeed.z);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * aSeed.w * (0.35 + life * 2.6) * uPx / -mv.z;
          vLife = life; vRot = aSeed.z * 6.28 + uTime * 0.1 * (aSeed.z - 0.5); vA = smoothstep(0.0, 0.14, life) * pow(1.0 - life, 1.6);
        }`,
      fragmentShader: /* glsl */ `uniform sampler2D uMap; varying float vLife; varying float vRot; varying float vA;
        void main(){
          vec2 c = gl_PointCoord - 0.5; float cs = cos(vRot), sn = sin(vRot); c = mat2(cs, -sn, sn, cs) * c + 0.5;
          float a = texture2D(uMap, c).a * vA * 1.15;
          vec3 col = mix(vec3(0.62, 0.48, 0.38), vec3(0.46, 0.46, 0.49), smoothstep(0.0, 0.5, vLife));       // warm near the fire, grey above
          gl_FragColor = vec4(col, a);
        }`,
      transparent: true, depthWrite: false, toneMapped: false,
    });
    return { geo: g, mat: m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.elapsedTime; const fov = (camera as THREE.PerspectiveCamera).fov ?? 58; mat.uniforms.uPx.value = (size.height * viewport.dpr) / (2 * Math.tan((fov * Math.PI) / 360)); });
  if (!fx) return null;
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={7} />;
}
