import { useEffect, useRef, useState } from "react";

const BASE = import.meta.env.BASE_URL;
const STRANDS = 28;
const ROPE = Array.from(
  { length: 20 },
  (_, i) => `Q${i * 60 + 30} 12 ${(i + 1) * 60} 2`,
).join(" ");
const PETALS: [number, number][] = [
  [5.2, 0],
  [3.7, 3.7],
  [0, 5.2],
  [-3.7, 3.7],
  [-5.2, 0],
  [-3.7, -3.7],
  [0, -5.2],
  [3.7, -3.7],
];

type Side = "w" | "m";
const TAU = Math.PI * 2;
const ARC = 106.8; // circumference of the energy ring (r = 17)
const BASS = [1, 0, 0, 0, 1, 0.55, 0, 0]; // dhol, 8 steps per bar
const TILLI = [0, 0, 1, 0.5, 0, 0, 1, 0.5];

const CSS = `
.hf{--hf-h:clamp(104px,8.5vw,140px);--hf-dh:calc(var(--hf-h)*.8);position:relative;width:100%;overflow:hidden;isolation:isolate}
.hf-defs{position:absolute;width:0;height:0;overflow:hidden}
.hf-scene{position:relative;height:calc(var(--hf-h) + 28px);touch-action:pan-y}
.hf-sky{position:absolute;inset:0;z-index:0;background:linear-gradient(180deg,rgba(255,236,190,0) 0%,rgba(250,200,120,.30) 70%,rgba(244,170,90,.42) 100%)}

.hf-art{position:absolute;inset:0;z-index:1;will-change:transform}
.hf-scene:not(.hf-scene--ready) .hf-art,.hf-scene:not(.hf-scene--ready) .hf-stage{opacity:0}
.hf-track{position:absolute;bottom:0;left:50%;display:flex;transform:translateX(-50.98%)}
.hf-img{display:block;flex:none;max-width:none;height:calc(var(--hf-h)*1.25);width:auto;user-select:none;-webkit-user-drag:none}
.hf-img--flip{transform:scaleX(-1)}

.hf-glow{position:absolute;left:50%;bottom:0;z-index:2;pointer-events:none;width:calc(var(--hf-h)*1.9);height:calc(var(--hf-h)*1.15);transform:translateX(-50%);background:radial-gradient(closest-side,rgba(255,238,200,.55),rgba(255,238,200,0))}

.hf-stage{position:absolute;left:50%;bottom:calc(var(--hf-h)*.045);z-index:3;display:flex;align-items:flex-end;gap:clamp(3px,.6vw,10px);transform:translateX(-50%);pointer-events:none}
.hf-lean{position:relative;transform-origin:50% 100%}
.hf-lean::after{content:"";position:absolute;left:8%;right:8%;bottom:-3%;height:9%;z-index:-1;background:radial-gradient(closest-side,rgba(28,10,2,.5),rgba(28,10,2,0))}
.hf-dancer{transform-origin:50% 100%;will-change:transform}
.hf-dancer img{display:block;height:var(--hf-dh);width:auto;filter:drop-shadow(0 3px 4px rgba(25,10,3,.35));user-select:none;-webkit-user-drag:none}
.hf-ring{position:absolute;left:4%;right:4%;bottom:-5%;height:13%;border-radius:50%;border:1.5px solid rgba(255,206,110,.95);box-shadow:0 0 8px rgba(255,190,80,.55);opacity:0;pointer-events:none}
.hf-spark{position:absolute;z-index:2;left:calc(var(--hf-dh)*.8133 + 2px);top:calc(var(--hf-dh)*.3);width:calc(var(--hf-dh)*.55);height:calc(var(--hf-dh)*.55);margin:calc(var(--hf-dh)*-.275) 0 0 calc(var(--hf-dh)*-.275);border-radius:50%;background:radial-gradient(circle,rgba(255,250,225,.95) 0%,rgba(255,205,90,.75) 28%,rgba(255,150,40,0) 68%);opacity:0;transform:scale(.25);pointer-events:none}

.hf-pads{position:absolute;inset:0;z-index:4;display:flex;pointer-events:none}
.hf-pad{flex:1}
.hf-live .hf-pad{pointer-events:auto;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}

.hf-toran{position:absolute;top:0;left:0;right:0;z-index:4;pointer-events:none}
.hf-rope{display:block;width:100%;height:8px}
.hf-rope path{fill:none;stroke:#a9772a;stroke-width:1.3;vector-effect:non-scaling-stroke}
.hf-strands{position:absolute;top:3px;left:0;right:0;display:flex;justify-content:space-between;padding:0 10px}
.hf-strand{display:block;flex:none;transform-origin:50% 0;animation:hf-sway 4.4s ease-in-out infinite}
.hf-live .hf-strand{animation-duration:2.6s}

.hf-pill{position:absolute;left:10px;bottom:8px;z-index:5;padding:5px 11px;border-radius:999px;font:500 11px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.02em;color:#4a3a22;background:rgba(246,236,214,.86);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 1px 3px rgba(0,0,0,.18);pointer-events:none}

.hf-play{position:absolute;right:12px;bottom:6px;z-index:5;width:30px;height:30px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;color:#4a3a22;background:rgba(246,236,214,.92);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:pointer;-webkit-tap-highlight-color:transparent}
.hf-play:not(.on){animation:hf-breathe 3.2s ease-in-out infinite}
.hf-play:focus-visible{outline:2px solid #b45309;outline-offset:3px}
.hf-play svg.i{width:12px;height:12px;fill:currentColor}
.hf-arc{position:absolute;left:-4px;top:-4px;width:38px;height:38px;transform:rotate(-90deg);pointer-events:none;fill:none;stroke-width:2.2}
.hf-arc circle:first-child{stroke:rgba(120,80,20,.18)}
.hf-arc circle:last-child{stroke:#e08a0b;stroke-linecap:round}

.hf-combo{position:absolute;right:54px;bottom:9px;z-index:5;padding:5px 10px;border-radius:999px;font:700 11px/1 system-ui,-apple-system,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums;color:#7a3b00;background:rgba(255,232,170,.94);box-shadow:0 1px 3px rgba(0,0,0,.18);opacity:0;transform:translateY(4px) scale(.96);transition:opacity .2s,transform .2s;pointer-events:none}
.hf-combo.on{opacity:1;transform:none}

@keyframes hf-sway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}
@keyframes hf-breathe{0%,100%{box-shadow:0 1px 3px rgba(0,0,0,.2),0 0 0 0 rgba(224,138,11,.35)}60%{box-shadow:0 1px 3px rgba(0,0,0,.2),0 0 0 8px rgba(224,138,11,0)}}

@media (prefers-reduced-motion:reduce){.hf-strand,.hf-play:not(.on){animation:none}}
@media (max-width:640px){.hf{--hf-dh:calc(var(--hf-h)*.78)}.hf-strands>:nth-child(n+15){display:none}.hf-stage{left:calc(50% + 22px);bottom:calc(var(--hf-h)*.045 + 4px)}.hf-pill{left:6px;bottom:6px;padding:4px 9px;font-size:9.5px}.hf-play{right:8px;bottom:4px}.hf-combo{right:50px;bottom:7px}}
`;

