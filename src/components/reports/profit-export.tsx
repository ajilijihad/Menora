"use client";

import { useState } from "react";

export type ProfitPdfPayload = {
  locale: "en" | "ar" | "fr";
  businessName: string;
  logoUrl: string | null;
  title: string;
  periodLabel: string;
  generatedLabel: string;
  fileName: string;
  cards: { label: string; value: string; tone?: "profit" | "loss" }[];
  comparisons: { label: string; change: string; direction: "up" | "down" | "flat" }[];
  comparisonTitle: string;
  chartTitle: string;
  tableTitle: string;
  headers: string[];
  months: {
    cells: string[];
    sales: number;
    expenses: number;
    profit: number;
    shortLabel: string;
  }[];
  breakdownTitle: string;
  breakdown: { label: string; value: string; amount: number; color: string }[];
  footer: string;
  salesLabel: string;
  expensesLabel: string;
  profitLabel: string;
};

export function ProfitExport({
  excelHref,
  excelLabel,
  pdfLabel,
  preparingLabel,
  failedLabel,
  payload,
}: {
  excelHref: string;
  excelLabel: string;
  pdfLabel: string;
  preparingLabel: string;
  failedLabel: string;
  payload: ProfitPdfPayload;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function downloadPdf() {
    setBusy(true);
    setError(false);
    try {
      const blob = await buildProfitPdf(payload);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = payload.fileName;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
      <a
        href={excelHref}
        download
        className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-line px-5 sm:flex-none text-sm font-medium hover:bg-surface-muted"
      >
        {excelLabel}
      </a>
      <button
        type="button"
        onClick={downloadPdf}
        disabled={busy}
        className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-brand px-5 sm:flex-none text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
      >
        {busy ? preparingLabel : pdfLabel}
      </button>
      {error ? <p className="text-sm text-red-600">{failedLabel}</p> : null}
    </div>
  );
}

async function buildProfitPdf(payload: ProfitPdfPayload): Promise<Blob> {
  await document.fonts.ready;
  const logo = payload.logoUrl ? await loadLogo(payload.logoUrl) : null;
  const pages = drawPages(payload, logo);
  const bytes = pdfFromJpegs(pages);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: "application/pdf" });
}

