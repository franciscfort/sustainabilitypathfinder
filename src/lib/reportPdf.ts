// Builds the 2-page branded "My career report" PDF from data already on the dashboard.
// Drawn from data (not a screenshot) so it stays sharp, small and always exactly two pages.
export interface ReportData {
  name: string;
  reportDate: Date;
  assessmentDate: Date | null;
  matches: { path: string; fitScore: number; why: string }[];
  focusPath: string;
  skills: { have: string[]; building: string[]; missing: string[] };
  tasks: { phase: number; title: string; done: boolean }[];
  resources: { title: string; url: string; type: string; level: string; cost: string }[];
}

type RGB = [number, number, number];
const FOREST: RGB = [30, 74, 61];
const PAGE: RGB = [248, 247, 242];
const SOFT: RGB = [233, 238, 231];
const BODY: RGB = [96, 106, 100];
const LABEL: RGB = [92, 112, 100];
const BORDER: RGB = [232, 231, 226];
const ROSE: RGB = [157, 78, 71];
const ROSE_BG: RGB = [243, 226, 219];
const WHITE: RGB = [255, 255, 255];

const W = 210;
const H = 297;
const M = 16;
const INNER = W - M * 2;
const SITE = "www.sustainabilitypathfinder.com";

/** The built-in PDF font only covers Western European characters; swap or drop the rest. */
export function pdfText(value: string | null | undefined): string {
  return String(value ?? "")
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

async function loadLogo(): Promise<string | null> {
  try {
    const res = await fetch("/favicon.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function buildReportPdf(data: ReportData): Promise<Blob> {
  const [{ default: jsPDF }, logo] = await Promise.all([import("jspdf"), loadLogo()]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2]);
  const ink = (c: RGB) => doc.setTextColor(c[0], c[1], c[2]);
  const font = (size: number, bold = false) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); };
  /** Wraps text to a width and keeps at most maxLines, ending with "..." when cut. */
  const lines = (text: string, width: number, maxLines: number): string[] => {
    const all = doc.splitTextToSize(pdfText(text), width) as string[];
    if (all.length <= maxLines) return all;
    const kept = all.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[\s.,;:]+$/, "")}...`;
    return kept;
  };
  const card = (x: number, y: number, w: number, h: number) => {
    fill(WHITE);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, w, h, 3, 3, "FD");
  };
  const bar = (x: number, y: number, w: number, percent: number) => {
    fill(SOFT); doc.roundedRect(x, y, w, 2.4, 1.2, 1.2, "F");
    const p = Math.max(0, Math.min(100, percent));
    if (p > 0) { fill(FOREST); doc.roundedRect(x, y, Math.max(2.4, (w * p) / 100), 2.4, 1.2, 1.2, "F"); }
  };
  const label = (text: string, x: number, y: number) => {
    font(8, true); ink(LABEL);
    doc.text(pdfText(text).toUpperCase(), x, y, { charSpace: 0.4 });
  };
  const frame = (page: number, title: string) => {
    fill(PAGE); doc.rect(0, 0, W, H, "F");
    fill(FOREST); doc.rect(0, 0, W, 30, "F");
    fill(WHITE); doc.roundedRect(M, 8, 14, 14, 3, 3, "F");
    if (logo) doc.addImage(logo, "PNG", M + 1.5, 9.5, 11, 11);
    ink(WHITE);
    font(8, true); doc.text("SUSTAINABILITY CAREER PATHFINDER", M + 19, 13.5, { charSpace: 0.4 });
    font(16, true); doc.text(title, M + 19, 21);
    font(9); ink(LABEL);
    doc.text(SITE, W / 2, H - 10, { align: "center" });
    doc.link(W / 2 - 30, H - 14, 60, 6, { url: `https://${SITE}` });
    doc.text(`Page ${page} of 2`, W - M, H - 10, { align: "right" });
  };

  // ---------- Page 1: who, matches, skills ----------
  frame(1, "My career report");
  font(16, true); ink(FOREST);
  doc.text(lines(data.name || "Your career report", INNER, 1), M, 43);
  font(10); ink(BODY);
  const dates = [`Report date ${fmtDate(data.reportDate)}`];
  if (data.assessmentDate) dates.push(`Last assessment ${fmtDate(data.assessmentDate)}`);
  doc.text(dates.join("  |  "), M, 49.5);

  label("Your top career matches", M, 61);
  let y = 65;
  data.matches.slice(0, 3).forEach((m, i) => {
    card(M, y, INNER, 34);
    label(`Match ${i + 1}${pdfText(m.path) === pdfText(data.focusPath) ? "  -  Focus path" : ""}`, M + 6, y + 7.5);
    font(12, true); ink(FOREST);
    doc.text(lines(m.path, INNER - 40, 1), M + 6, y + 14);
    font(14, true);
    doc.text(`${Math.round(m.fitScore)}%`, W - M - 6, y + 13, { align: "right" });
    bar(M + 6, y + 17, INNER - 12, m.fitScore);
    font(9); ink(BODY);
    doc.text(lines(`Why you matched: ${m.why}`, INNER - 12, 2), M + 6, y + 25);
    y += 38;
  });

  const { have, building, missing } = data.skills;
  const total = have.length + building.length + missing.length;
  y += 5;
  label(`Skill gap summary  -  ${data.focusPath}`, M, y);
  y += 4;
  card(M, y, INNER, 84);
  font(11, true); ink(FOREST);
  doc.text(total ? `${have.length} of ${total} skills ready` : "No skills tracked yet", M + 6, y + 9);
  bar(M + 6, y + 12, INNER - 12, total ? (have.length / total) * 100 : 0);
  const colW = (INNER - 12 - 8) / 3;
  const columns: [string, string[], RGB][] = [["Have", have, FOREST], ["Building", building, BODY], ["Missing", missing, ROSE]];
  columns.forEach(([title, list, color], i) => {
    const x = M + 6 + i * (colW + 4);
    let cy = y + 23;
    font(8, true); ink(LABEL);
    doc.text(`${title.toUpperCase()} (${list.length})`, x, cy, { charSpace: 0.3 });
    cy += 5.5;
    font(9); ink(color);
    const max = 11;
    let used = 0;
    for (let n = 0; n < list.length && used < max; n++) {
      const wrapped = lines(list[n], colW - 4, 2);
      if (used + wrapped.length > max) break;
      if (title === "Missing") { fill(ROSE_BG); doc.circle(x + 1, cy - 1.1, 0.9, "F"); } else { fill(color); doc.circle(x + 1, cy - 1.1, 0.7, "F"); }
      doc.text(wrapped, x + 4, cy);
      cy += wrapped.length * 4.2 + 0.8;
      used += wrapped.length;
      if (n === list.length - 1) used = max + 1;
    }
    if (!list.length) { ink(BODY); doc.text("None yet", x, cy); }
  });

  // ---------- Page 2: plan and resources ----------
  doc.addPage();
  frame(2, "My 30/60/90-day plan");
  const done = data.tasks.filter((t) => t.done).length;
  const percent = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0;
  label(`Focus path  -  ${data.focusPath}`, M, 41);
  font(11, true); ink(FOREST);
  doc.text(data.tasks.length ? `${percent}% complete  (${done} of ${data.tasks.length} tasks done)` : "No tasks on this roadmap yet", M, 48);
  bar(M, 51, INNER, percent);

  const phases: [number, string][] = [[30, "First 30 days"], [60, "Days 31-60"], [90, "Days 61-90"]];
  const pw = (INNER - 8) / 3;
  const ph = 104;
  phases.forEach(([phase, title], i) => {
    const x = M + i * (pw + 4);
    card(x, 58, pw, ph);
    font(10, true); ink(FOREST);
    doc.text(title, x + 5, 66);
    const tasks = data.tasks.filter((t) => t.phase === phase);
    let ty = 74;
    let shown = 0;
    for (const t of tasks) {
      const wrapped = lines(t.title, pw - 15, 3);
      if (ty + wrapped.length * 4 > 58 + ph - 9) break;
      doc.setDrawColor(FOREST[0], FOREST[1], FOREST[2]); doc.setLineWidth(0.3);
      if (t.done) { fill(FOREST); doc.roundedRect(x + 5, ty - 2.7, 3, 3, 0.6, 0.6, "FD"); } else { fill(WHITE); doc.roundedRect(x + 5, ty - 2.7, 3, 3, 0.6, 0.6, "FD"); }
      font(8.5, false); ink(t.done ? LABEL : BODY);
      doc.text(wrapped, x + 10.5, ty);
      ty += wrapped.length * 4 + 2.4;
      shown++;
    }
    font(8); ink(LABEL);
    if (!tasks.length) doc.text("No tasks yet", x + 5, 74);
    else if (shown < tasks.length) doc.text(`+ ${tasks.length - shown} more on your dashboard`, x + 5, 58 + ph - 4);
  });

  let ry = 58 + ph + 11;
  label("Recommended resources", M, ry);
  ry += 4;
  const rows = data.resources.slice(0, 6);
  if (!rows.length) {
    font(9); ink(BODY);
    doc.text("Browse the full resource library at sustainabilitypathfinder.com/resources", M, ry + 5);
  }
  rows.forEach((r) => {
    card(M, ry, INNER, 13.5);
    font(10, true); ink(FOREST);
    doc.text(lines(r.title, INNER - 44, 1), M + 5, ry + 5.8);
    font(8); ink(BODY);
    doc.text(lines(`${cap(r.type)}  |  ${cap(r.level)}  |  ${r.url.replace(/^https?:\/\//i, "")}`, INNER - 44, 1), M + 5, ry + 10.4);
    const free = r.cost === "free";
    fill(free ? SOFT : ROSE_BG);
    doc.roundedRect(W - M - 23, ry + 3.8, 18, 6, 3, 3, "F");
    font(8, true); ink(free ? FOREST : ROSE);
    doc.text(free ? "Free" : "Paid", W - M - 14, ry + 7.9, { align: "center" });
    if (/^https?:\/\//i.test(r.url)) doc.link(M, ry, INNER, 13.5, { url: r.url });
    ry += 15.5;
  });

  return doc.output("blob");
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