let visitRequest: Promise<number | undefined> | undefined

async function countVisit(readOnly = false) {
  const key = 'kalanaksh:visits'
  let count = 0
  try {
    count = Number(sessionStorage.getItem(key))
    const counted = readOnly || (Number.isSafeInteger(count) && count > 0)
    const response = await fetch('/api/visits', {
      method: counted ? 'GET' : 'POST', credentials: 'omit', referrerPolicy: 'origin',
      headers: { 'X-Kalanaksh-Visit': '1' },
    })
    if (response.status !== 200) return
    count = await response.json()
    if (!Number.isSafeInteger(count) || count < 1) return
    sessionStorage.setItem(key, String(count))
    return count
  } catch { return }
}

function VisitCount() {
  const [count, setCount] = useState<number>()
  useEffect(() => {
    let active = true
    const start = () => {
      void (visitRequest ??= countVisit()).then(value => {
        if (active && value) setCount(value)
      })
    }
    const refresh = () => {
      if (document.visibilityState !== 'visible' || !visitRequest) return
      visitRequest = countVisit(true)
      start()
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      window.removeEventListener('load', start)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return count ? <span className="hf-visits">{count.toLocaleString('en-IN')} {count === 1 ? 'visit' : 'visits'}</span> : null
}

export function Footer() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const womanRef = useRef<HTMLDivElement>(null);
  const manRef = useRef<HTMLDivElement>(null);
  const womanBody = useRef<HTMLDivElement>(null);
  const manBody = useRef<HTMLDivElement>(null);
  const ringW = useRef<HTMLElement>(null);
  const ringM = useRef<HTMLElement>(null);
  const sparkRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const api = useRef<{ toggle: () => void; tap: (s: Side) => void }>({
    toggle: () => {},
    tap: () => {},
  });
  const [playing, setPlaying] = useState(false);
  const [combo, setCombo] = useState(0);
  const [assetsReady, setAssetsReady] = useState({ background: false, woman: false, man: false });

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    let alive = true;
    let visible = false;
    let on = false;
    let ctx: AudioContext | null = null;
    let master: GainNode | null = null;
    let noise: AudioBuffer | null = null;
    let timer = 0;
    let raf = 0;
    let lastFrame = 0;
    let bpm = 82;
    let energy = 0;
    let lvl = 0;
    let streak = 0;
    let lastHit = 0;
    let nextT = 0;
    let n = 0;
    let anchorT = 0;
    let anchorN = 0;
    let phase = 0;
    let impW = 0;
    let impM = 0;
    let pointerTarget = 0;
    let pointerNow = 0;
    const grid: number[] = [];
    const queue: { t: number; n: number }[] = [];

    /* ---------- synthesised dhol, taali and dandiya (no audio files) ---------- */
    const env = (g: GainNode, t: number, peak: number, dur: number) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    };
    const burst = (
      t: number,
      freq: number,
      q: number,
      peak: number,
      dur: number,
      type: BiquadFilterType = "bandpass",
    ) => {
      const c = ctx;
      if (!c || !master || !noise) return;
      const src = c.createBufferSource();
      src.buffer = noise;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = c.createGain();
      env(g, t, peak, dur);
      src.connect(f);
      f.connect(g);
      g.connect(master);
      src.start(t, Math.random() * 0.2, dur + 0.02);
    };
    const tone = (
      t: number,
      f0: number,
      f1: number,
      peak: number,
      dur: number,
      type: OscillatorType = "sine",
    ) => {
      const c = ctx;
      if (!c || !master) return;
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.4);
      const g = c.createGain();
      env(g, t, peak, dur);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    const bass = (t: number, v: number) => {
      tone(t, 150, 52, 0.95 * v, 0.4);
      burst(t, 220, 0.8, 0.25 * v, 0.05, "lowpass");
    };
    const tilli = (t: number, v: number) => {
      burst(t, 2400, 1.1, 0.4 * v, 0.07);
      tone(t, 700, 420, 0.1 * v, 0.06, "triangle");
    };
    const stick = (t: number) => {
      tone(t, 1900, 1750, 0.3, 0.09, "triangle");
      tone(t, 2850, 2700, 0.16, 0.07);
      burst(t, 5200, 0.7, 0.14, 0.02, "highpass");
    };
    const clap = (t: number) => {
      [0, 0.011, 0.024].forEach((d, i) =>
        burst(t + d, 1500, 0.8, i === 2 ? 0.55 : 0.4, i === 2 ? 0.11 : 0.04),
      );
    };

    /* ---------- beat scheduler (lookahead) ---------- */
    const sched = () => {
      const c = ctx;
      if (!c) return;
      while (nextT < c.currentTime + 0.12) {
        const s = n % 8;
        if (BASS[s]) bass(nextT, BASS[s]);
        if (TILLI[s]) tilli(nextT, TILLI[s]);
        queue.push({ t: nextT, n });
        grid.push(nextT);
        if (grid.length > 8) grid.shift();
        nextT += 60 / bpm / 2;
        n++;
      }
    };

    /* ---------- visual cues ---------- */
    const ring = (el: HTMLElement | null) =>
      el?.animate(
        [
          { opacity: 0.9, transform: "scale(.55)" },
          { opacity: 0, transform: "scale(1.4)" },
        ],
        { duration: 460, easing: "ease-out" },
      );
    const flash = (q: number) =>
      sparkRef.current?.animate(
        [
          { opacity: q === 2 ? 1 : 0.75, transform: "scale(.25)" },
          { opacity: 0, transform: `scale(${q === 2 ? 1.7 : 1.2})` },
        ],
        { duration: 380, easing: "cubic-bezier(.2,.7,.3,1)" },
      );

    /* ---------- player input: woman = taali, man = dandiya ---------- */
    const tap = (side: Side) => {
      const c = ctx;
      if (!on || !c) return;
      const t = c.currentTime;
      if (side === "w") {
        clap(t);
        impW = 1;
      } else {
        stick(t);
        impM = 1;
      }
      const lat =
        (c as AudioContext & { outputLatency?: number }).outputLatency ||
        c.baseLatency ||
        0;
      let d = 9;
      for (const g of grid) d = Math.min(d, Math.abs(g - (t - lat)));
      const tol = Math.min(0.1, (60 / bpm / 2) * 0.38);
      const q = d <= tol * 0.45 ? 2 : d <= tol ? 1 : 0;
      if (q) {
        streak++;
        energy = Math.min(1, energy + (q === 2 ? 0.09 : 0.06));
        lastHit = performance.now();
        flash(q);
      } else {
        streak = 0;
        energy = Math.max(0, energy - 0.1);
      }
      setCombo(streak);
    };

    const start = () => {
      if (on || !AC) return;
      ctx = new AC();
      void ctx.resume();
      master = ctx.createGain();
      master.gain.value = 0.6;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp);
      comp.connect(ctx.destination);
      noise = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * 0.4),
        ctx.sampleRate,
      );
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      on = true;
      bpm = 82;
      energy = 0.15;
      n = 0;
      streak = 0;
      grid.length = 0;
      queue.length = 0;
      nextT = ctx.currentTime + 0.15;
      anchorT = nextT;
      anchorN = 0;
      lastHit = performance.now();
      timer = window.setInterval(sched, 25);
      sched();
      setPlaying(true);
      setCombo(0);
    };

    const stop = () => {
      if (!on) return;
      on = false;
      window.clearInterval(timer);
      const c = ctx;
      const m = master;
      if (c && m) {
        m.gain.cancelScheduledValues(c.currentTime);
        m.gain.setTargetAtTime(0, c.currentTime, 0.06);
        window.setTimeout(() => void c.close(), 400);
      }
      ctx = null;
      master = null;
      streak = 0;
      setPlaying(false);
      setCombo(0);
    };

    /* ---------- one render loop: idle step, beat-locked step, pointer parallax ---------- */
    const frame = (now: number) => {
      raf = 0;
      if (!alive || !visible || document.hidden || reduced.matches) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000 || 0.016);
      lastFrame = now;
      const c = ctx;
      let pulse = 0;

      if (on && c) {
        if (now - lastHit > 3500) {
          energy = Math.max(0.08, energy - dt * 0.05);
          if (streak) {
            streak = 0;
            setCombo(0);
          }
        }
        bpm += (82 + 66 * energy - bpm) * (1 - Math.exp(-dt * 0.8));
        while (queue.length && queue[0].t <= c.currentTime) {
          const e = queue.shift() as { t: number; n: number };
          anchorT = e.t;
          anchorN = e.n;
          const s = e.n % 8;
          if (s === 0 || s === 4) ring(ringW.current);
          if (s === 2 || s === 6) ring(ringM.current);
        }
        const stepDur = 60 / bpm / 2;
        const pos =
          anchorN +
          Math.min(1, Math.max(0, (c.currentTime - anchorT) / stepDur));
        let diff = ((pos / 4) % 1) - (phase % 1);
        diff -= Math.round(diff);
        phase += dt * (bpm / 120) + diff * 0.15;
        pulse = 0.5 + 0.5 * Math.cos(TAU * ((pos / 2) % 1));
      } else {
        phase += dt * (reduced.matches ? 0.19 : 0.385);
      }

      lvl += ((on ? 0.25 + 0.75 * energy : 0) - lvl) * (1 - Math.exp(-dt * 4));
      impW *= Math.exp(-dt * 9);
      impM *= Math.exp(-dt * 9);
      pointerNow += (pointerTarget - pointerNow) * 0.07;

      const A = (1 + lvl * 1.3) * (reduced.matches ? 0.6 : 1);
      const approach = on ? lvl * 7 * pulse * pulse : 0;
      const sw = Math.sin(TAU * phase);
      const sm = Math.sin(TAU * (phase + 0.5));
      const rot = (ph: number) =>
        (0.1 - 0.9 * Math.cos(TAU * ph)) * (0.6 + 0.4 * A);
      if (womanBody.current) {
        womanBody.current.style.transform = `translate3d(${(2 * A * sw + approach + 5 * impW).toFixed(2)}px,${(-3 * A * Math.abs(sw) - 3 * impW).toFixed(2)}px,0) rotate(${(rot(phase) + 2.2 * impW).toFixed(2)}deg)`;
      }
      if (manBody.current) {
        manBody.current.style.transform = `translate3d(${(2 * A * sm - approach - 5 * impM).toFixed(2)}px,${(-3 * A * Math.abs(sm) - 3 * impM).toFixed(2)}px,0) rotate(${(rot(phase + 0.5) - 2.2 * impM).toFixed(2)}deg)`;
      }
      if (artRef.current)
        artRef.current.style.transform = `translate3d(${(-pointerNow * 8).toFixed(2)}px,0,0)`;
      if (womanRef.current)
        womanRef.current.style.transform = `translate3d(${(pointerNow * 4).toFixed(2)}px,0,0) rotate(${(pointerNow * 1.6).toFixed(2)}deg)`;
      if (manRef.current)
        manRef.current.style.transform = `translate3d(${(pointerNow * 3).toFixed(2)}px,0,0) rotate(${(pointerNow * 1.6).toFixed(2)}deg)`;
      if (glowRef.current)
        glowRef.current.style.opacity =
          lvl > 0.01 ? (0.8 + 0.2 * lvl + 0.18 * lvl * pulse).toFixed(3) : "";
      if (arcRef.current)
        arcRef.current.style.strokeDashoffset = (
          (1 - (on ? energy : 0)) *
          ARC
        ).toFixed(1);

      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && alive && visible && !document.hidden && !reduced.matches) {
        lastFrame = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    /* ---------- wiring ---------- */
    const onMove = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect();
      pointerTarget = Math.max(
        -1,
        Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1),
      );
    };
    const onLeave = () => {
      pointerTarget = 0;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!on) return;
      if (e.key === "Escape") return stop();
      const el = e.target as HTMLElement;
      if (
        /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ||
        el.isContentEditable ||
        e.repeat
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "a") tap("w");
      else if (k === "l") tap("m");
    };
    const onHide = () => {
      if (document.hidden) { stop(); cancelAnimationFrame(raf); raf = 0; }
      else kick();
    };
    const onMotionChange = () => {
      if (reduced.matches) { cancelAnimationFrame(raf); raf = 0; }
      else kick();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
        else stop();
      },
      { threshold: 0.15 },
    );

    api.current = { toggle: () => (on ? stop() : start()), tap };
    scene.addEventListener("pointermove", onMove, { passive: true });
    scene.addEventListener("pointerleave", onLeave);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    reduced.addEventListener("change", onMotionChange);
    io.observe(scene);
    kick();

    return () => {
      stop();
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <footer className={`hf${playing ? " hf-live" : ""}`} aria-label="Footer">
      <style>{CSS}</style>
      <svg
        className="hf-defs"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <g id="hf-leaf">
            <path d="M12 0C5 5 4 16 12 28C20 16 19 5 12 0Z" fill="#2e7d4f" />
            <path d="M12 3V25" stroke="#1f5c39" strokeWidth=".8" />
          </g>
          <g id="hf-bloom">
            <g fill="#ee7f0b">
              {PETALS.map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r="2.9" />
              ))}
            </g>
            <circle r="4.4" fill="#f6a312" />
            <circle r="1.9" fill="#b45309" />
          </g>
        </defs>
      </svg>

      <div className={`hf-scene${assetsReady.background && assetsReady.woman && assetsReady.man ? ' hf-scene--ready' : ''}`} ref={sceneRef}>
        <div className="hf-sky" />

        <div className="hf-art" ref={artRef} aria-hidden="true">
          <div className="hf-track">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <img
                key={i}
                src={`${BASE}assets/footer-bg.webp`}
                srcSet={`${BASE}assets/footer-bg-640.webp 640w, ${BASE}assets/footer-bg-1280.webp 1280w, ${BASE}assets/footer-bg-1920.webp 1920w, ${BASE}assets/footer-bg.webp 2172w`}
                sizes="(max-width: 640px) 390px, 525px"
                loading="lazy"
                onLoad={(event) => { void event.currentTarget.decode().catch(() => {}).then(() => setAssetsReady((prev) => prev.background ? prev : { ...prev, background: true })); }}
                onError={() => setAssetsReady((prev) => ({ ...prev, background: true }))}
                alt=""
                width={2172}
                height={724}
                decoding="async"
                draggable={false}
                className={i % 2 === 0 ? "hf-img hf-img--flip" : "hf-img"}
              />
            ))}
          </div>
        </div>

        <div className="hf-glow" ref={glowRef} aria-hidden="true" />

        <div className="hf-stage" aria-hidden="true">
          <div className="hf-lean" ref={womanRef}>
            <div className="hf-dancer" ref={womanBody}>
              <picture>
                <source type="image/webp" srcSet={`${BASE}assets/garba-woman-clean-lossless.webp`} />
                <img
                src={`${BASE}assets/garba-woman-clean.png`}
                loading="lazy"
                onLoad={(event) => { void event.currentTarget.decode().catch(() => {}).then(() => setAssetsReady((prev) => ({ ...prev, woman: true }))); }}
                onError={() => setAssetsReady((prev) => ({ ...prev, woman: true }))}
                alt=""
                width={527}
                height={648}
                decoding="async"
                draggable={false}
              />
              </picture>
            </div>
            <i className="hf-ring" ref={ringW} />
          </div>
          <div className="hf-lean" ref={manRef}>
            <div className="hf-dancer" ref={manBody}>
              <picture>
                <source type="image/webp" srcSet={`${BASE}assets/garba-man-clean-lossless.webp`} />
                <img
                src={`${BASE}assets/garba-man-clean.png`}
                loading="lazy"
                onLoad={(event) => { void event.currentTarget.decode().catch(() => {}).then(() => setAssetsReady((prev) => ({ ...prev, man: true }))); }}
                onError={() => setAssetsReady((prev) => ({ ...prev, man: true }))}
                alt=""
                width={413}
                height={648}
                decoding="async"
                draggable={false}
              />
              </picture>
            </div>
            <i className="hf-ring" ref={ringM} />
          </div>
          <i className="hf-spark" ref={sparkRef} />
        </div>

        <div className="hf-pads" aria-hidden="true">
          <div className="hf-pad" onPointerDown={() => api.current.tap("w")} />
          <div className="hf-pad" onPointerDown={() => api.current.tap("m")} />
        </div>

        <div className="hf-toran" aria-hidden="true">
          <svg
            className="hf-rope"
            viewBox="0 0 1200 12"
            preserveAspectRatio="none"
          >
            <path d={`M0 2 ${ROPE}`} />
          </svg>
          <div className="hf-strands">
            {Array.from({ length: STRANDS }, (_, i) => {
              const long = i % 2 === 0;
              return (
                <svg
                  key={i}
                  className="hf-strand"
                  style={{ animationDelay: `${-(i * 0.23).toFixed(2)}s` }}
                  viewBox={long ? "0 0 24 60" : "0 0 24 46"}
                  width="12"
                  height={long ? 30 : 23}
                >
                  <use href="#hf-leaf" />
                  <use href="#hf-bloom" x="12" y="36" />
                  {long && (
                    <g transform="translate(12 51) scale(.72)">
                      <use href="#hf-bloom" />
                    </g>
                  )}
                </svg>
              );
            })}
          </div>
        </div>

        <span className="hf-pill">© 2026 Kalanaksh<span className="hf-studio"> Studio</span> · MIT<span className="hf-license"> License</span> · <a href="https://github.com/DrashtiC07/Kalanaksh">GitHub</a><VisitCount/></span>
        <span
          className={`hf-combo${combo >= 3 ? " on" : ""}`}
          aria-hidden="true"
        >
          ×{combo}
        </span>
        <button
          type="button"
          className={`hf-play${playing ? " on" : ""}`}
          aria-pressed={playing}
          aria-label={playing ? "Stop garba" : "Play garba"}
          title={playing ? "Stop garba" : "Play garba"}
          onClick={() => api.current.toggle()}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") api.current.tap("w");
            else if (e.key === "ArrowRight") api.current.tap("m");
          }}
        >
          <svg className="hf-arc" viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r="17" />
            <circle
              ref={arcRef}
              cx="19"
              cy="19"
              r="17"
              strokeDasharray={ARC}
              strokeDashoffset={ARC}
            />
          </svg>
          <svg className="i" viewBox="0 0 12 12" aria-hidden="true">
            {playing ? (
              <path d="M2.5 1.5h2.6v9H2.5zM6.9 1.5h2.6v9H6.9z" />
            ) : (
              <path d="M3 1.5v9l7.5-4.5z" />
            )}
          </svg>
        </button>
      </div>
    </footer>
  );
}
