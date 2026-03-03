import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import type { TradeSummary } from "../models/trade.js";

// ─── Excel Export ──────────────────────────────────────────

export async function generateExcel(data: TradeSummary): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Trade Log";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("All Trades");

  sheet.columns = [
    { header: "Date", key: "date", width: 14 },
    { header: "Instrument", key: "instrument", width: 16 },
    { header: "P&L", key: "pnl", width: 14 },
    { header: "Notes", key: "notes", width: 40 },
  ];

  // Style header row
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF3F4F6" },
  };

  // Trade rows
  for (const trade of data.trades) {
    const row = sheet.addRow({
      date: trade.date,
      instrument: trade.instrument,
      pnl: trade.pnl,
      notes: trade.notes ?? "",
    });

    const pnlCell = row.getCell("pnl");
    pnlCell.numFmt = "+#,##0.00;-#,##0.00;0";
    if (trade.pnl > 0) {
      pnlCell.font = { color: { argb: "FF16A34A" } };
    } else if (trade.pnl < 0) {
      pnlCell.font = { color: { argb: "FFDC2626" } };
    }
  }

  // Summary row
  sheet.addRow([]);
  const totalRow = sheet.addRow({
    date: "",
    instrument: "TOTAL",
    pnl: data.total,
    notes: `${data.trades.length} trades`,
  });
  totalRow.font = { bold: true };
  const totalPnlCell = totalRow.getCell("pnl");
  totalPnlCell.numFmt = "+#,##0.00;-#,##0.00;0";
  if (data.total > 0) {
    totalPnlCell.font = { bold: true, color: { argb: "FF16A34A" } };
  } else if (data.total < 0) {
    totalPnlCell.font = { bold: true, color: { argb: "FFDC2626" } };
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

// ─── PDF Export ────────────────────────────────────────────

export function generatePdf(data: TradeSummary): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Title
    doc.fontSize(20).text("Trade Log", { align: "center" });
    doc.moveDown(0.5);

    // Summary
    const sign = data.total >= 0 ? "+" : "";
    doc
      .fontSize(12)
      .text(
        `Total P&L: ${sign}${data.total.toFixed(2)}  |  ${data.trades.length} trades`,
        { align: "center" }
      );
    doc.moveDown(1);

    // Table columns
    const colX = [50, 140, 260, 340];
    const colW = [90, 120, 80, 205];
    const rowH = 20;

    // Header
    doc.fontSize(10).font("Helvetica-Bold");
    const y0 = doc.y;
    ["Date", "Instrument", "P&L", "Notes"].forEach((h, i) => {
      doc.text(h, colX[i], y0, { width: colW[i] });
    });
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke();
    doc.y += 6;

    // Rows
    doc.font("Helvetica").fontSize(9);
    for (const trade of data.trades) {
      if (doc.y > 750) {
        doc.addPage();
      }

      const y = doc.y;
      doc.fillColor("#111827");
      doc.text(trade.date, colX[0], y, { width: colW[0] });
      doc.text(trade.instrument, colX[1], y, { width: colW[1] });

      // P&L with color
      const pnlStr = (trade.pnl >= 0 ? "+" : "") + trade.pnl.toFixed(2);
      if (trade.pnl > 0) doc.fillColor("#16a34a");
      else if (trade.pnl < 0) doc.fillColor("#dc2626");
      else doc.fillColor("#6b7280");
      doc.text(pnlStr, colX[2], y, { width: colW[2] });
      doc.fillColor("#111827");

      doc.text(trade.notes ?? "—", colX[3], y, { width: colW[3] });
      doc.y = y + rowH;
    }

    // Total row
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.3);
    doc.font("Helvetica-Bold").fontSize(10);
    const ty = doc.y;
    doc.text("TOTAL", colX[1], ty, { width: colW[1] });
    const totalStr = (data.total >= 0 ? "+" : "") + data.total.toFixed(2);
    if (data.total > 0) doc.fillColor("#16a34a");
    else if (data.total < 0) doc.fillColor("#dc2626");
    doc.text(totalStr, colX[2], ty, { width: colW[2] });

    doc.end();
  });
}