function loadLogo(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

function drawPages(payload: ProfitPdfPayload, logo: HTMLImageElement | null): { width: number; height: number; bytes: Uint8Array }[] {
  const width = 1240;
  const height = 1754;
  const rtl = payload.locale === "ar";
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  const rowsPerPage = 14;
  const chunks: ProfitPdfPayload["months"][] = [];
  for (let index = 0; index < payload.months.length; index += rowsPerPage) {
    chunks.push(payload.months.slice(index, index + rowsPerPage));
  }
  if (chunks.length === 0) chunks.push([]);

  return chunks.map((rows, pageIndex) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#FFF7F2";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#1C1613";
    ctx.fillRect(0, 0, width, 210);
    ctx.fillStyle = "#FF5A24";
    ctx.fillRect(0, 210, width, 10);

    if (logo) {
      drawLogo(ctx, logo, rtl ? width - 168 : 56, 46, 112);
    } else {
      ctx.fillStyle = "#FF5A24";
      roundRect(ctx, rtl ? width - 168 : 56, 46, 112, 112, 24);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 48px ${family}`;
      ctx.textAlign = "center";
      ctx.fillText(payload.businessName.slice(0, 1), (rtl ? width - 168 : 56) + 56, 118);
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = rtl ? "right" : "left";
    ctx.font = `700 42px ${family}`;
    ctx.fillText(payload.title, rtl ? width - 196 : 196, 92, 820);
    ctx.font = `500 26px ${family}`;
    ctx.fillStyle = "#F3D2C4";
    ctx.fillText(payload.businessName, rtl ? width - 196 : 196, 136, 820);
    ctx.font = `400 22px ${family}`;
    ctx.fillText(`${payload.periodLabel}  ·  ${payload.generatedLabel}`, rtl ? width - 196 : 196, 172, 820);

    let y = 250;
    if (pageIndex === 0) {
      y = drawCards(ctx, payload, family, rtl, y);
      y = drawComparisons(ctx, payload, family, rtl, y + 18);
      y = drawChart(ctx, payload, family, rtl, y + 24);
      y = drawBreakdown(ctx, payload, family, rtl, y + 18);
    }

    drawTable(ctx, payload, rows, family, rtl, y + 12);

    ctx.fillStyle = "#8A7B72";
    ctx.font = `400 18px ${family}`;
    ctx.textAlign = "center";
    ctx.fillText(payload.footer, width / 2, height - 36);
    ctx.fillText(String(pageIndex + 1), width / 2, height - 64);

    return jpegFromCanvas(canvas);
  });
}

function drawLogo(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, x: number, y: number, size: number) {
  ctx.save();
  roundRect(ctx, x, y, size, size, 24);
  ctx.clip();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x, y, size, size);
  const scale = Math.min(size / logo.width, size / logo.height);
  const drawW = logo.width * scale;
  const drawH = logo.height * scale;
  ctx.drawImage(logo, x + (size - drawW) / 2, y + (size - drawH) / 2, drawW, drawH);
  ctx.restore();
}

function drawCards(
  ctx: CanvasRenderingContext2D,
  payload: ProfitPdfPayload,
  family: string,
  rtl: boolean,
  startY: number,
): number {
  const gap = 16;
  const cardW = (1240 - 112 - gap * 2) / 3;
  const cardH = 108;
  payload.cards.forEach((card, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const visualCol = rtl ? 2 - col : col;
    const x = 56 + visualCol * (cardW + gap);
    const y = startY + row * (cardH + gap);
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, x, y, cardW, cardH, 22);
    ctx.fill();
    ctx.fillStyle = "#8A7B72";
    ctx.font = `500 20px ${family}`;
    ctx.textAlign = rtl ? "right" : "left";
    ctx.fillText(card.label, rtl ? x + cardW - 22 : x + 22, y + 38, cardW - 44);
    ctx.fillStyle = card.tone === "loss" ? "#B91C1C" : card.tone === "profit" ? "#15803D" : "#1C1613";
    ctx.font = `700 28px ${family}`;
    ctx.fillText(card.value, rtl ? x + cardW - 22 : x + 22, y + 78, cardW - 44);
  });
  return startY + Math.ceil(payload.cards.length / 3) * (cardH + gap);
}

function drawComparisons(
  ctx: CanvasRenderingContext2D,
  payload: ProfitPdfPayload,
  family: string,
  rtl: boolean,
  startY: number,
): number {
  ctx.fillStyle = "#1C1613";
  ctx.font = `700 26px ${family}`;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.fillText(payload.comparisonTitle, rtl ? 1184 : 56, startY + 28);
  const y = startY + 48;
  const gap = 12;
  const width = (1240 - 112 - gap * (payload.comparisons.length - 1)) / Math.max(payload.comparisons.length, 1);
  payload.comparisons.forEach((item, index) => {
    const visual = rtl ? payload.comparisons.length - 1 - index : index;
    const x = 56 + visual * (width + gap);
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, x, y, width, 92, 18);
    ctx.fill();
    ctx.fillStyle = "#8A7B72";
    ctx.font = `500 18px ${family}`;
    ctx.textAlign = rtl ? "right" : "left";
    ctx.fillText(item.label, rtl ? x + width - 16 : x + 16, y + 32, width - 32);
    ctx.fillStyle = item.direction === "up" ? "#15803D" : item.direction === "down" ? "#B91C1C" : "#1C1613";
    ctx.font = `700 22px ${family}`;
    ctx.fillText(item.change, rtl ? x + width - 16 : x + 16, y + 66, width - 32);
  });
  return y + 92;
}

function drawChart(
  ctx: CanvasRenderingContext2D,
  payload: ProfitPdfPayload,
  family: string,
  rtl: boolean,
  startY: number,
): number {
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 56, startY, 1128, 280, 22);
  ctx.fill();
  ctx.fillStyle = "#1C1613";
  ctx.font = `700 24px ${family}`;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.fillText(payload.chartTitle, rtl ? 1160 : 80, startY + 38);

  const months = payload.months.slice(0, 12);
  const plotX = 90;
  const plotY = startY + 64;
  const plotW = 1060;
  const plotH = 170;
  const values = months.flatMap((month) => [month.sales, month.expenses, month.profit, 0]);
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const span = max - min || 1;
  const yAt = (value: number) => plotY + ((max - value) / span) * plotH;
  const group = plotW / Math.max(months.length, 1);
  const zero = yAt(0);
  ctx.strokeStyle = "#E7DDD6";
  ctx.beginPath();
  ctx.moveTo(plotX, zero);
  ctx.lineTo(plotX + plotW, zero);
  ctx.stroke();

  months.forEach((month, index) => {
    const x = plotX + index * group + group / 2;
    drawBar(ctx, x - 16, month.sales, yAt, 10, "#FF5A24");
    drawBar(ctx, x - 4, month.expenses, yAt, 10, "#8B5CF6");
    drawBar(ctx, x + 8, month.profit, yAt, 10, month.profit < 0 ? "#DC2626" : "#0F9F6E");
    ctx.fillStyle = "#8A7B72";
    ctx.font = `400 14px ${family}`;
    ctx.textAlign = "center";
    ctx.fillText(month.shortLabel, x, plotY + plotH + 22, group - 4);
  });
  return startY + 280;
}

function drawBreakdown(
  ctx: CanvasRenderingContext2D,
  payload: ProfitPdfPayload,
  family: string,
  rtl: boolean,
  startY: number,
): number {
  ctx.fillStyle = "#1C1613";
  ctx.font = `700 24px ${family}`;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.fillText(payload.breakdownTitle, rtl ? 1184 : 56, startY + 24);
  const total = payload.breakdown.reduce((sum, slice) => sum + Math.max(0, slice.amount), 0);
  const barY = startY + 42;
  let x = rtl ? 1184 : 56;
  payload.breakdown.forEach((slice) => {
    const width = total > 0 ? Math.max(0, slice.amount) / total * 1128 : 0;
    ctx.fillStyle = slice.color;
    if (rtl) {
      ctx.fillRect(x - width, barY, width, 16);
      x -= width;
    } else {
      ctx.fillRect(x, barY, width, 16);
      x += width;
    }
  });
  payload.breakdown.forEach((slice, index) => {
    const col = index % 3;
    const visual = rtl ? 2 - col : col;
    const left = 56 + visual * 376;
    ctx.fillStyle = slice.color;
    ctx.beginPath();
    ctx.arc(rtl ? left + 350 : left + 8, barY + 48, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1C1613";
    ctx.font = `500 18px ${family}`;
    ctx.textAlign = rtl ? "right" : "left";
    ctx.fillText(`${slice.label}: ${slice.value}`, rtl ? left + 336 : left + 24, barY + 54, 320);
  });
  return barY + 78;
}

function drawTable(
  ctx: CanvasRenderingContext2D,
  payload: ProfitPdfPayload,
  rows: ProfitPdfPayload["months"],
  family: string,
  rtl: boolean,
  startY: number,
) {
  ctx.fillStyle = "#1C1613";
  ctx.font = `700 24px ${family}`;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.fillText(payload.tableTitle, rtl ? 1184 : 56, startY + 24);

  const headers = rtl ? [...payload.headers].reverse() : payload.headers;
  const colW = 1128 / headers.length;
  let y = startY + 44;
  ctx.fillStyle = "#1C1613";
  roundRect(ctx, 56, y, 1128, 42, 12);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `600 16px ${family}`;
  headers.forEach((header, index) => {
    const x = 56 + index * colW + colW / 2;
    ctx.textAlign = "center";
    ctx.fillText(header, x, y + 27, colW - 8);
  });
  y += 42;

  rows.forEach((row, rowIndex) => {
    const cells = rtl ? [...row.cells].reverse() : row.cells;
    ctx.fillStyle = rowIndex % 2 === 0 ? "#FFFFFF" : "#F8EFE9";
    ctx.fillRect(56, y, 1128, 40);
    ctx.fillStyle = "#1C1613";
    ctx.font = `500 16px ${family}`;
    cells.forEach((cell, index) => {
      ctx.textAlign = "center";
      ctx.fillText(cell, 56 + index * colW + colW / 2, y + 26, colW - 8);
    });
    y += 40;
  });
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  value: number,
  yAt: (value: number) => number,
  width: number,
  color: string,
) {
  const top = Math.min(yAt(value), yAt(0));
  const height = Math.max(2, Math.abs(yAt(value) - yAt(0)));
  ctx.fillStyle = color;
  ctx.fillRect(x, top, width, height);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function jpegFromCanvas(canvas: HTMLCanvasElement): { width: number; height: number; bytes: Uint8Array } {
  const data = canvas.toDataURL("image/jpeg", 0.9);
  const binary = atob(data.split(",")[1] ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return { width: canvas.width, height: canvas.height, bytes };
}

function pdfFromJpegs(pages: { width: number; height: number; bytes: Uint8Array }[]): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;

  function push(part: Uint8Array | string) {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  }

  function startObject(id: number) {
    offsets[id] = length;
  }

  push("%PDF-1.4\n");
  const pageIds: number[] = [];
  let nextId = 3;
  const objects: { id: number; write: () => void }[] = [];

  pages.forEach((page, index) => {
    const imageId = nextId;
    const contentId = nextId + 1;
    const pageId = nextId + 2;
    nextId += 3;
    pageIds.push(pageId);
    const content = `q 595.28 0 0 841.89 0 0 cm /Im${index} Do Q`;
    objects.push({
      id: imageId,
      write: () => {
        startObject(imageId);
        push(`${imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\nstream\n`);
        push(page.bytes);
        push("\nendstream\nendobj\n");
      },
    });
    objects.push({
      id: contentId,
      write: () => {
        startObject(contentId);
        push(`${contentId} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
      },
    });
    objects.push({
      id: pageId,
      write: () => {
        startObject(pageId);
        push(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${index} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`);
      },
    });
  });

  startObject(1);
  push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  startObject(2);
  push(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>\nendobj\n`);
  for (const object of objects) object.write();

  const xref = length;
  const maxId = nextId - 1;
  let table = `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxId; id += 1) {
    table += `${String(offsets[id] ?? 0).padStart(10, "0")} 00000 n \n`;
  }
  push(table);
  push(`trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);

  const out = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}
