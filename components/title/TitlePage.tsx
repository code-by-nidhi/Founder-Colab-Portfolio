"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import BrandMark from "@/components/BrandMark";
import BrandText from "@/components/BrandText";
import type { Brand } from "@/lib/brands";
import { readingMinutes, teaser } from "@/lib/episodes";
import { episodeKey, toggleIn, useWatch } from "@/lib/watch";
import CourseBackdrop from "./CourseBackdrop";
import EpisodeArt from "./EpisodeArt";
import EpisodePlayer from "./EpisodePlayer";

// The pages take turns with these photos.
const PORTRAITS = ["/portraits/smiling.webp", "/portraits/walking.webp", "/portraits/walking-side.webp"];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
// Short items with a number in them ("Founded: 2016", "Learners trained: 25,500+") are shown as facts.
const FACT_MAX_LENGTH = 32;

type Props = {
  brand: Brand;
  brands: Brand[];
  /** Where these series' pages live: /brands for the ventures, /courses for the courses. */
  basePath?: string;
  /** Where the nav's "Series" link and the switcher's footer lead back to on the home page. */
  homeHash?: string;
};

const brandStyle = (colors: [string, string]) => ({ "--c1": colors[0], "--c2": colors[1] }) as React.CSSProperties;

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M8 5v14l11-7z" />
  </svg>
);

