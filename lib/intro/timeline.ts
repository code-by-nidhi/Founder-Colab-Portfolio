// Storyboard for the 10-second brand intro, in seconds.
// Kept free of three.js so the page can read it without loading the 3D bundle.
export const TIMELINE = {
  impact: 0.55, // the glass cube hits the floor…
  land: 0.95, // …bounces once and settles; the ripple spreads from here
  lift: 1.5, // the ripple lifts the other cubes into an orbiting spiral
  snap: 3.5, // cubes fly together…
  pop: 3.95, // …and pop into the logo
  sweep: [4.15, 4.85], // light sweep across the logo
  fold: [5.5, 6.0], // logo folds away while the camera pulls back
  sceneEnd: 6.2, // the 3D scene is empty from here on
  typeStart: 6.3, // "welcome to …" types on
  typeEnd: 8.55,
  outro: [9.0, 10.0], // text scales down and fades out
  end: 10.45, // loader faded away, site revealed
} as const;
