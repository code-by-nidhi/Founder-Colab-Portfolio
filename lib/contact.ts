// Contact details used by the "Book a call" popup.
// PHONE must be a full 10-digit mobile number, or the popup hides the call and WhatsApp options.
export const PHONE: string = "9888122291";
export const INSTAGRAM_URL = "https://www.instagram.com/gourav.techcadd/";
export const LINKEDIN_URL = "https://www.linkedin.com/in/gouravguptatechcadd/";

// Reels shown in the numbered "Gourav Gupta Story" row on the home page, in this order.
// To add one, copy the code from its link (instagram.com/reel/<code>/) and save a cover picture as
// public/reels/<code>.webp. Without a picture the card is plain red.
export type Reel = { code: string; title: string };
export const REELS: Reel[] = [
  { code: "DhLE5sQBkqk", title: "From Auto Driver to Founder" },
  { code: "DgkP7K8xrsl", title: "A Journey of Self-Belief" },
  { code: "DhJ2phVvSfw", title: "Success Is a Decision" },
  { code: "DhLS565z8Su", title: "Discipline Builds an Empire" },
  { code: "DhOGe7UMDWI", title: "Take Time to Improve" },
  { code: "DgAU9Y0z7ax", title: "The Future of VFX in India" },
  { code: "Df7H0p_zqfS", title: "International Men's Day" },
];

export const hasPhone = /^[6-9]\d{9}$/.test(PHONE);

export type CallRequest = { topic: string; name: string; phone: string; message: string };

/** A WhatsApp chat with Gourav, with the visitor's details already typed in. */
export function whatsAppUrl(r: CallRequest) {
  const lines = [
    "Hi Gourav Sir, I'd like to book a call.",
    `Name: ${r.name}`,
    `Phone: ${r.phone}`,
    `Topic: ${r.topic}`,
    r.message && `Message: ${r.message}`,
  ].filter(Boolean);
  return `https://wa.me/91${PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
}
