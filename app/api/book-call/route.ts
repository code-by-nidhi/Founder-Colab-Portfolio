import { enquiriesNotInExcel, insertEnquiry, markInExcel, type Enquiry } from "@/lib/server/db";
import { appendToExcel } from "@/lib/server/excel";

export const runtime = "nodejs";

const MAX_BODY = 8_000;
const LIMIT = 5; // requests per visitor
const WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  const blocked = times.length >= LIMIT;
  if (!blocked) times.push(now);
  recent.set(ip, times);
  return blocked;
}

// One Excel write at a time, so two visitors submitting together cannot overwrite each other.
let excelQueue: Promise<unknown> = Promise.resolve();
function inExcelQueue<T>(job: () => Promise<T>) {
  const run = excelQueue.then(job);
  excelQueue = run.catch(() => {});
  return run;
}

/** Adds every request the sheet is missing, including ones skipped while it was open in Excel. */
const syncExcel = () =>
  inExcelQueue(async () => {
    const rows = await enquiriesNotInExcel();
    if (!rows.length) return;
    await appendToExcel(rows);
    await markInExcel(rows.map((r) => r.id));
  });

const reason = (e: unknown) => (e instanceof Error ? e.message || (e as { code?: string }).code : String(e));

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ error: "Too long" }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = Object(JSON.parse(raw));
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const text = (key: string, max: number) => (typeof body[key] === "string" ? body[key].trim().slice(0, max) : "");
  // A field people never see; only bots fill it in. Pretend it worked.
  if (text("website", 100)) return Response.json({ ok: true });

  const enquiry: Enquiry = {
    name: text("name", 80),
    phone: text("phone", 20),
    topic: text("topic", 100),
    message: text("message", 500),
    createdAt: new Date(Math.floor(Date.now() / 1000) * 1000),
  };
  if (!enquiry.name || !enquiry.topic || !/^[6-9]\d{9}$/.test(enquiry.phone)) {
    return Response.json({ error: "Please check the form" }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(ip)) return Response.json({ error: "Too many requests" }, { status: 429 });

  try {
    await insertEnquiry(enquiry);
  } catch (e) {
    console.error("[book-call] MySQL failed, saving to Excel only:", reason(e));
    try {
      await inExcelQueue(() => appendToExcel([enquiry]));
      return Response.json({ ok: true });
    } catch (e2) {
      console.error("[book-call] Excel failed too, request NOT saved:", reason(e2));
      return Response.json({ error: "Not saved" }, { status: 503 });
    }
  }

  // The request is safe in MySQL; if the sheet is open in Excel it catches up next time.
  await syncExcel().catch((e) => console.error("[book-call] Excel not updated, will retry:", reason(e)));
  return Response.json({ ok: true });
}
