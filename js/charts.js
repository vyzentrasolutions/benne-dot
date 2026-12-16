/** SVG charts for Books. No library, so the till still works offline. */
const Charts = (() => {
  const PAY = [
    { key: 'cash', label: 'Cash', color: '#3C2416' },
    { key: 'upi', label: 'UPI', color: '#F4A04A' },
    { key: 'card', label: 'Card', color: '#C4530A' }
  ];
  const CAT_COLOR = {
    Purchase: '#3C2416',
    Rent: '#F4A04A',
    Salaries: '#E36A12',
    Utilities: '#E8A06A',
    Maintenance: '#C4530A',
    Miscellaneous: '#F0C49A'
  };

  function shift(ymd, days) {
    const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() + days);
    return U.today(dt);
  }

  function monthDays(ym) {
    const [y, m] = String(ym || '').split('-').map(Number);
    if (!y || !m) return [];
    const n = new Date(y, m, 0).getDate();
    const out = [];
    for (let d = 1; d <= n; d++) {
      out.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return out;
  }

  function shortDate(ymd) {
    return U.fmtDate(ymd).replace(/^0/, '').replace(/ \d{4}$/, '');
  }

  /** Shares that add up to 100. */
  function percents(values) {
    const total = values.reduce((s, v) => s + v, 0);
    if (total <= 0) return values.map(() => 0);
    const raw = values.map(v => (v / total) * 100);
    const floors = raw.map(v => Math.floor(v));
    let left = 100 - floors.reduce((s, v) => s + v, 0);
    const order = raw.map((v, i) => ({ i, frac: v - floors[i] })).sort((a, b) => b.frac - a.frac);
    for (let k = 0; k < order.length && left > 0; k += 1, left -= 1) floors[order[k].i] += 1;
    return floors;
  }

  /** Arc from 12 o'clock, clockwise. A full turn is drawn by the caller as a circle. */
  function arc(cx, cy, r, a0, a1) {
    const pt = a => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }

  function donut(segments, centerValue, centerLabel) {
    const rows = segments.map(s => ({ ...s, value: Math.max(0, Number(s.value) || 0) }));
    const total = rows.reduce((s, r) => s + r.value, 0);
    const parts = rows.filter(r => r.value > 0);
    let angle = 0;
    const slices = parts.length === 1
      ? `<circle cx="60" cy="60" r="42" fill="none" stroke="${parts[0].color}" stroke-width="14"/>`
      : parts.map(seg => {
        const sweep = (seg.value / total) * Math.PI * 2;
        const gap = sweep > 0.45 ? 0.08 : 0;
        const d = arc(60, 60, 42, angle + gap, angle + sweep - gap);
        angle += sweep;
        return `<path d="${d}" fill="none" stroke="${seg.color}" stroke-width="14" stroke-linecap="${gap ? 'round' : 'butt'}"/>`;
      }).join('');
    const track = `<circle cx="60" cy="60" r="42" fill="none" stroke="#F0E0D2" stroke-width="14"/>`;
    const pct = percents(rows.map(r => r.value));
    const legend = rows.map((r, i) => `
      <li>
        <i style="background:${r.color}"></i>
        <span>${U.esc(r.label)}</span>
        ${total > 0 ? `<em>${pct[i]}%</em>` : ''}
        <strong>${U.inr(r.value)}</strong>
      </li>`).join('');
    return `
      <div class="viz-donut-wrap">
        <div class="viz-donut">
          <svg viewBox="0 0 120 120" role="img" aria-label="${U.esc(centerLabel)} ${U.esc(centerValue)}">
            ${track}${total > 0 ? slices : ''}
          </svg>
          <div class="viz-donut-mid">
            <div class="viz-donut-val">${U.esc(centerValue)}</div>
            <div class="viz-donut-lbl">${U.esc(centerLabel)}</div>
          </div>
        </div>
        <ul class="viz-legend">${legend}</ul>
      </div>`;
  }

  function smooth(pts, top, bottom) {
    const clamp = v => Math.max(top, Math.min(bottom, v));
    if (!pts.length) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = clamp(p1.y + (p2.y - p0.y) / 6);
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = clamp(p2.y - (p3.y - p1.y) / 6);
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  /**
   * series: [{ label, value }]
   * opts.accent is the index to mark (the day on screen).
   * opts.compact draws a shorter line for a month of expenses.
   */
  function area(series, opts = {}) {
    if (!series.length) return '';
    const compact = !!opts.compact;
    const w = 560;
    const h = compact ? 96 : 150;
    const padL = 8;
    const padR = 12;
    const padT = compact ? 12 : 18;
    const padB = 8;
    const peak = Math.max(0, ...series.map(s => Number(s.value) || 0));
    const max = peak > 0 ? peak : 1;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const floor = padT + innerH;
    const pts = series.map((s, i) => ({
      x: padL + (series.length <= 1 ? innerW / 2 : (i / (series.length - 1)) * innerW),
      y: padT + innerH - ((Number(s.value) || 0) / max) * innerH,
      label: s.label,
      value: Number(s.value) || 0
    }));
    const line = smooth(pts, padT, floor);
    const shape = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${floor} L ${pts[0].x.toFixed(1)} ${floor} Z`;
    const gid = 'viz-fill-' + (opts.id || 'a');
    const accent = opts.accent == null ? (compact ? -1 : pts.length - 1) : opts.accent;
    const peakAt = pts.reduce((best, p, i) => (p.value > pts[best].value ? i : best), 0);
    const midY = padT + innerH / 2;
    const grid = peak > 0 ? `<line x1="${padL}" y1="${midY}" x2="${w - padR}" y2="${midY}" stroke="#F0E0D2" stroke-dasharray="3 5"/>` : '';
    const hair = accent >= 0 && pts[accent]
      ? `<line x1="${pts[accent].x.toFixed(1)}" y1="${padT}" x2="${pts[accent].x.toFixed(1)}" y2="${floor}" stroke="#F4A04A" stroke-opacity="0.55"/>`
      : '';
    const dots = pts.map((p, i) => {
      const show = !compact ? (i === accent || (peak > 0 && i === peakAt)) : p.value > 0;
      if (!show) return '';
      const r = i === accent || i === peakAt ? 5 : 3;
      return `<g><title>${U.esc(p.label)} · ${U.esc(U.inr(p.value))}</title><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${i === accent ? '#E36A12' : '#F4A04A'}" stroke="#fff" stroke-width="2"/></g>`;
    }).join('');
    const marks = labelMarks(series, accent);
    const peakStyle = peak > 0 ? peakLabelStyle(pts[peakAt], w, h) : '';
    const caption = peak > 0 ? `<div class="viz-peak" style="${peakStyle}">${U.inr(peak)}</div>` : '';
    return `
      <div class="viz-plot${compact ? ' is-compact' : ''}">
        <div class="viz-svgwrap">
        ${caption}
        <svg class="viz-area" viewBox="0 0 ${w} ${h}" role="img" aria-label="${U.esc(opts.aria || 'Chart')}">
          <defs>
            <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F4A04A" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#F4A04A" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          ${grid}
          <path d="${shape}" fill="url(#${gid})"/>
          <path d="${line}" fill="none" stroke="#E36A12" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          ${hair}${dots}
        </svg>
        </div>
        <div class="viz-xlabels">${marks.map(m => `<span style="left:${m.left}%;transform:${m.transform}">${U.esc(m.text)}</span>`).join('')}</div>
      </div>`;
  }

  /** Keeps the peak amount beside its dot, inside the chart. */
  function peakLabelStyle(p, w, h) {
    const x = (p.x / w) * 100;
    const y = (p.y / h) * 100;
    const shiftX = x > 82 ? '-100%' : (x < 14 ? '0' : '-50%');
    const shiftY = y < 22 ? '10px' : '-130%';
    return `left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;transform:translate(${shiftX}, ${shiftY})`;
  }

  function labelMarks(series, accent) {
    if (!series.length) return [];
    const want = new Set([0, series.length - 1, Math.floor((series.length - 1) / 2)]);
    if (accent != null) want.add(accent);
    return [...want].filter(i => i >= 0 && i < series.length).sort((a, b) => a - b).map(i => {
      const left = series.length <= 1 ? 50 : (i / (series.length - 1)) * 100;
      let transform = 'translateX(-50%)';
      if (i === 0) transform = 'translateX(0)';
      if (i === series.length - 1) transform = 'translateX(-100%)';
      return { left: left.toFixed(2), transform, text: series[i].label };
    });
  }

  function ranks(rows) {
    const max = Math.max(1, ...rows.map(r => Number(r.qty) || 0));
    return `<div class="viz-ranks">${rows.map((r, i) => `
      <div class="viz-rank">
        <span class="viz-rank-n">${i + 1}</span>
        <div class="viz-rank-main">
          <div class="viz-rank-top"><span>${U.esc(r.name)}</span><strong>${U.inr(r.amount)}</strong></div>
          <div class="viz-rank-track"><div class="viz-rank-fill" style="width:${Math.max(8, ((Number(r.qty) || 0) / max) * 100)}%"></div></div>
          <div class="viz-rank-qty">${U.esc(r.qtyLabel)} sold</div>
        </div>
      </div>`).join('')}</div>`;
  }

  function drawer(fig) {
    const opening = U.round2(fig.opening);
    const cash = U.round2(fig.cash);
    const expenses = U.round2(fig.expenses);
    const after = U.round2(opening + cash);
    const expected = U.round2(after - expenses);
    const counted = U.round2(fig.counted);
    const cols = [
      { label: 'Opening', from: 0, to: opening, tone: 'ink', amount: opening },
      { label: 'Cash', from: opening, to: after, tone: 'gold', amount: cash },
      { label: 'Expenses', from: after, to: expected, tone: 'short', amount: expenses ? -expenses : 0 },
      { label: 'Expected', from: 0, to: expected, tone: 'result', amount: expected }
    ];
    if (fig.hasCount) {
      const tone = Math.abs(counted - expected) < 0.01 ? 'result' : (counted < expected ? 'short' : 'gold');
      cols.push({ label: 'Counted', from: 0, to: counted, tone, amount: counted });
    }
    const levels = [0, opening, after, expected];
    if (fig.hasCount) levels.push(counted);
    const min = Math.min(...levels);
    const max = Math.max(...levels);
    const span = ((max - min) || 1) * 1.08;
    const pct = v => ((v - min) / span) * 100;
    const zero = min < -0.001 ? `<div class="viz-fall-zero" style="bottom:${pct(0).toFixed(2)}%"></div>` : '';
    const bars = cols.map(col => {
      const lo = Math.min(col.from, col.to);
      const hi = Math.max(col.from, col.to);
      const h = pct(hi) - pct(lo);
      const bar = Math.abs(col.to - col.from) >= 0.01
        ? `<div class="viz-fall-bar is-${col.tone}" style="bottom:${pct(lo).toFixed(2)}%;height:${Math.max(h, 0).toFixed(2)}%"></div>`
        : '';
      return `
        <div class="viz-fall-col">
          <div class="viz-fall-plot">${zero}${bar}</div>
          <div class="viz-fall-label">${col.label}</div>
          <div class="viz-fall-amt${col.tone === 'short' ? ' is-short' : ''}">${U.inr(col.amount)}</div>
        </div>`;
    }).join('');
    const diff = U.round2(counted - expected);
    return `
      <div class="viz-close">
        <div class="viz-fall" role="img" aria-label="Opening ${U.inr(opening)}, cash sales ${U.inr(cash)}, expenses ${U.inr(expenses)}, expected ${U.inr(expected)}">${bars}</div>
        ${ring(diff, fig.hasCount)}
      </div>
      <p class="text-muted small mb-0 mt-2">Opening cash + cash sales − expenses.</p>`;
  }

  function ring(diff, hasCount) {
    const even = hasCount && Math.abs(diff) < 0.01;
    const short = hasCount && diff < -0.009;
    const color = !hasCount ? 'none' : (short ? '#9f1239' : '#F4A04A');
    const value = !hasCount ? '—' : (even ? U.inr(0) : (diff > 0 ? '+' + U.inr(diff) : U.inr(diff)));
    const label = !hasCount ? 'Not counted' : (even ? 'Even' : (short ? 'Short' : 'Over'));
    return `
      <div class="viz-ring">
        <svg viewBox="0 0 120 120" role="img" aria-label="${U.esc(label)} ${U.esc(value)}">
          <circle cx="60" cy="60" r="46" fill="none" stroke="#F0E0D2" stroke-width="10"/>
          ${hasCount ? `<circle cx="60" cy="60" r="46" fill="none" stroke="${color}" stroke-width="10"/>` : ''}
        </svg>
        <div class="viz-ring-mid">
          <div class="viz-ring-val${short ? ' is-short' : ''}">${U.esc(value)}</div>
          <div class="viz-ring-lbl">${U.esc(label)}</div>
        </div>
      </div>`;
  }

  return { PAY, CAT_COLOR, shift, monthDays, shortDate, donut, area, ranks, drawer };
})();
