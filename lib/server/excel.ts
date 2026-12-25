import { access, mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import ExcelJS from "exceljs";
import type { Enquiry } from "./db";

// The Excel copy of the call requests: data/call-requests.xlsx in the project folder.
// Rows are only ever added at the end, so notes or colours added by hand are kept.
const FILE = path.join(process.cwd(), "data", "call-requests.xlsx");
const SHEET = "Call Requests";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const COLUMNS = [
  { header: "ID", width: 8 },
  { header: "Date", width: 22 },
  { header: "Name", width: 26 },
  { header: "Phone", width: 16 },
  { header: "Topic", width: 30 },
  { header: "Message", width: 60 },
];

/** Throws if the file is open in Excel, because Windows then blocks changes to it. */
export async function appendToExcel(rows: (Enquiry & { id?: number })[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const book = new ExcelJS.Workbook();
  const exists = await access(FILE).then(
    () => true,
    () => false
  );
  if (exists) await book.xlsx.readFile(FILE);

  let sheet = book.getWorksheet(SHEET);
  if (!sheet) {
    sheet = book.addWorksheet(SHEET, { views: [{ state: "frozen", ySplit: 1 }] });
    sheet.columns = COLUMNS;
    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: "FFFFFFFF" } };
    header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFB20710" } };
  }

  for (const r of rows) {
    // Excel has no time zones, so the date is shifted to read as Indian time.
    const date = new Date(r.createdAt.getTime() + IST_OFFSET_MS);
    const row = sheet.addRow([r.id ?? "", date, r.name, r.phone, r.topic, r.message]);
    row.getCell(2).numFmt = "dd-mmm-yyyy hh:mm AM/PM";
    row.getCell(6).alignment = { wrapText: true, vertical: "top" };
  }

  // Written to a second file first, so a crash half-way cannot damage the sheet.
  const temp = `${FILE}.tmp`;
  try {
    await book.xlsx.writeFile(temp);
    await rename(temp, FILE);
  } catch (e) {
    await rm(temp, { force: true });
    throw e;
  }
}
