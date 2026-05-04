"use client";

import { PDFArray, PDFDocument, PDFName, PDFString, StandardFonts, rgb } from "pdf-lib";

import { brand } from "@/lib/brand";
import type { PlannerPlan, SprintPlan } from "@/lib/types";

const PAGE = {
  height: 842,
  margin: 54,
  width: 595,
};

type PdfContext = {
  bodyFont: Awaited<ReturnType<PDFDocument["embedFont"]>>;
  cursorY: number;
  doc: PDFDocument;
  page: ReturnType<PDFDocument["addPage"]>;
  titleFont: Awaited<ReturnType<PDFDocument["embedFont"]>>;
};

function drawWrappedText(
  context: PdfContext,
  text: string,
  options?: { color?: ReturnType<typeof rgb>; indent?: number; size?: number },
) {
  const size = options?.size ?? 11.5;
  const indent = options?.indent ?? 0;
  const color = options?.color ?? rgb(0.21, 0.21, 0.24);
  const maxWidth = PAGE.width - PAGE.margin * 2 - indent;
  const words = text.split(/\s+/).filter(Boolean);
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    const width = context.bodyFont.widthOfTextAtSize(candidate, size);

    if (width > maxWidth && line) {
      ensurePageSpace(context, size + 8);
      context.page.drawText(line, {
        color,
        font: context.bodyFont,
        size,
        x: PAGE.margin + indent,
        y: context.cursorY,
      });
      context.cursorY -= size + 6;
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line) {
    ensurePageSpace(context, size + 8);
    context.page.drawText(line, {
      color,
      font: context.bodyFont,
      size,
      x: PAGE.margin + indent,
      y: context.cursorY,
    });
    context.cursorY -= size + 6;
  }
}

function ensurePageSpace(context: PdfContext, nextBlockHeight: number) {
  if (context.cursorY - nextBlockHeight > 70) {
    return;
  }

  addPage(context);
}

function addPage(context: PdfContext) {
  context.page = context.doc.addPage([PAGE.width, PAGE.height]);
  context.cursorY = PAGE.height - PAGE.margin;

  context.page.drawText(brand.name, {
    color: rgb(0.16, 0.29, 0.39),
    font: context.titleFont,
    size: 10,
    x: PAGE.margin,
    y: PAGE.height - 34,
  });
}

function drawHeading(context: PdfContext, text: string) {
  ensurePageSpace(context, 30);
  context.page.drawText(text, {
    color: rgb(0.09, 0.09, 0.1),
    font: context.titleFont,
    size: 20,
    x: PAGE.margin,
    y: context.cursorY,
  });
  context.cursorY -= 28;
}

function drawLabel(context: PdfContext, text: string) {
  ensurePageSpace(context, 18);
  context.page.drawText(text.toUpperCase(), {
    color: rgb(0.42, 0.4, 0.38),
    font: context.titleFont,
    size: 9,
    x: PAGE.margin,
    y: context.cursorY,
  });
  context.cursorY -= 16;
}

function drawDivider(context: PdfContext) {
  context.page.drawLine({
    color: rgb(0.88, 0.86, 0.84),
    end: { x: PAGE.width - PAGE.margin, y: context.cursorY },
    start: { x: PAGE.margin, y: context.cursorY },
    thickness: 1,
  });
  context.cursorY -= 18;
}

function addUriLink(
  page: ReturnType<PDFDocument["addPage"]>,
  url: string,
  rect: { x: number; y: number; width: number; height: number },
) {
  const context = page.doc.context;
  const annotations =
    page.node.Annots() ??
    (() => {
      const array = PDFArray.withContext(context);
      page.node.set(PDFName.of("Annots"), array);
      return array;
    })();

  const link = context.obj({
    A: {
      S: PDFName.of("URI"),
      URI: PDFString.of(url),
    },
    Border: [0, 0, 0],
    Rect: [rect.x, rect.y, rect.x + rect.width, rect.y + rect.height],
    Subtype: PDFName.of("Link"),
    Type: PDFName.of("Annot"),
  });

  const ref = context.register(link);
  annotations.push(ref);
}

