"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BRANDS } from "@/lib/brands";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Tilts a profile card slightly toward the pointer.
function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`);
  el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
}

function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

// The profile picker: every brand is a "profile" that opens its own series.
export default function Brands() {
  return (
    <section className="brands" id="brands">
      <div className="brands-glow" aria-hidden />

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
        <h2 className="brands-title">Who&apos;s watching?</h2>
      </motion.div>

      <div className="brands-row">
        {BRANDS.map((b, i) => (
          <motion.div
            key={b.slug}
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: i * 0.06 }}
          >
            <Link
              href={`/brands/${b.slug}`}
              className="brand-card"
              style={{ "--c1": b.colors[0], "--c2": b.colors[1] } as React.CSSProperties}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <span className="brand-avatar">
                {b.badge && <span className="brand-badge">{b.badge}</span>}
                <span className="brand-mark">{b.mark}</span>
                <span className="brand-shine" aria-hidden />
              </span>
              <span className="brand-name">{b.name}</span>
              <span className="brand-tagline">{b.category}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.a
        href="#browse"
        className="brands-browse"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" });
        }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        Browse all series
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </motion.a>
    </section>
  );
}
