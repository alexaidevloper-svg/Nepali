import {jsPDF} from 'jspdf';
import type {CalendarDay, Language, NumeralSystem} from '../types/calendar';
import {
  AD_MONTHS,
  BS_MONTHS,
  WEEKDAYS,
  formatNum,
  getAdSpanLabel,
} from './nepaliCalendar';

export async function downloadMonthCalendarPdf(params: {
  bsYear: number;
  bsMonth: number;
  grid: CalendarDay[];
  language: Language;
  numerals: NumeralSystem;
}): Promise<void> {
  const {bsYear, bsMonth, grid, language, numerals} = params;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 2100;
  const height = 1485; // A4 landscape proportion (297:210)
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const margin = 72;
  const contentWidth = width - margin * 2;

  // Crimson & Gold Masthead
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(margin, margin, contentWidth, 128);

  // Gold accent trim
  ctx.fillStyle = '#D97706';
  ctx.fillRect(margin, margin + 128, contentWidth, 8);

  const monthMeta = BS_MONTHS[bsMonth - 1];
  const bsTitle =
    language === 'ne'
      ? `${monthMeta.ne} ${formatNum(bsYear, numerals)} वि.सं.`
      : `${monthMeta.en} ${formatNum(bsYear, numerals)} BS`;
  const adSpan = getAdSpanLabel(grid, language, numerals);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 48px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(bsTitle, margin + 36, margin + 52);

  ctx.fillStyle = '#FDE68A';
  ctx.font = '500 24px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(adSpan, margin + 36, margin + 98);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 26px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    language === 'ne' ? 'नेपाली पात्रो' : 'Nepali Patro',
    width - margin - 36,
    margin + 64,
  );
  ctx.textAlign = 'left';

  // Weekday header row
  const tableTop = margin + 158;
  const colW = contentWidth / 7;
  const headerH = 54;

  ctx.fillStyle = '#F5F5F4';
  ctx.fillRect(margin, tableTop, contentWidth, headerH);
  ctx.strokeStyle = '#D6D3D1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(margin, tableTop, contentWidth, headerH);

  WEEKDAYS.forEach((wd, i) => {
    const x = margin + i * colW;
    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(x, tableTop);
      ctx.lineTo(x, tableTop + headerH);
      ctx.stroke();
    }
    ctx.fillStyle = i === 6 ? '#B91C1C' : '#292524';
    ctx.font = '700 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      language === 'ne' ? wd.ne : wd.en,
      x + colW / 2,
      tableTop + headerH / 2,
    );
  });
  ctx.textAlign = 'left';

  const rows = Math.ceil(grid.length / 7);
  const gridHeight = 840;
  const rowH = gridHeight / rows;
  const gridTop = tableTop + headerH;

  grid.forEach((cell, idx) => {
    const r = Math.floor(idx / 7);
    const c = idx % 7;
    const x = margin + c * colW;
    const y = gridTop + r * rowH;

    if (!cell.isCurrentMonth) {
      ctx.fillStyle = '#FAFAF9';
    } else if (cell.isToday) {
      ctx.fillStyle = '#FEF3C7';
    } else if (cell.isSaturday || cell.isPublicHoliday) {
      ctx.fillStyle = '#FEF2F2';
    } else {
      ctx.fillStyle = '#FFFFFF';
    }
    ctx.fillRect(x, y, colW, rowH);

    ctx.strokeStyle = '#E7E5E4';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, colW, rowH);

    const isRed = cell.isSaturday || cell.isPublicHoliday;
    const alpha = cell.isCurrentMonth ? 1 : 0.35;
    ctx.globalAlpha = alpha;

    // BS Day number
    ctx.fillStyle = isRed ? '#B91C1C' : '#1C1917';
    ctx.font = '700 40px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(formatNum(cell.bsDay, numerals), x + 16, y + 14);

    // AD Day number top-right
    const adMon = AD_MONTHS[cell.adMonth - 1];
    const adLabel =
      cell.adDay === 1
        ? `${language === 'ne' ? adMon.shortNe : adMon.shortEn} ${formatNum(cell.adDay, numerals)}`
        : formatNum(cell.adDay, numerals);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#78716C';
    ctx.font = '500 18px "JetBrains Mono", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(adLabel, x + colW - 14, y + 18);
    ctx.textAlign = 'left';

    // Tithi short label
    ctx.fillStyle = '#57534E';
    ctx.font = '500 16px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    const tithiStr =
      language === 'ne' ? cell.panchang.tithiNameNe : cell.panchang.tithiNameEn;
    ctx.fillText(tithiStr, x + 16, y + rowH - 32, colW - 32);

    // Primary festival label
    if (cell.events.length > 0) {
      const ev = cell.events[0];
      ctx.fillStyle = ev.isPublicHoliday ? '#991B1B' : '#B45309';
      ctx.font = '600 16px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      const evText = language === 'ne' ? ev.nameNe : ev.nameEn;
      ctx.fillText(evText, x + 16, y + 68, colW - 32);
    }

    ctx.globalAlpha = 1;
  });

  // Footer Festivals & Holidays summary for the month
  const legendTop = gridTop + gridHeight + 28;
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 22px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(
    language === 'ne'
      ? 'यस महिनाका प्रमुख चाडपर्व तथा बिदाहरू:'
      : 'Festivals & Public Holidays This Month:',
    margin,
    legendTop,
  );

  const monthEvents = grid
    .filter((d) => d.isCurrentMonth && d.events.length > 0)
    .flatMap((d) =>
      d.events.map((ev) => ({
        day: d.bsDay,
        adIso: d.adIso,
        ev,
      })),
    );

  if (monthEvents.length === 0) {
    ctx.fillStyle = '#78716C';
    ctx.font = '400 19px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      language === 'ne'
        ? 'यस महिनामा सूचीकृत प्रमुख चाडपर्व वा सार्वजनिक बिदा छैनन्।'
        : 'No major listed festivals or public holidays in this month.',
      margin,
      legendTop + 38,
    );
  } else {
    const maxItems = Math.min(monthEvents.length, 12);
    const colCount = 3;
    const itemW = contentWidth / colCount;
    for (let i = 0; i < maxItems; i++) {
      const item = monthEvents[i];
      const col = i % colCount;
      const row = Math.floor(i / colCount);
      const ix = margin + col * itemW;
      const iy = legendTop + 40 + row * 34;
      ctx.fillStyle = item.ev.isPublicHoliday ? '#B91C1C' : '#44403C';
      ctx.font = '600 18px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      const title = language === 'ne' ? item.ev.nameNe : item.ev.nameEn;
      const dayNum = formatNum(item.day, numerals);
      ctx.fillText(`${dayNum} — ${title}`, ix, iy, itemW - 24);
    }
  }

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });
  const imgData = canvas.toDataURL('image/png');
  pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
  const fileName = `Nepali-Patro-${bsYear}-${String(bsMonth).padStart(2, '0')}.pdf`;
  pdf.save(fileName);
}
