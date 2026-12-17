import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import { TASK_TYPE_LABELS } from "@/lib/pricing/catalog";
import { AggregateOptimizationReport } from "@/lib/pricing/types";

function formatUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: val >= 100 ? 0 : 2,
  }).format(val);
}

/**
 * Standard PDF Type1 fonts (Helvetica) support WinAnsi encoding only.
 * Normalize arrows/dashes/symbols so PDF generation never throws on Unicode glyphs.
 */
function toWinAnsiSafe(text: string): string {
  return text
    .replaceAll("→", "->")
    .replaceAll("−", "-")
    .replaceAll("—", "-")
    .replaceAll("–", "-")
    .replaceAll("≈", "~")
    .replaceAll("·", "|")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("’", "'")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = toWinAnsiSafe(text);
  const words = clean.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

export async function generateReportPdfBytes(
  report: AggregateOptimizationReport,
  publicId?: string | null
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 612; // US Letter
  const pageHeight = 792;
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  const palette = {
    bgHeader: rgb(0.035, 0.06, 0.11),
    cardBg: rgb(0.965, 0.975, 0.985),
    cardBorder: rgb(0.84, 0.87, 0.91),
    emerald: rgb(0.04, 0.56, 0.38),
    emeraldLightBg: rgb(0.91, 0.98, 0.95),
    orange: rgb(0.82, 0.34, 0.08),
    cyan: rgb(0.05, 0.45, 0.62),
    textDark: rgb(0.08, 0.11, 0.16),
    textMuted: rgb(0.38, 0.44, 0.53),
    white: rgb(1, 1, 1),
  };

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let cursorY = pageHeight;

  const addFooter = (p: PDFPage, pageNum: number) => {
    p.drawLine({
      start: { x: margin, y: 36 },
      end: { x: pageWidth - margin, y: 36 },
      thickness: 0.75,
      color: palette.cardBorder,
    });
    p.drawText(
      toWinAnsiSafe(
        `TokenPilot by Meterline | Pricing verified ${report.generatedAt} | Email & company omitted from report exports`
      ),
      {
        x: margin,
        y: 22,
        size: 8,
        font: fontRegular,
        color: palette.textMuted,
      }
    );
    p.drawText(`Page ${pageNum}`, {
      x: pageWidth - margin - 32,
      y: 22,
      size: 8,
      font: fontRegular,
      color: palette.textMuted,
    });
  };

  let pageNumber = 1;
  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < 56) {
      addFooter(page, pageNumber);
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      pageNumber += 1;
      cursorY = pageHeight - margin;
    }
  };

  // Top dark header banner
  const headerHeight = 90;
  page.drawRectangle({
    x: 0,
    y: pageHeight - headerHeight,
    width: pageWidth,
    height: headerHeight,
    color: palette.bgHeader,
  });

  page.drawText("TokenPilot | LLM Cost Optimization Report", {
    x: margin,
    y: pageHeight - 36,
    size: 18,
    font: fontBold,
    color: palette.white,
  });

  const subtitle = publicId
    ? `Public Report #${publicId} | Deterministic 5-Lever FinOps Analysis`
    : "Deterministic 5-Lever FinOps Analysis (Zero Double-Counting)";
  page.drawText(toWinAnsiSafe(subtitle), {
    x: margin,
    y: pageHeight - 56,
    size: 10,
    font: fontRegular,
    color: rgb(0.65, 0.85, 0.78),
  });

  page.drawText(`Generated: ${new Date().toISOString().slice(0, 10)}`, {
    x: pageWidth - margin - 115,
    y: pageHeight - 36,
    size: 9,
    font: fontRegular,
    color: rgb(0.75, 0.8, 0.88),
  });

  cursorY = pageHeight - headerHeight - 24;

  // 4 Headline Metric Cards
  const cardGap = 10;
  const cardW = (contentWidth - cardGap * 3) / 4;
  const cardH = 68;
  const kpis = [
    {
      label: "CURRENT / MO",
      value: formatUsd(report.currentMonthlySpend),
      sub: `${report.lines.length} workload(s)`,
      color: palette.orange,
      bg: palette.cardBg,
    },
    {
      label: "OPTIMIZED / MO",
      value: formatUsd(report.optimizedMonthlySpend),
      sub: `Self-serve: ${formatUsd(report.selfServeOptimizedSpend)}`,
      color: palette.cyan,
      bg: palette.cardBg,
    },
    {
      label: "MONTHLY SAVINGS",
      value: formatUsd(report.monthlySavings),
      sub: `${report.savingsPercentage}% reduction`,
      color: palette.emerald,
      bg: palette.emeraldLightBg,
    },
    {
      label: "ANNUAL SAVINGS",
      value: formatUsd(report.annualSavings),
      sub: "Incl. Meterline 20%",
      color: palette.emerald,
      bg: palette.emeraldLightBg,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (cardW + cardGap);
    page.drawRectangle({
      x,
      y: cursorY - cardH,
      width: cardW,
      height: cardH,
      color: kpi.bg,
      borderColor: palette.cardBorder,
      borderWidth: 1,
    });
    page.drawText(kpi.label, {
      x: x + 10,
      y: cursorY - 16,
      size: 7.5,
      font: fontBold,
      color: palette.textMuted,
    });
    page.drawText(toWinAnsiSafe(kpi.value), {
      x: x + 10,
      y: cursorY - 38,
      size: 16,
      font: fontBold,
      color: kpi.color,
    });
    page.drawText(toWinAnsiSafe(kpi.sub), {
      x: x + 10,
      y: cursorY - 56,
      size: 8,
      font: fontRegular,
      color: palette.textMuted,
    });
  });

  cursorY -= cardH + 24;

  // Savings Contribution Table
  page.drawText("Optimization Lever Breakdown (Zero Double-Counting)", {
    x: margin,
    y: cursorY,
    size: 12,
    font: fontBold,
    color: palette.textDark,
  });
  cursorY -= 16;

  const totalSaved = Math.max(report.monthlySavings, 0.01);
  const levers = [
    {
      name: "1. Quality-Matched Model Switch",
      amount: report.leverBreakdown.downgrade,
    },
    {
      name: "2. Prompt Caching (Repeated Prefix)",
      amount: report.leverBreakdown.caching,
    },
    {
      name: "3. 24h Async Batch API",
      amount: report.leverBreakdown.batch,
    },
    {
      name: "4. Intelligent Real-Time Routing",
      amount: report.leverBreakdown.routing,
    },
    {
      name: "5. Meterline Committed Capacity (20%)",
      amount: report.leverBreakdown.meterline,
    },
  ];

  const rowH = 20;
  levers.forEach((lever, idx) => {
    ensureSpace(rowH + 6);
    const yTop = cursorY;
    page.drawRectangle({
      x: margin,
      y: yTop - rowH,
      width: contentWidth,
      height: rowH,
      color: idx % 2 === 0 ? palette.cardBg : palette.white,
      borderColor: palette.cardBorder,
      borderWidth: 0.5,
    });
    page.drawText(toWinAnsiSafe(lever.name), {
      x: margin + 10,
      y: yTop - 13.5,
      size: 9,
      font: fontRegular,
      color: palette.textDark,
    });
    const pct =
      report.monthlySavings > 0
        ? Math.round((lever.amount / totalSaved) * 100)
        : 0;
    const rightVal = `${formatUsd(lever.amount)} / mo (${pct}%)`;
    const valW = fontBold.widthOfTextAtSize(rightVal, 9);
    page.drawText(toWinAnsiSafe(rightVal), {
      x: pageWidth - margin - valW - 10,
      y: yTop - 13.5,
      size: 9,
      font: fontBold,
      color: lever.amount > 0 ? palette.emerald : palette.textMuted,
    });
    cursorY -= rowH;
  });

  cursorY -= 22;

  // Per-Workload Action Plan
  ensureSpace(40);
  page.drawText("Workload-by-Workload Action Plan", {
    x: margin,
    y: cursorY,
    size: 12,
    font: fontBold,
    color: palette.textDark,
  });
  cursorY -= 14;

  for (const line of report.lines) {
    const reasonLines = wrapText(line.reason, fontRegular, 9, contentWidth - 20);
    const altsToShow = line.topAlternatives.slice(0, 3);
    const blockHeight = 56 + reasonLines.length * 12 + altsToShow.length * 14 + 16;

    ensureSpace(blockHeight);

    const boxTop = cursorY;
    page.drawRectangle({
      x: margin,
      y: boxTop - blockHeight,
      width: contentWidth,
      height: blockHeight,
      color: palette.white,
      borderColor: palette.cardBorder,
      borderWidth: 1,
    });

    // Sub-header strip
    page.drawRectangle({
      x: margin,
      y: boxTop - 26,
      width: contentWidth,
      height: 26,
      color: palette.cardBg,
      borderColor: palette.cardBorder,
      borderWidth: 0.75,
    });

    const taskLabel = TASK_TYPE_LABELS[line.taskType].label;
    page.drawText(
      toWinAnsiSafe(
        `${line.lineName} (${taskLabel} | ${line.monthlyRequests.toLocaleString()} req/mo)`
      ),
      {
        x: margin + 10,
        y: boxTop - 17,
        size: 10,
        font: fontBold,
        color: palette.textDark,
      }
    );

    const saveTag = `Save ${formatUsd(line.totalMonthlySavings)}/mo (${line.savingsPercentage}%)`;
    const saveW = fontBold.widthOfTextAtSize(saveTag, 9.5);
    page.drawText(toWinAnsiSafe(saveTag), {
      x: pageWidth - margin - saveW - 10,
      y: boxTop - 17,
      size: 9.5,
      font: fontBold,
      color: palette.emerald,
    });

    let innerY = boxTop - 42;
    page.drawText(
      toWinAnsiSafe(
        `Recommended Switch: ${line.currentModel.name} (${formatUsd(
          line.currentMonthlyCost
        )}/mo) -> ${line.recommendedModel.name} (${formatUsd(
          line.optimizedWithMeterlineCost
        )}/mo)`
      ),
      {
        x: margin + 10,
        y: innerY,
        size: 9.5,
        font: fontBold,
        color: palette.cyan,
      }
    );
    innerY -= 15;

    for (const rLine of reasonLines) {
      page.drawText(rLine, {
        x: margin + 10,
        y: innerY,
        size: 9,
        font: fontRegular,
        color: palette.textDark,
      });
      innerY -= 12;
    }

    innerY -= 4;
    page.drawText("Top 3 Quality-Matched Options (List Pricing):", {
      x: margin + 10,
      y: innerY,
      size: 8.5,
      font: fontBold,
      color: palette.textMuted,
    });
    innerY -= 13;

    for (const alt of altsToShow) {
      const marker = alt.isRecommended ? "[REC] " : alt.isCurrent ? "[CUR] " : "- ";
      const lineTxt = `${marker}${alt.model.name} (${alt.model.providerLabel}): ${formatUsd(
        alt.monthlyCost
      )}/mo | Tier: ${alt.taskCapability}`;
      page.drawText(toWinAnsiSafe(lineTxt), {
        x: margin + 14,
        y: innerY,
        size: 8.5,
        font: alt.isRecommended ? fontBold : fontRegular,
        color: alt.isRecommended ? palette.emerald : palette.textDark,
      });
      innerY -= 13;
    }

    cursorY -= blockHeight + 12;
  }

  addFooter(page, pageNumber);
  return pdfDoc.save();
}
