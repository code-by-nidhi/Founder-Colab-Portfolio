"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import BrandMark from "@/components/BrandMark";
import BrandText from "@/components/BrandText";
import type { Brand } from "@/lib/brands";
import { readingMinutes } from "@/lib/episodes";
import CourseBackdrop from "./CourseBackdrop";
import EpisodeArt from "./EpisodeArt";

const AUTONEXT_SECONDS = 10;

type Props = {
  brand: Brand;
  index: number;
  nextBrand: Brand;
  /** Where the series pages live: /brands for the ventures, /courses for the courses. */
  basePath?: string;
  onChange: (index: number) => void;
  onClose: () => void;
  onProgress: (index: number, progress: number) => void;
};

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M8 5v14l11-7z" />
  </svg>
);

// A full-screen reader for one episode, styled like a video player: progress along the bottom,
// previous / next controls, and an "up next" countdown once the episode has been read to the end.
export default function EpisodePlayer({ brand, index, nextBrand, basePath = "/brands", onChange, onClose, onProgress }: Props) {
  const episodes = brand.sections;
  const episode = episodes[index];
  const isLast = index === episodes.length - 1;
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [progress, setProgress] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const saved = useRef(0);
  const router = useRouter();

  // Fresh episode: back to the top, no countdown.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    setProgress(0);
    setCountdown(null);
    setDismissed(false);
    saved.current = 0;
    const id = requestAnimationFrame(() => measure());
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const measure = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const p = max <= 4 ? 1 : Math.min(1, el.scrollTop / max);
    setProgress(p);
    // Save in steps, not on every scroll event.
    if (p - saved.current >= 0.05 || (p === 1 && saved.current < 1)) {
      saved.current = p;
      onProgress(index, p);
    }
  };

  // Reaching the end starts the "up next" countdown (unless it was cancelled for this episode).
  useEffect(() => {
    if (progress >= 0.98 && countdown === null && !dismissed) setCountdown(AUTONEXT_SECONDS);
  }, [progress, countdown, dismissed]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      if (isLast) router.push(`${basePath}/${nextBrand.slug}`);
      else onChange(index + 1);
      return;
    }
    const id = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(id);
  }, [countdown, index, isLast, nextBrand.slug, onChange, router]);

  // Keyboard: Escape closes, arrow keys move between episodes. The page behind doesn't scroll.
  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < episodes.length - 1) onChange(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onChange(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [episodes.length, index, onChange, onClose]);

  const upNext = isLast
    ? { label: "Next series", title: nextBrand.name, href: `${basePath}/${nextBrand.slug}` }
    : { label: `Episode ${index + 2}`, title: episodes[index + 1].title, href: null };

  return (
    <motion.div
      className="player"
      role="dialog"
      aria-modal="true"
      aria-label={`${brand.name}, episode ${index + 1}: ${episode.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {brand.theme && <CourseBackdrop theme={brand.theme} variant="player" />}
      <header className="player-bar">
        <button ref={closeRef} type="button" className="player-back" onClick={onClose} aria-label="Back to the series">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
        <p className="player-now">
          <b>{brand.name}</b>
          <span>
            E{index + 1} · {episode.title}
          </span>
        </p>
        <span className="player-count">
          {index + 1} / {episodes.length}
        </span>
      </header>

      <div ref={scrollRef} className="player-scroll" onScroll={measure}>
        <motion.article
          key={index}
          className="player-article"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="player-cover" style={{ "--i": index } as React.CSSProperties} aria-hidden>
            <EpisodeArt title={episode.title} index={index} />
            <span className="player-cover-num">{String(index + 1).padStart(2, "0")}</span>
            <BrandMark brand={brand} className="player-cover-mark" />
          </div>
          <span className="player-kicker">
            <b>G</b> <BrandText>{brand.name}</BrandText> · Episode {index + 1}
          </span>
          <h2 className="player-title"><BrandText>{episode.title}</BrandText></h2>
          <p className="player-meta">{readingMinutes(episode)} min read</p>

          <div className="player-body">
            {episode.text?.map((t) => <p key={t}>{t}</p>)}
            {episode.items && (
              <ul className="player-items">
                {episode.items.map((it) => (
                  <li key={it.label}>
                    <b>{it.label}</b>
                    <span>{it.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="player-end">
            <span>End of episode {index + 1}</span>
            {isLast ? (
              <Link href={upNext.href!} className="btn-play">
                <PlayIcon />
                Watch {nextBrand.name}
              </Link>
            ) : (
              <button type="button" className="btn-play" onClick={() => onChange(index + 1)}>
                <PlayIcon />
                Next episode
              </button>
            )}
          </div>
        </motion.article>
      </div>

      {countdown !== null && countdown > 0 && (
        <motion.div
          className="player-next"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
        >
          <small>
            {upNext.label} in {countdown}s
          </small>
          <strong>{upNext.title}</strong>
          <span className="player-next-bar">
            <i style={{ animationDuration: `${AUTONEXT_SECONDS}s` }} />
          </span>
          <div className="player-next-actions">
            {upNext.href ? (
              <Link href={upNext.href} className="player-next-go">
                Play now
              </Link>
            ) : (
              <button type="button" className="player-next-go" onClick={() => onChange(index + 1)}>
                Play now
              </button>
            )}
            <button
              type="button"
              className="player-next-cancel"
              onClick={() => {
                setCountdown(null);
                setDismissed(true);
              }}
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}

      <footer className="player-controls">
        <span className="player-progress" aria-hidden>
          <i style={{ transform: `scaleX(${progress})` }} />
        </span>
        <div className="player-buttons">
          <button type="button" onClick={() => onChange(index - 1)} disabled={index === 0} aria-label="Previous episode">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6 5v14M19 5L9 12l10 7z" />
            </svg>
            <span>Previous</span>
          </button>
          <span className="player-percent">{Math.round(progress * 100)}% read</span>
          <button type="button" onClick={() => onChange(index + 1)} disabled={isLast} aria-label="Next episode">
            <span>Next</span>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M18 5v14M5 5l10 7-10 7z" />
            </svg>
          </button>
        </div>
      </footer>
    </motion.div>
  );
}
