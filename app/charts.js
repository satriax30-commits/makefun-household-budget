// charts.js — charts drawn by hand on canvas, no library.
// drawDonut renders spending by category; drawMonthBars renders the
// three-month income-vs-spending comparison. Both read plain data.

import { CATEGORIES } from './data.js';

export function drawDonut(canvas, entries) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const total = entries.reduce((s, e) => s + e.amount, 0);
  if (!total) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', width / 2, height / 2);
    return;
  }
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const entry of entries) {
    const slice = (entry.amount / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = entry.color;
    ctx.fill();
    angle += slice;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#1e5c46';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 16);
}

export function drawMonthBars(canvas, months) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending))) * 1.1;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 14;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const groupW = plotW / months.length;
  const barW = Math.min(34, groupW / 3);
  ctx.strokeStyle = '#d8d2c4';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i += 1) {
    const value = (max / 4) * i;
    const y = padTop + plotH - (plotH * value) / max;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value).toLocaleString('en-US'), padLeft - 6, y + 4);
  }
  months.forEach((m, gi) => {
    const gx = padLeft + gi * groupW + groupW / 2;
    const incomeH = (m.income / max) * plotH;
    const spendH = (m.spending / max) * plotH;
    ctx.fillStyle = '#1e5c46';
    ctx.fillRect(gx - barW - 3, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c96f3f';
    ctx.fillRect(gx + 3, padTop + plotH - spendH, barW, spendH);
    ctx.fillStyle = '#374151';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.month.replace(' 2026', ''), gx, height - 10);
    ctx.fillStyle = '#1e5c46';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('$' + Math.round(m.income).toLocaleString('en-US'), gx - barW / 2 - 3, padTop + plotH - incomeH - 5);
    ctx.fillStyle = '#c96f3f';
    ctx.fillText('$' + Math.round(m.spending).toLocaleString('en-US'), gx + barW / 2 + 3, padTop + plotH - spendH - 5);
  });
}

export function categoryColorOf(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#6b7280';
}
