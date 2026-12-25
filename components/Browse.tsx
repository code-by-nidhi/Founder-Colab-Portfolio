"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import BrandMark from "@/components/BrandMark";
import BrandText from "@/components/BrandText";
import ReelPlayer from "@/components/ReelPlayer";
import { INSTAGRAM_URL, REELS, type Reel } from "@/lib/contact";
import { BRANDS, type BrandSection } from "@/lib/brands";
import { COURSES } from "@/lib/courses";
import CourseBackdrop from "@/components/title/CourseBackdrop";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PORTRAIT_SRC = "/portraits/walking.webp";

const FEATURED = BRANDS.find((b) => b.badge === "MAIN") ?? BRANDS[0];
// The featured billboard's headline, one word per line. The words echo the courses in the row below it.
const FEATURED_HEADLINE = ["Entrepreneur", "Leader", "Founder"];
// The featured billboard and the reels row use the site's own colours (red into black).
const SITE_COLORS: [string, string] = ["#e50914", "#2a0306"];

// Each brand's vision "episode", for the Visions row.
const VISIONS = BRANDS.flatMap((brand) => {
  const index = brand.sections.findIndex((s) => /vision/i.test(s.title));
  return index === -1 ? [] : [{ brand, section: brand.sections[index] }];
});

/** The first sentence of a section, as a teaser. */
function teaser(section: BrandSection) {
  const text = section.text?.[0] ?? section.items?.[0]?.text ?? "";
  return text.split(/(?<=[.!?])\s/)[0];
}

const brandStyle = (colors: [string, string]) => ({ "--c1": colors[0], "--c2": colors[1] }) as React.CSSProperties;

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M8 5v14l11-7z" />
  </svg>
);

// A horizontally scrolling row with arrow buttons, like a streaming catalogue.
function Row({ id, title, note, children }: { id?: string; title: string; note?: string; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <motion.section
      id={id}
      className="row"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
    >
      <h3 className="row-title">
        {title}
        {note && <span>{note}</span>}
      </h3>
      <div className="row-viewport">
        <button type="button" className="row-arrow row-arrow--prev" aria-label={`Scroll ${title} back`} onClick={() => scroll(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div ref={track} className="row-track">
          {children}
        </div>
        <button type="button" className="row-arrow row-arrow--next" aria-label={`Scroll ${title} forward`} onClick={() => scroll(1)}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </motion.section>
  );
}

// The browse page under the profile picker: a featured billboard and catalogue rows.
export default function Browse() {
  const [reel, setReel] = useState<Reel | null>(null);

  return (
    <section className="browse" id="browse">
      {/* Featured billboard */}
      <div className="feature" style={brandStyle(SITE_COLORS)}>
        <div className="feature-art" aria-hidden>
          {FEATURED.theme && <CourseBackdrop theme={FEATURED.theme} variant="tile" />}
          <span className="feature-mark">{FEATURED.mark}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="feature-portrait" src={PORTRAIT_SRC} alt="" loading="lazy" />
        </div>

        <motion.div
          className="feature-info"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <span className="feature-kicker">
            <b>G</b> Series · <BrandText>{FEATURED.name}</BrandText>
          </span>
          <h2 className="feature-title">
            {FEATURED_HEADLINE.map((word) => (
              <span key={word}>{word} </span>
            ))}
          </h2>
          <p className="feature-meta">
            <span className="feature-rating">U/A</span>
            {FEATURED.since && <span>{FEATURED.since} – Present</span>}
            <span>{FEATURED.category}</span>
            <span>{FEATURED.sections.length} Episodes</span>
          </p>
          <p className="feature-desc">{FEATURED.description}</p>
          <div className="feature-actions">
            <Link href={`/brands/${FEATURED.slug}#episodes`} className="btn-play">
              <PlayIcon />
              Play
            </Link>
            <Link href={`/brands/${FEATURED.slug}`} className="btn-ghost">
              <svg viewBox="0 0 24 24" aria-hidden className="btn-icon">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
              More Info
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="rows">
        <Row id="courses" title="The Courses" note={`Entrepreneurship & Startup Program · ${COURSES.length} courses`}>
          {COURSES.map((b) => (
            <Link key={b.slug} href={`/courses/${b.slug}`} className="tile" style={brandStyle(b.colors)}>
              <span className="tile-art">
                {b.theme && <CourseBackdrop theme={b.theme} variant="tile" />}
                <span className="tile-g" aria-hidden>
                  G
                </span>
                <BrandMark brand={b} className="tile-mark" />
                {b.badge && <span className="tile-badge">{b.badge}</span>}
              </span>
              <span className="tile-info">
                <span className="tile-play" aria-hidden>
                  <PlayIcon />
                </span>
                <strong>{b.name}</strong>
                <span className="tile-meta">
                  {b.since ? <em>Since {b.since}</em> : <em>Course</em>}
                  <span>{b.sections.length} Episodes</span>
                  <span>{b.category}</span>
                </span>
              </span>
            </Link>
          ))}
        </Row>

        {REELS.length > 0 && (
          <div>
            <Row title={`Top ${REELS.length}: The ${FEATURED.name} Story`} note="Reels from Instagram">
              {REELS.map((r, i) => (
                <button
                  key={r.code}
                  type="button"
                  className="rank"
                  style={brandStyle(SITE_COLORS)}
                  aria-haspopup="dialog"
                  onClick={() => setReel(r)}
                >
                  <span className="rank-num" aria-hidden>
                    {i + 1}
                  </span>
                  <span className="rank-card">
                    <span className="rank-cover" style={{ backgroundImage: `url(/reels/${r.code}.webp)` }} aria-hidden />
                    <span className="tile-g" aria-hidden>
                      G
                    </span>
                    <span className="rank-play" aria-hidden>
                      <PlayIcon />
                    </span>
                    <span className="rank-ep">Reel {i + 1}</span>
                    <strong>{r.title}</strong>
                  </span>
                </button>
              ))}
            </Row>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost reels-more">
              See more on Instagram
            </a>
            <ReelPlayer reel={reel} onClose={() => setReel(null)} />
          </div>
        )}

        <Row title="Visions" note="Where each venture is headed">
          {VISIONS.map(({ brand, section }) => (
            <Link
              key={brand.slug}
              href={`/brands/${brand.slug}#episodes`}
              className="vision"
              style={brandStyle(brand.colors)}
            >
              <BrandMark brand={brand} className="vision-mark" />
              <span className="vision-body">
                <small><BrandText>{brand.name}</BrandText></small>
                <strong>{section.title}</strong>
                <span>{teaser(section)}</span>
              </span>
            </Link>
          ))}
        </Row>
      </div>
    </section>
  );
}
