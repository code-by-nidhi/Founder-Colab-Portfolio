"use client";

import { useEffect, useRef } from "react";
import type { Reel } from "@/lib/contact";

// Plays one Instagram reel in a popup. Instagram is only loaded once a reel is opened.
export default function ReelPlayer({ reel, onClose }: { reel: Reel | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    if (reel && !dialog.open) dialog.showModal();
    else if (!reel && dialog.open) dialog.close();
  }, [reel]);

  return (
    <dialog
      ref={ref}
      className="reel-player"
      aria-label={reel ? `Reel: ${reel.title}` : "Reel"}
      onClose={onClose}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <button type="button" className="reel-close" aria-label="Close" onClick={onClose}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      {reel && (
        <iframe
          src={`https://www.instagram.com/reel/${reel.code}/embed/`}
          title={reel.title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      )}
    </dialog>
  );
}
