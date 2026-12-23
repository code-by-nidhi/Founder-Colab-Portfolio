"use client";

import { useEffect, useRef, useState } from "react";
import { IntroAudio } from "@/lib/intro/audio";
import { ease, lerp, progress, seededRandom } from "@/lib/intro/motion";
import { TIMELINE as T } from "@/lib/intro/timeline";
import type { IntroScene } from "@/lib/intro/scene";

// Edit these to rebrand the intro.
const BRAND_NAME = "Gourav Gupta";
const LOGO_TEXT = "GG."; // the site logo, as in the hero nav
const LOGO_COLOR = "#f1efe9"; // the logo's colour on the site (--fg)
const COLORS = {
  background: "#060b1f", // deep navy
  primary: "#ff2e63", // the site accent
  secondary: "#7b3fe4", // the violet of the hero glow
};

const PREFIX = "welcome to ";
const MESSAGE = PREFIX + BRAND_NAME;

// When each letter appears: a steady rhythm with small human variations and a beat before the name.
const LETTER_TIMES = (() => {
  const rand = seededRandom(5);
  const gaps = [...MESSAGE].map((_, i) => (i === 0 ? 0 : i === PREFIX.length ? 2.4 : 0.75 + rand() * 0.5));
  const total = gaps.reduce((a, b) => a + b, 0);
  let sum = 0;
  return gaps.map((gap) => {
    sum += gap;
    return T.typeStart + ((T.typeEnd - T.typeStart) * sum) / total;
  });
})();

// Cinematic brand intro: a 3D glass-cube sequence that forms the logo, then "welcome to …" types on.
export default function Intro({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<HTMLSpanElement[]>([]);
  const audioRef = useRef<IntroAudio | null>(null);
  const muted = useRef(false);
  const done = useRef(false);
  // null while there is no Web Audio support.
  const [soundOn, setSoundOn] = useState<boolean | null>(null);

  const finish = (fade: boolean) => {
    if (done.current) return;
    done.current = true;
    document.body.style.overflow = "";
    audioRef.current?.fadeOut(fade ? 0.35 : 0.05);
    if (fade && rootRef.current) {
      rootRef.current.dataset.leaving = "";
      setTimeout(onDone, 350);
    } else {
      onDone();
    }
  };

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    muted.current = !!soundOn;
    audio.setMuted(muted.current);
    if (!muted.current) audio.tryStart(); // inside a click, so the browser allows it
    setSoundOn(!muted.current && audio.running);
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish(false);
      return;
    }

    let cancelled = false;
    let raf = 0;
    let scene: IntroScene | null = null;

    const audio = IntroAudio.create();
    audioRef.current = audio;
    let stopListening = () => {};
    if (audio) {
      audio.tryStart();
      setSoundOn(audio.running);
      stopListening = audio.onStateChange((running) => setSoundOn(running && !muted.current));
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(true);
    };
    const onResize = () => scene?.resize();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    const updateText = (t: number, typed: number) => {
      const line = lineRef.current;
      const cursor = cursorRef.current;
      const chars = charRefs.current;
      if (!line || !cursor) return typed;

      const count = LETTER_TIMES.filter((at) => at <= t).length;
      if (count !== typed) {
        // Every letter is laid out from the start, so the finished line is centred and nothing shifts.
        chars.forEach((el, i) => (el.style.visibility = i < count ? "visible" : "hidden"));
        const prev = chars[count - 1];
        const x = prev ? prev.offsetLeft + prev.offsetWidth : chars[0].offsetLeft;
        cursor.style.transform = `translateX(${x}px)`;
      }
      line.classList.toggle("is-typing", t >= T.typeStart - 0.05 && t < T.typeEnd + 0.15);

      const out = ease.inOutCubic(progress(t, T.outro[0], T.outro[1]));
      line.style.opacity = String(progress(t, T.sceneEnd - 0.2, T.sceneEnd) * (1 - out));
      line.style.transform = `scale(${lerp(1, 0.9, out)})`;
      return count;
    };

    const start = async () => {
      const font =
        getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";
      try {
        await Promise.race([document.fonts.load(`400 100px ${font}`), new Promise((r) => setTimeout(r, 2000))]);
      } catch {
        /* draw with whatever font is available */
      }

      // The 3D scene loads on demand. Without WebGL, only the typed welcome plays.
      let created: IntroScene | null = null;
      try {
        const { createIntroScene } = await import("@/lib/intro/scene");
        if (cancelled || !canvasRef.current) return;
        created = createIntroScene({
          canvas: canvasRef.current,
          logoText: LOGO_TEXT,
          logoFont: font,
          logoColor: LOGO_COLOR,
          colors: COLORS,
        });
        await created.warmup();
      } catch {
        created?.dispose();
        created = null;
      }
      if (cancelled) {
        created?.dispose();
        return;
      }
      scene = created;
      if (scene) canvasRef.current?.setAttribute("data-ready", "");

      const cues = [
        ...(scene
          ? [
              { at: T.impact, play: () => audio?.glassTap(1, 1) },
              { at: T.land, play: () => audio?.glassTap(0.5, 1.06) },
              ...scene.emergeTimes.map((at, i) => ({ at, play: () => audio?.glassTap(0.22, 0.85 + (i % 4) * 0.14) })),
              { at: T.lift, play: () => audio?.swell(T.pop - T.lift) },
              { at: T.pop, play: () => audio?.chime() },
            ]
          : []),
        ...LETTER_TIMES.map((at) => ({ at, play: () => audio?.keyClick() })),
      ].sort((a, b) => a.at - b.at);

      const offset = scene ? 0 : T.sceneEnd - 0.5;
      const t0 = performance.now();
      let last = t0;
      let nextCue = 0;
      let typed = -1;
      let sceneDone = !scene;

      const frame = (now: number) => {
        const t = offset + (now - t0) / 1000;
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;

        if (!sceneDone && scene) {
          scene.render(Math.min(t, T.sceneEnd), dt);
          sceneDone = t >= T.sceneEnd;
        }
        while (nextCue < cues.length && cues[nextCue].at <= t) cues[nextCue++].play();
        typed = updateText(t, typed);
        if (rootRef.current) rootRef.current.style.opacity = String(1 - progress(t, T.outro[1], T.end));

        if (t >= T.end) {
          finish(false);
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      stopListening();
      scene?.dispose();
      audio?.close();
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className="intro" onClick={() => finish(true)} role="presentation">
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden />
      <div className="intro-vignette" aria-hidden />

      <p ref={lineRef} className="intro-type">
        <span className="sr-only">{MESSAGE}</span>
        <span className="intro-chars" aria-hidden>
          {[...MESSAGE].map((char, i) => (
            <span
              key={i}
              ref={(el) => {
                if (el) charRefs.current[i] = el;
              }}
              className={i < PREFIX.length ? "intro-prefix" : "intro-brand"}
            >
              {char === " " ? "\u00a0" : char}
            </span>
          ))}
        </span>
        <span ref={cursorRef} className="intro-cursor" aria-hidden />
      </p>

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
