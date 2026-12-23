"use client";

import { useState } from "react";
import Intro from "@/components/Intro";
import Hero from "@/components/Hero";
import Brands from "@/components/Brands";
import Browse from "@/components/Browse";
import SlideStack from "@/components/SlideStack";

// Survives client-side navigation, so coming back from a brand page skips the intro.
let introPlayed = false;

export default function Home() {
  const [introDone, setIntroDone] = useState(() => introPlayed);
  // The hero starts while the preloader is still lifting away, so the two overlap.
  const [heroStart, setHeroStart] = useState(() => introPlayed);

  return (
    <main>
      {!introDone && (
        <Intro
          onReveal={() => setHeroStart(true)}
          onDone={() => {
            introPlayed = true;
            setIntroDone(true);
          }}
        />
      )}
      <SlideStack>
        <Hero start={heroStart} />
        <Brands />
      </SlideStack>
      <Browse />
    </main>
  );
}
