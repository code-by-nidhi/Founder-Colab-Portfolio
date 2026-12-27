"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import BrandMark from "@/components/BrandMark";
import BrandText from "@/components/BrandText";
import CourseBackdrop from "@/components/title/CourseBackdrop";
import { BRANDS } from "@/lib/brands";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const AUTO_MS = 5000; // how long each brand stays in the spotlight while nobody is interacting
const PREVIEW_EPISODES = 3;

const brandStyle = (colors: [string, string]) => ({ "--c1": colors[0], "--c2": colors[1] }) as React.CSSProperties;

// "Who are you watching?": a large spotlight of the selected brand beside a picker of all of them.
// The spotlight cycles through the brands on its own until the visitor hovers or focuses one.
export default function Brands() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.5 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lastPointer = useRef("mouse");

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const autoplay = inView && !paused && !reducedMotion;
  useEffect(() => {
    if (!autoplay) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % BRANDS.length), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, autoplay]);

  const brand = BRANDS[active];
  const episodes = brand.sections;

  return (
    <section ref={sectionRef} className="brands" id="brands">
      <div className="brands-glow" aria-hidden />

      <div className="brands-layout">
        {/* Spotlight */}
        <motion.div
          className="spot"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
          aria-live="polite"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={brand.slug}
              className="spot-bg"
              style={brandStyle(brand.colors)}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
              aria-hidden
            >
              {brand.theme && <CourseBackdrop theme={brand.theme} variant="tile" />}
              {brand.logo && <BrandMark brand={brand} className="spot-mark" />}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={brand.slug}
              className="spot-content"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              <span className="spot-kicker">
                <b>G</b> Series · {brand.category}
                {brand.badge && <span className="spot-badge">{brand.badge}</span>}
              </span>
              <h3 className="spot-title"><BrandText>{brand.name}</BrandText></h3>
              <p className="spot-tagline">{brand.tagline}</p>
              <p className="spot-meta">
                {brand.since ? <em>{brand.since} – Present</em> : <em>New</em>}
                <span>{episodes.length} Episodes</span>
              </p>

              <ol className="spot-eps">
                {episodes.slice(0, PREVIEW_EPISODES).map((s, i) => (
                  <li key={s.title}>
                    <span>{i + 1}</span>
                    {s.title}
                  </li>
                ))}
              </ol>

              <div className="spot-actions">
                <Link href={`/brands/${brand.slug}#episodes`} className="btn-play">
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Play
                </Link>
                <Link href={`/brands/${brand.slug}`} className="btn-ghost">
                  <svg viewBox="0 0 24 24" aria-hidden className="btn-icon">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5M12 8h.01" />
                  </svg>
                  More Info
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Picker */}
        <div className="picker">
          <motion.div
            className="brands-head"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, ease: EASE_OUT }}
          >
            <span className="brands-kicker">
              <b>G</b> {BRANDS.length} series · one story
            </span>
            <h2 className="brands-title">Who are you watching?</h2>
          </motion.div>

          <div className="picker-grid" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {BRANDS.map((b, i) => (
              <motion.div
                key={b.slug}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 + i * 0.05 }}
              >
                <Link
                  href={`/brands/${b.slug}`}
                  className={`pick${b.blackTile ? " pick--black" : ""}${i === active ? " is-active" : ""}`}
                  style={brandStyle(b.colors)}
                  aria-current={i === active ? "true" : undefined}
                  onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={(e) => {
                    // On touch screens the first tap previews a brand, the second opens it.
                    if (lastPointer.current !== "mouse" && i !== active) {
                      e.preventDefault();
                      setActive(i);
                      setPaused(true);
                    }
                  }}
                >
                  <span className="pick-avatar">
                    <BrandMark brand={b} className="pick-mark" />
                    {i === active && autoplay && <span key={active} className="pick-progress" aria-hidden />}
                  </span>
                  <span className="pick-name">{b.name}</span>
                </Link>
              </motion.div>
            ))}
          </div>

          <a
            href="#browse"
            className="brands-browse"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Browse all series
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
