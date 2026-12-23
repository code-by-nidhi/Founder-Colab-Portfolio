"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { IntroAudio } from "@/lib/intro/audio";

// Edit these to change the intro.
const MONOGRAM = "GG"; // the site logo, without its period
const RIBBON_COLORS = ["#ff2e63", "#ff6b8f", "#c2154a", "#7b3fe4", "#b07cff", "#f1efe9"];
const RIBBON_COUNT = 72;
const MIN_HOLD = 1.9; // seconds before the zoom may start (it also waits for the page to load)

// Seeded so the ribbons are identical on the server and the client (no hydration mismatch).
function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RIBBONS = (() => {
  const rand = seededRandom(11);
  return Array.from({ length: RIBBON_COUNT }, () => ({
    left: rand() * 100,
    width: 0.004 + rand() ** 2 * 0.06, // in em, so they scale with the logo
    height: 0.8 + rand() * 0.9,
    color: RIBBON_COLORS[Math.floor(rand() * RIBBON_COLORS.length)],
    opacity: 0.45 + rand() * 0.55,
  }));
})();

type Props = {
  /** Called as the intro starts to clear, so the hero can animate in underneath. */
  onReveal: () => void;
  /** Called once the intro is gone and can be unmounted. */
  onDone: () => void;
};

// Cinematic logo intro: the monogram lands with a deep hit, holds, then the camera dives
// into it and the letters burst into streaks of light in the site's colours.
export default function Intro({ onReveal, onDone }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<IntroAudio | null>(null);
  const muted = useRef(false);
  const skipRef = useRef<() => void>(() => {});
  // null while there is no Web Audio support.
  const [soundOn, setSoundOn] = useState<boolean | null>(null);

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    muted.current = !!soundOn;
    audio.setMuted(muted.current);
    if (!muted.current) audio.tryStart(); // inside a click, so the browser allows it
    setSoundOn(!muted.current && audio.running);
  };

  useEffect(() => {
    const root = rootRef.current!;
    document.body.style.overflow = "hidden";

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      onReveal();
    };
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.style.overflow = "";
      reveal();
      onDone();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const audio = IntroAudio.create();
    audioRef.current = audio;
    let stopListening = () => {};
    if (audio) {
      audio.tryStart();
      setSoundOn(audio.running);
      stopListening = audio.onStateChange((running) => setSoundOn(running && !muted.current));
    }

    // Fonts and the page's images (the hero portrait), capped so a slow asset never blocks the site.
    const pageLoaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
    const ready = Promise.race([
      Promise.all([document.fonts.ready, pageLoaded]),
      new Promise((r) => setTimeout(r, 8000)),
    ]);

    let cancelled = false;
    let diveTl: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const [stage] = q(".intro-stage");
      const [logo] = q(".intro-logo");
      const [glow] = q(".intro-glow");
      const canvas = q(".intro-streaks")[0] as HTMLCanvasElement;
      const g = canvas.getContext("2d");

      // 1. The logo lands. Only opacity and transform animate, so nothing is repainted per frame.
      const land = gsap
        .timeline({ delay: 0.3 })
        .fromTo(logo, { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: "power3.out" })
        .call(() => audio?.boom(), [], 0.04)
        .fromTo(glow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.3, ease: "power2.out" }, 0)
        .fromTo(logo, { "--sheen": "150%" }, { "--sheen": "-50%", duration: 1.1, ease: "power2.inOut" }, 0.6);

      // 2. The dive. The streaks are drawn on one canvas (cheap), the logo is scaled as a GPU layer.
      const DIVE = 2.2; // seconds
      const drawStreaks = (t: number) => {
        if (!g) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, w, h);

        const em = parseFloat(getComputedStyle(stage).fontSize);
        const scale = 1 + 25 * (t / DIVE) ** 4; // accelerating zoom
        const span = em * 1.25; // the streaks start out spread across the logo's width
        // Fade in as the letters break apart, then fade to black before the site appears.
        const global = gsap.utils.clamp(0, 1, (DIVE - 0.05 - t) / 0.55);
        g.globalCompositeOperation = "lighter";

        RIBBONS.forEach((r, i) => {
          const local = gsap.utils.clamp(0, 1, (t - 0.45 - (i % 12) * 0.03) / 0.8);
          const alpha = 0.8 * r.opacity * (1 - (1 - local) ** 3) * global; // 0.8: overlapping streaks add up, keep them from washing out to white
          if (alpha < 0.01) return;
          const x = w / 2 + (r.left / 100 - 0.5) * span * scale;
          const rw = Math.max(1, r.width * em * scale);
          if (x + rw * 2 < 0 || x - rw * 2 > w) return;
          const rh = r.height * em * (0.4 + 1.6 * local) * Math.sqrt(scale);
          const top = h / 2 - rh / 2;
          const grad = g.createLinearGradient(0, top, 0, top + rh);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.3, r.color);
          grad.addColorStop(0.7, r.color);
          grad.addColorStop(1, "transparent");
          g.fillStyle = grad;
          g.globalAlpha = alpha * 0.22; // soft halo
          g.fillRect(x - rw, top, rw * 3, rh);
          g.globalAlpha = alpha;
          g.fillRect(x, top, rw, rh);
        });
        g.globalAlpha = 1;
      };

      const dive = () => {
        if (cancelled || finished) return;
        audio?.swell(1.8);
        stage.style.willChange = "transform"; // scale the rendered logo on the GPU instead of repainting it
        const clock = { t: 0 };
        diveTl = gsap
          .timeline({ onComplete: finish })
          .to(
            clock,
            {
              t: DIVE,
              duration: DIVE,
              ease: "none",
              onUpdate: () => {
                drawStreaks(clock.t);
                gsap.set(stage, { scale: 1 + 25 * (clock.t / DIVE) ** 4 });
              },
            },
            0
          )
          .to(logo, { opacity: 0, duration: 0.55, ease: "power1.in" }, 0.7)
          .to(glow, { opacity: 0, duration: 0.9, ease: "power1.in" }, 0.5)
          .call(() => audio?.fadeOut(0.9), [], DIVE - 0.6)
          // The screen is black again here: hand over to the hero, then clear the overlay.
          .call(reveal, [], DIVE - 0.05)
          .to(root, { opacity: 0, duration: 0.3, ease: "power1.out" }, DIVE);
      };

      Promise.all([ready, new Promise((r) => setTimeout(r, MIN_HOLD * 1000))]).then(dive);

      // Skipping: a quick fade instead of the full sequence.
      skipRef.current = () => {
        if (finished) return;
        cancelled = true;
        land.kill();
        diveTl?.kill();
        audio?.fadeOut(0.3);
        reveal();
        gsap.to(root, { opacity: 0, duration: 0.35, ease: "power2.out", onComplete: finish });
      };
    }, root);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipRef.current();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
      ctx.revert();
      stopListening();
      audio?.close();
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className="intro" onClick={() => skipRef.current()} role="presentation">
      <span className="sr-only">Loading</span>

      <div className="intro-glow" aria-hidden />

      <canvas className="intro-streaks" aria-hidden />

      <div className="intro-stage" aria-hidden>
        <span className="intro-logo">{MONOGRAM}</span>
      </div>

      {soundOn !== null && (
        <button
          type="button"
          className="intro-sound"
          aria-label={soundOn ? "Mute sound" : "Turn sound on"}
          aria-pressed={soundOn}
          onClick={(e) => {
            e.stopPropagation();
            toggleSound();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
            {soundOn ? (
              <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
            ) : (
              <path d="M16 9.5l5 5M21 9.5l-5 5" />
            )}
          </svg>
        </button>
      )}
    </div>
  );
}
