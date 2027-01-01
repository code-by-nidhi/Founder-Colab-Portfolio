"use client";

import { useEffect, useRef, useState } from "react";
import { stagger, useAnimate } from "framer-motion";
import BookCall from "@/components/BookCall";
import SoundIcon from "@/components/SoundIcon";
import { HERO_THEME_LATEST, IntroAudio } from "@/lib/intro/audio";

// Edit these to change the hero content.
const NAME = "GOURAV GUPTA";
const BOTTOM_TEXT = "FOUNDER · EDUCATOR · MENTOR";
const PROFILE_SRC = "/portraits/smiling.webp";
// Set to a video URL (e.g. "/showreel.mp4") to play it when the play button is clicked.
const VIDEO_SRC = "/showreel.mp4";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

export default function Hero({ start = true }: { start?: boolean }) {
  const [scope, animate] = useAnimate<HTMLElement>();
  const [playing, setPlaying] = useState(false);
  const [booking, setBooking] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const themePlayed = useRef(false);

  // Non-breaking spaces so the gap between words keeps its width as an inline-block.
  const letters = NAME.replace(/ /g, " ").split("");
  // First word flies in from the left, the rest from the right.
  const half = NAME.includes(" ") ? NAME.indexOf(" ") : Math.ceil(letters.length / 2);

  useEffect(() => {
    if (!start) return;
    const hero = scope.current;
    const title = hero.querySelector<HTMLElement>("[data-title]")!;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animate("[data-left], [data-right], [data-portrait], [data-glow], [data-fade]", { opacity: 1 }, { duration: 0 });
      return;
    }

    // offsetTop ignores transforms, so this stays correct if the effect re-runs.
    const centerOffset = hero.clientHeight / 2 - (title.offsetTop + title.offsetHeight / 2);

    const run = async () => {
      animate(title, { y: centerOffset }, { duration: 0 });

      // 1. Letters fly in from the left and right, meeting in the middle of the screen.
      await Promise.all([
        animate(
          "[data-left]",
          { x: ["-70vw", "0vw"], opacity: [0, 1], filter: ["blur(12px)", "blur(0px)"] },
          { duration: 1.1, ease: EASE_OUT, delay: stagger(0.07, { from: "last" }) }
        ),
        animate(
          "[data-right]",
          { x: ["70vw", "0vw"], opacity: [0, 1], filter: ["blur(12px)", "blur(0px)"] },
          { duration: 1.1, ease: EASE_OUT, delay: stagger(0.07) }
        ),
      ]);

      // 2. The whole word moves up to its place at the top.
      await animate(title, { y: 0 }, { duration: 1, ease: EASE_IN_OUT, delay: 0.25 });

      // 3. Glow and portrait rise in.
      animate("[data-glow]", { opacity: [0, 1], scale: [0.5, 1] }, { duration: 1.4, ease: EASE_OUT });
      await animate(
        "[data-portrait]",
        { y: [160, 0], opacity: [0, 1], scale: [0.94, 1] },
        { duration: 1.2, ease: EASE_OUT }
      );

      // 4. Supporting details.
      animate("[data-fade]", { y: [16, 0], opacity: [0, 1] }, { duration: 0.7, ease: EASE_OUT, delay: stagger(0.12) });
    };

    run();
  }, [animate, scope, start]);

  // Music for the name animation. If the browser is still blocking sound, a click or key press
  // while the animation runs lets the music join in from that point.
  useEffect(() => {
    if (!start) return;
    const audio = IntroAudio.shared();
    if (!audio) return;
    const startedAt = performance.now();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    themePlayed.current = false;

    const sync = () => {
      setSoundOn(audio.running && !audio.muted);
      const elapsed = (performance.now() - startedAt) / 1000;
      if (calm || themePlayed.current || !audio.running || audio.muted || elapsed > HERO_THEME_LATEST) return;
      themePlayed.current = true;
      audio.heroTheme(elapsed < 0.3 ? 0 : elapsed); // a tiny delay should not cut the opening
    };
    const unlock = () => {
      if ((performance.now() - startedAt) / 1000 < HERO_THEME_LATEST) audio.tryStart();
    };

    // On the next tick, so React's double effect run in development does not start it twice.
    const first = setTimeout(sync);
    const stopListening = audio.onStateChange(sync);
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      clearTimeout(first);
      stopListening();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      if (themePlayed.current) audio.fadeOut(0.4); // leaving the page
    };
  }, [start]);

  const toggleSound = () => {
    const audio = IntroAudio.shared();
    if (!audio) return;
    audio.setMuted(soundOn);
    setSoundOn(!soundOn);
    if (soundOn) return;
    audio.tryStart();
    if (!themePlayed.current) {
      themePlayed.current = true;
      audio.heroTheme();
    }
  };

  return (
    <section ref={scope} className="hero">
      <nav className="hero-nav">
        <span className="hero-logo" data-fade>
          GG.
        </span>
        <div className="hero-actions">
          <button
            type="button"
            className="hero-sound"
            aria-label={soundOn ? "Mute sound" : "Turn sound on"}
            aria-pressed={soundOn}
            onClick={toggleSound}
          >
            <SoundIcon on={soundOn} />
          </button>
          <button type="button" className="hero-cta" data-fade aria-haspopup="dialog" onClick={() => setBooking(true)}>
            BOOK A CALL
          </button>
        </div>
      </nav>

      <div className="hero-heading">
        <h1 className="hero-title" data-title aria-label={NAME}>
          {letters.map((char, i) => (
            <span key={i} className="hero-letter" aria-hidden {...(i < half ? { "data-left": "" } : { "data-right": "" })}>
              {char}
            </span>
          ))}
        </h1>
      </div>

      <div className="hero-glow" data-glow />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hero-portrait" src={PROFILE_SRC} alt="Portrait of Gourav Gupta" data-portrait />

      <button type="button" className="hero-play" data-fade onClick={() => setPlaying(true)} aria-label="Play video">
        <svg className="hero-play-ring" viewBox="0 0 100 100" aria-hidden>
          <defs>
            <path id="hero-play-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
          </defs>
          <text>
            <textPath href="#hero-play-circle">PLAY SHOWREEL • PLAY SHOWREEL • </textPath>
          </text>
        </svg>
        <span className="hero-play-icon" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </button>

      <BookCall open={booking} onClose={() => setBooking(false)} />

      {playing && (
        <div className="video-modal" role="dialog" aria-modal="true" onClick={() => setPlaying(false)}>
          <button type="button" className="video-close" aria-label="Close video" onClick={() => setPlaying(false)}>
            ✕
          </button>
          <div className="video-frame" onClick={(e) => e.stopPropagation()}>
            {VIDEO_SRC ? (
              <video src={VIDEO_SRC} controls autoPlay playsInline />
            ) : (
              <p className="video-empty">Video coming soon.</p>
            )}
          </div>
        </div>
      )}

      <div className="hero-bottom">
        <span className="hero-dot" data-fade />
        <p data-fade>{BOTTOM_TEXT}</p>
      </div>
    </section>
  );
}
