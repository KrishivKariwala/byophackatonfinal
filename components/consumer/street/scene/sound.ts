/**
 * The sound of the weather, made in the browser (no audio files): rain as filtered noise, a low rumble in a storm, thunder after a flash. It only ever starts from a tap on the
 * sound button, because a browser does not allow sound before that.
 */
export interface Ambience { start(rain: number): void; setRain(rain: number): void; thunder(): void; stop(): void }

export function makeAmbience(): Ambience {
  let ctx: AudioContext | null = null, rainGain: GainNode | null = null, rumbleGain: GainNode | null = null, nodes: AudioNode[] = [];
  const noise = (c: AudioContext, seconds: number, brown: boolean) => {
    const b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w * 0.5; }
    return b;
  };
  const loop = (c: AudioContext, buf: AudioBuffer) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); nodes.push(s); return s; };
  return {
    start(rain) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!AC) return;
        ctx = ctx ?? new AC(); void ctx.resume();
        if (rainGain) { this.setRain(rain); return; }
        const hiss = loop(ctx, noise(ctx, 3, false)), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900; lp.type = "lowpass"; lp.frequency.value = 9000;
        rainGain = ctx.createGain(); rainGain.gain.value = 0; hiss.connect(hp); hp.connect(lp); lp.connect(rainGain); rainGain.connect(ctx.destination);
        const rum = loop(ctx, noise(ctx, 4, true)), rl = ctx.createBiquadFilter(); rl.type = "lowpass"; rl.frequency.value = 220;
        rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0; rum.connect(rl); rl.connect(rumbleGain); rumbleGain.connect(ctx.destination);
        nodes.push(hp, lp, rl, rainGain, rumbleGain); this.setRain(rain);
      } catch { /* no sound: fine */ }
    },
    setRain(rain) { if (!ctx || !rainGain || !rumbleGain) return; const t = ctx.currentTime; rainGain.gain.linearRampToValueAtTime(rain === 0 ? 0 : rain === 1 ? 0.12 : 0.2, t + 0.8); rumbleGain.gain.linearRampToValueAtTime(rain === 2 ? 0.5 : rain === 1 ? 0.08 : 0, t + 0.8); },
    thunder() {
      if (!ctx) return; const c = ctx, t = c.currentTime + 0.35 + Math.random() * 1.1, s = c.createBufferSource(); s.buffer = noise(c, 4, true);
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(380, t); lp.frequency.exponentialRampToValueAtTime(70, t + 3); const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.1, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
      s.connect(lp); lp.connect(g); g.connect(c.destination); s.start(t); s.stop(t + 4);
    },
    stop() { for (const n of nodes) { try { (n as AudioBufferSourceNode).stop?.(); } catch { /* already stopped */ } try { n.disconnect(); } catch { /* ignore */ } } nodes = []; rainGain = null; rumbleGain = null; void ctx?.close().catch(() => undefined); ctx = null; },
  };
}
