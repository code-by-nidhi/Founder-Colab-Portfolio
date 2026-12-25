"use client";

import { useEffect, useRef, useState } from "react";
import { BRANDS } from "@/lib/brands";
import { COURSES } from "@/lib/courses";
import { type CallRequest, hasPhone, INSTAGRAM_URL, LINKEDIN_URL, PHONE, whatsAppUrl } from "@/lib/contact";

const VENTURES = BRANDS.filter((b) => b.badge !== "MAIN");

// The "Book a call" popup: contact links on the left, a short form on the right.
// The form is saved by /api/book-call to MySQL and to an Excel sheet.
export default function BookCall({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"form" | "sending" | "sent" | "failed">("form");
  const [sent, setSent] = useState<CallRequest | null>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) {
      setStatus("form");
      dialog.showModal();
    } else if (!open && dialog.open) dialog.close();
  }, [open]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const request: CallRequest = {
      topic: value("topic"),
      name: value("name"),
      phone: value("phone"),
      message: value("message"),
    };
    setStatus("sending");
    try {
      const res = await fetch("/api/book-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...request, website: value("website") }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSent(request);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <dialog
      ref={ref}
      className="book"
      aria-labelledby="book-title"
      onClose={onClose}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="book-card">
        <button type="button" className="book-close" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="book-side">
          <h2 id="book-title" className="book-title">
            Let&apos;s talk
          </h2>
          <p className="book-lead">Share what you have in mind and connect directly with Gourav Gupta.</p>

          <div className="book-person">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portraits/smiling.webp" alt="" />
            <span>
              <strong>Gourav Gupta</strong>
              <small>Founder &amp; CEO, techcadd</small>
            </span>
          </div>

          <ul className="book-links">
            {hasPhone && (
              <li>
                <a href={`tel:+91${PHONE}`}>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z" />
                  </svg>
                  +91 {PHONE.slice(0, 5)} {PHONE.slice(5)}
                </a>
              </li>
            )}
            <li>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <rect x="4" y="4" width="16" height="16" rx="4.5" />
                  <circle cx="12" cy="12" r="3.6" />
                  <path d="M16.6 7.4h.01" />
                </svg>
                Instagram
              </a>
            </li>
            <li>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <rect x="4" y="4" width="16" height="16" rx="2.5" />
                  <path d="M8 11v5M8 8h.01M12 16v-5M12 13.2a2.2 2.2 0 0 1 4.4 0V16" />
                </svg>
                LinkedIn
              </a>
            </li>
          </ul>
        </div>

        <div className="book-main">
          {status === "sent" ? (
            <div className="book-note" role="status">
              <strong>Request received</strong>
              <p>Thank you{sent && `, ${sent.name}`}. We&apos;ll call you back on the number you shared.</p>
              {hasPhone && sent && (
                <a href={whatsAppUrl(sent)} target="_blank" rel="noopener noreferrer" className="book-whatsapp">
                  Also send it on WhatsApp
                </a>
              )}
              <button type="button" className="book-submit" onClick={onClose}>
                Done
              </button>
            </div>
          ) : (
            <form className="book-form" onSubmit={submit}>
              <h3>Book a call</h3>
              <label>
                <span className="sr-only">What is it about?</span>
                <select name="topic" required defaultValue="">
                  <option value="" disabled>
                    What is it about?*
                  </option>
                  <option>General enquiry</option>
                  <optgroup label="Courses">
                    {COURSES.map((c) => (
                      <option key={c.slug}>{c.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Ventures">
                    {VENTURES.map((b) => (
                      <option key={b.slug}>{b.name}</option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label>
                <span className="sr-only">Full name</span>
                <input name="name" required maxLength={80} pattern=".*\S.*" autoComplete="name" placeholder="Full name*" />
              </label>
              <label>
                <span className="sr-only">Contact number, 10 digits</span>
                <input
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  title="Enter a 10-digit mobile number"
                  autoComplete="tel-national"
                  placeholder="Contact number (10 digits)*"
                />
              </label>
              <label>
                <span className="sr-only">Message (optional)</span>
                <textarea name="message" rows={3} maxLength={500} placeholder="Message (optional)" />
              </label>
              <input name="website" className="book-trap" tabIndex={-1} autoComplete="off" aria-hidden />
              {status === "failed" && (
                <p className="book-error" role="alert">
                  Sorry, your request could not be sent. Please try again in a while, or message on Instagram or
                  LinkedIn.
                </p>
              )}
              <button type="submit" className="book-submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Submit"}
              </button>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