function drawFooter(page: ReturnType<PDFDocument["addPage"]>, context: PdfContext) {
  const prefix = "Made with ";
  const prefixSize = 9;
  const brandSize = 9;
  const prefixWidth = context.bodyFont.widthOfTextAtSize(prefix, prefixSize);
  const brandWidth = context.titleFont.widthOfTextAtSize(brand.name, brandSize);
  const totalWidth = prefixWidth + brandWidth;
  const startX = (PAGE.width - totalWidth) / 2;
  const y = 28;

  page.drawText(prefix, {
    color: rgb(0.44, 0.41, 0.38),
    font: context.bodyFont,
    size: prefixSize,
    x: startX,
    y,
  });

  const brandX = startX + prefixWidth;

  page.drawText(brand.name, {
    color: rgb(0.16, 0.29, 0.39),
    font: context.titleFont,
    size: brandSize,
    x: brandX,
    y,
  });

  page.drawLine({
    color: rgb(0.16, 0.29, 0.39),
    end: { x: brandX + brandWidth, y: y - 1 },
    start: { x: brandX, y: y - 1 },
    thickness: 0.8,
  });

  addUriLink(page, brand.productUrl, {
    height: brandSize + 6,
    width: brandWidth,
    x: brandX,
    y: y - 2,
  });
}

async function createBaseDocument(title: string) {
  const doc = await PDFDocument.create();
  const titleFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const bodyFont = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([PAGE.width, PAGE.height]);

  const context: PdfContext = {
    bodyFont,
    cursorY: PAGE.height - PAGE.margin,
    doc,
    page,
    titleFont,
  };

  page.drawText(brand.name, {
    color: rgb(0.16, 0.29, 0.39),
    font: titleFont,
    size: 10,
    x: PAGE.margin,
    y: PAGE.height - 34,
  });

  drawHeading(context, title);
  return context;
}

async function downloadPdf(filename: string, bytes: Uint8Array) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function exportPlannerPdf(plan: PlannerPlan, subject: string) {
  const context = await createBaseDocument(`${subject || "Revision"} Plan`);

  drawLabel(context, "Overview");
  drawWrappedText(context, plan.overview);
  context.cursorY -= 8;

  drawLabel(context, "Strategy");
  drawWrappedText(context, plan.strategy);
  context.cursorY -= 8;
  drawDivider(context);

  drawLabel(context, "Sessions");
  for (const session of plan.sessions) {
    drawWrappedText(context, `${session.label} - ${session.focus}`, {
      color: rgb(0.12, 0.12, 0.13),
      size: 12,
    });
    drawWrappedText(context, session.task);
    drawWrappedText(context, `Checkpoint: ${session.checkpoint}`, {
      color: rgb(0.36, 0.35, 0.33),
      indent: 10,
      size: 10,
    });
    context.cursorY -= 8;
  }

  drawDivider(context);
  drawLabel(context, "Keep Doing This");
  for (const tip of plan.tips) {
    drawWrappedText(context, `- ${tip}`);
  }

  context.cursorY -= 8;
  drawLabel(context, "Watch For This");
  for (const tip of plan.watchouts) {
    drawWrappedText(context, `- ${tip}`);
  }

  for (const page of context.doc.getPages()) {
    drawFooter(page, context);
  }

  const bytes = await context.doc.save();
  await downloadPdf(`${(subject || "nerva-plan").toLowerCase().replace(/\s+/g, "-")}-plan.pdf`, bytes);
}

export async function exportSprintPdf(plan: SprintPlan, goal: string) {
  const context = await createBaseDocument("Study Sprint");

  drawLabel(context, "Headline");
  drawWrappedText(context, plan.headline);
  context.cursorY -= 8;

  drawLabel(context, "Coach Note");
  drawWrappedText(context, plan.coachNote);
  context.cursorY -= 8;
  drawDivider(context);

  drawLabel(context, "Sprint Stages");
  for (const stage of plan.stages) {
    drawWrappedText(context, `${stage.label} - ${stage.minutes} min`, {
      color: rgb(0.12, 0.12, 0.13),
      size: 12,
    });
    drawWrappedText(context, stage.instruction);
    context.cursorY -= 8;
  }

  drawDivider(context);
  drawLabel(context, "Win Condition");
  drawWrappedText(context, plan.winCondition);
  context.cursorY -= 8;

  drawLabel(context, "Reset Cue");
  drawWrappedText(context, plan.resetCue);
  context.cursorY -= 8;

  drawLabel(context, "Friction Guard");
  for (const tip of plan.frictionGuard) {
    drawWrappedText(context, `- ${tip}`);
  }

  if (goal.trim()) {
    context.cursorY -= 8;
    drawLabel(context, "Session Goal");
    drawWrappedText(context, goal);
  }

  for (const page of context.doc.getPages()) {
    drawFooter(page, context);
  }

  const bytes = await context.doc.save();
  await downloadPdf("nerva-sprint.pdf", bytes);
}