// A brand's page, laid out like a streaming title page: billboard, episodes, more like this and
// details, with a full-screen reader for the episodes and viewing progress saved in the browser.
export default function TitlePage({ brand, brands, basePath = "/brands", homeHash = "#brands" }: Props) {
  const index = brands.findIndex((b) => b.slug === brand.slug);
  const nextBrand = brands[(index + 1) % brands.length];
  const others = brands.filter((b) => b.slug !== brand.slug);
  const episodes = brand.sections;
  const facts = episodes
    .flatMap((s) => s.items ?? [])
    .filter((it) => it.text.length <= FACT_MAX_LENGTH && /\d/.test(it.text));

  const [watch, updateWatch] = useWatch();
  const [playing, setPlaying] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const progressOf = (i: number) => watch.progress[episodeKey(brand.slug, i)] ?? 0;
  const watchedCount = episodes.filter((_, i) => progressOf(i) >= 0.98).length;
  const inList = watch.list.includes(brand.slug);
  const liked = watch.liked.includes(brand.slug);

  // Play resumes the first episode that is not finished.
  const resumeAt = episodes.findIndex((_, i) => progressOf(i) < 0.98);
  const playIndex = resumeAt === -1 ? 0 : resumeAt;
  const playLabel =
    resumeAt === -1 ? "Play again" : progressOf(resumeAt) > 0 || resumeAt > 0 ? `Resume E${resumeAt + 1}` : "Play";

  // The URL follows the reader (#ep-3), so an episode can be linked to and the back button closes it.
  const open = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(episodes.length - 1, i));
      setPlaying(clamped);
      history.replaceState(null, "", `#ep-${clamped + 1}`);
    },
    [episodes.length]
  );
  const close = useCallback(() => {
    setPlaying(null);
    history.replaceState(null, "", `${location.pathname}${location.search}`);
  }, []);
  const saveProgress = useCallback(
    (i: number, p: number) => {
      const key = episodeKey(brand.slug, i);
      updateWatch((s) => (p > (s.progress[key] ?? 0) ? { ...s, progress: { ...s.progress, [key]: p } } : s));
    },
    [brand.slug, updateWatch]
  );

  useEffect(() => {
    const match = location.hash.match(/^#ep-(\d+)$/);
    if (match) open(Number(match[1]) - 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const share = async () => {
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: `${brand.name} — Gourav Gupta`, url });
      else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied");
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  return (
    <main className="tp" style={brandStyle(brand.colors)}>
      <TitleNav brand={brand} brands={brands} basePath={basePath} homeHash={homeHash} />

      {/* Billboard */}
      <section className={`tp-hero${brand.theme ? " tp-hero--course" : ""}`}>
        <div className="tp-hero-bg" aria-hidden>
          {brand.theme && <CourseBackdrop theme={brand.theme} />}
          <span className="tp-hero-mark">{brand.mark}</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="tp-hero-portrait" src={PORTRAITS[index % PORTRAITS.length]} alt="" />
        <div className="tp-hero-shade" aria-hidden />

        <div className="tp-hero-info">
          <span className="tp-kicker">
            <b>G</b> Series
          </span>
          {brand.logo && <BrandMark brand={brand} className="tp-hero-logo" />}
          <h1 className="tp-title"><BrandText>{brand.name}</BrandText></h1>

          {brand.badge === "MAIN" && (
            <p className="tp-top">
              <span className="tp-top-badge">
                <small>TOP</small>
                <b>1</b>
              </span>
              #1 · The main series
            </p>
          )}

          <p className="tp-meta">
            <span className="tp-year">{brand.since ? `${brand.since} – Present` : "New series"}</span>
            <span className="tp-rating">U/A</span>
            <span>{episodes.length} Episodes</span>
            <span className="tp-hd">HD</span>
          </p>
          <p className="tp-tagline">{brand.tagline}</p>
          <p className="tp-desc">{brand.description}</p>

          <div className="tp-actions">
            <button type="button" className="btn-play" onClick={() => open(playIndex)}>
              <PlayIcon />
              {playLabel}
            </button>
            <button
              type="button"
              className={`tp-round${inList ? " is-on" : ""}`}
              aria-pressed={inList}
              aria-label={inList ? "Remove from My List" : "Add to My List"}
              data-tip={inList ? "Remove from My List" : "Add to My List"}
              onClick={() => {
                updateWatch((s) => ({ ...s, list: toggleIn(s.list, brand.slug) }));
                setToast(inList ? "Removed from My List" : "Added to My List");
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                {inList ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}
              </svg>
            </button>
            <button
              type="button"
              className={`tp-round${liked ? " is-on" : ""}`}
              aria-pressed={liked}
              aria-label={liked ? "Unlike" : "I like this"}
              data-tip={liked ? "Rated" : "I like this"}
              onClick={() => updateWatch((s) => ({ ...s, liked: toggleIn(s.liked, brand.slug) }))}
            >
              <svg viewBox="0 0 24 24" aria-hidden className={liked ? "is-filled" : undefined}>
                <path d="M7 11v9H4v-9zM7 11l4-8a2.5 2.5 0 0 1 2.5 2.5V9h5.2a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.5 20H7" />
              </svg>
            </button>
            <button type="button" className="tp-round" aria-label="Share" data-tip="Share" onClick={share}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M12 3v12M7 8l5-5 5 5M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" />
              </svg>
            </button>
          </div>
        </div>

        <span className="tp-flag" aria-hidden>
          U/A 13+
        </span>
      </section>

      {/* Episodes */}
      <section className="tp-section" id="episodes">
        <header className="tp-section-head">
          <h2>Episodes</h2>
          <span className="tp-season">
            Season 1 · {watchedCount > 0 ? `${watchedCount} of ${episodes.length} read` : `${episodes.length} episodes`}
          </span>
        </header>

        <ol className="tp-episodes">
          {episodes.map((ep, i) => {
            const p = progressOf(i);
            return (
              <motion.li
                key={ep.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: EASE_OUT, delay: Math.min(i, 4) * 0.04 }}
              >
                <button type="button" className={`tp-ep${i === playIndex ? " is-next" : ""}`} onClick={() => open(i)}>
                  <span className="tp-ep-index">{i + 1}</span>
                  <span className="tp-ep-thumb" style={{ "--i": i } as React.CSSProperties}>
                    <EpisodeArt title={ep.title} index={i} />
                    <span className="tp-ep-thumb-num" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <BrandMark brand={brand} className="tp-ep-thumb-mark" />
                    <span className="tp-ep-thumb-play" aria-hidden>
                      <PlayIcon />
                    </span>
                    {p > 0 && (
                      <span className="tp-ep-progress" aria-label={`${Math.round(p * 100)}% read`}>
                        <i style={{ width: `${p * 100}%` }} />
                      </span>
                    )}
                  </span>
                  <span className="tp-ep-text">
                    <span className="tp-ep-top">
                      <strong>{ep.title}</strong>
                      <span>{readingMinutes(ep)}m</span>
                    </span>
                    <span className="tp-ep-teaser">{teaser(ep)}</span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ol>
      </section>

      {/* More like this */}
      <section className="tp-section" id="more">
        <header className="tp-section-head">
          <h2>More Like This</h2>
        </header>
        <div className="tp-more">
          {others.map((b, i) => {
            const saved = watch.list.includes(b.slug);
            return (
              <motion.article
                key={b.slug}
                className="tp-card"
                style={brandStyle(b.colors)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: EASE_OUT, delay: (i % 4) * 0.05 }}
              >
                <Link href={`${basePath}/${b.slug}`} className="tp-card-art" aria-label={`Open ${b.name}`}>
                  {b.theme && !b.logo && <CourseBackdrop theme={b.theme} variant="tile" />}
                  <span className="tp-card-g" aria-hidden>
                    G
                  </span>
                  <BrandMark brand={b} className="tp-card-mark" />
                  {b.slug === nextBrand.slug && <span className="tp-card-next">Up next</span>}
                  <span className="tp-card-play" aria-hidden>
                    <PlayIcon />
                  </span>
                </Link>
                <div className="tp-card-body">
                  <div className="tp-card-row">
                    <span className="tp-card-meta">
                      <em>{b.since ? `Since ${b.since}` : "New"}</em>
                      <span className="tp-rating">U/A</span>
                      <span>{b.sections.length} Ep</span>
                    </span>
                    <button
                      type="button"
                      className={`tp-round tp-round--sm${saved ? " is-on" : ""}`}
                      aria-pressed={saved}
                      aria-label={saved ? `Remove ${b.name} from My List` : `Add ${b.name} to My List`}
                      onClick={() => {
                        updateWatch((s) => ({ ...s, list: toggleIn(s.list, b.slug) }));
                        setToast(saved ? "Removed from My List" : "Added to My List");
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden>
                        {saved ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}
                      </svg>
                    </button>
                  </div>
                  <Link href={`${basePath}/${b.slug}`} className="tp-card-name">
                    {b.name}
                  </Link>
                  <p className="tp-card-desc">{b.tagline}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section className="tp-section" id="about">
        <header className="tp-section-head">
          <h2>
            About <b>{brand.name}</b>
          </h2>
        </header>
        <div className="tp-about">
          <dl className="tp-about-list">
            <div>
              <dt>Role</dt>
              <dd>{brand.role}</dd>
            </div>
            <div>
              <dt>Genre</dt>
              <dd>{brand.category}</dd>
            </div>
            {brand.since && (
              <div>
                <dt>Running since</dt>
                <dd>{brand.since}</dd>
              </div>
            )}
            <div>
              <dt>Episodes</dt>
              <dd>{episodes.map((e) => e.title).join(" · ")}</dd>
            </div>
            <div>
              <dt>Maturity rating</dt>
              <dd>
                <span className="tp-rating">U/A 13+</span>
              </dd>
            </div>
          </dl>
          {facts.length > 0 && (
            <dl className="tp-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt><BrandText>{f.label}</BrandText></dt>
                  <dd>{f.text}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <AnimatePresence>
        {playing !== null && (
          <EpisodePlayer
            key="player"
            brand={brand}
            index={playing}
            nextBrand={nextBrand}
            basePath={basePath}
            onChange={open}
            onClose={close}
            onProgress={saveProgress}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="tp-toast"
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

// Top bar: transparent over the billboard, solid once scrolled, with a series switcher on the right.
function TitleNav({ brand, brands, basePath, homeHash }: Required<Props>) {
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <nav className={`tp-nav${solid ? " is-solid" : ""}`}>
      <Link href="/" className="tp-logo">
        GG<span>.</span>
      </Link>
      <div className="tp-nav-links">
        <Link href="/">Home</Link>
        <Link href={`/${homeHash}`}>Series</Link>
        <a href="#episodes">Episodes</a>
        <a href="#more">More Like This</a>
        <a href="#about">About</a>
      </div>

      <div className="tp-switch" ref={menuRef}>
        <button
          type="button"
          className="tp-switch-btn"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <BrandMark brand={brand} className="tp-avatar" style={brandStyle(brand.colors)} />
          <svg viewBox="0 0 24 24" aria-hidden className={menuOpen ? "is-open" : undefined}>
            <path d="M6 9l6 6 6-6" />
          </svg>
          <span className="sr-only">Switch series</span>
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="tp-menu"
              role="menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {brands.map((b) => (
                <Link
                  key={b.slug}
                  href={`${basePath}/${b.slug}`}
                  role="menuitem"
                  className={`tp-menu-item${b.slug === brand.slug ? " is-current" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <BrandMark brand={b} className="tp-avatar" style={brandStyle(b.colors)} />
                  {b.name}
                </Link>
              ))}
              <Link href={`/${homeHash}`} role="menuitem" className="tp-menu-foot" onClick={() => setMenuOpen(false)}>
                {homeHash === "#brands" ? "Back to Who are you watching?" : "Back to Browse"}
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
