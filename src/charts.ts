// Small inline SVG charts shown inside each system tile.
// Colours come from CSS variables (--ca, --cb) set per tile and per theme.

export interface Series { name: string; values: number[]; color: 'a' | 'b' }

export type ChartSpec =
  | { kind: 'columns'; labels: string[]; series: Series[]; max?: number; unit?: string }
  | { kind: 'line'; labels: string[]; series: Series[]; min?: number; max?: number; unit?: string }
  | { kind: 'rows'; labels: string[]; series: Series[]; max?: number; unit?: string; track?: boolean };

export interface TileChart {
  title: string;
  /** Short badge text, e.g. the period of a real snapshot. */
  badge: string;
  /** True when the numbers are placeholders rather than figures taken from the system. */
  sample: boolean;
  /** Where the numbers come from; shown in the tooltip of the badge. */
  source: string;
  spec: ChartSpec;
  /** Colours per theme: [series a, series b]. */
  colors: { dark: string[]; light: string[] };
}

const W = 300, H = 118;
const fmt = (n: number, unit = '') => n.toLocaleString('en-US', { maximumFractionDigits: 1 }) + unit;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

function niceMax(v: number) {
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(s => n <= s)!;
  return step * p;
}
const short = (n: number) => n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${n}`;

/** Path for a bar whose top corners are rounded (data end) and whose base sits square on the baseline. */
function bar(x: number, y: number, w: number, h: number, r = 3) {
  if (h <= 0) return '';
  r = Math.min(r, w / 2, h);
  return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
}
/** Horizontal bar rounded at its right (data) end. */
function hbar(x: number, y: number, w: number, h: number, r = 3) {
  if (w <= 0) return '';
  r = Math.min(r, h / 2, w);
  return `M${x} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x}Z`;
}

function yAxis(max: number, top: number, bottom: number, left: number, right: number, unit: string) {
  let s = '';
  for (const t of [0, max / 2, max]) {
    const y = bottom - (t / max) * (bottom - top);
    s += `<line class="grid" x1="${left}" x2="${right}" y1="${y}" y2="${y}"/>`;
    s += `<text class="tick" x="${left - 5}" y="${y + 3}" text-anchor="end">${short(t)}${unit === '%' ? '%' : ''}</text>`;
  }
  return s;
}

function columns(spec: Extract<ChartSpec, { kind: 'columns' }>) {
  const left = 30, right = W - 4, top = 14, bottom = H - 18;
  const all = spec.series.flatMap(s => s.values);
  const max = spec.max ?? niceMax(Math.max(...all));
  const n = spec.labels.length, k = spec.series.length;
  const band = (right - left) / n;
  const gap = 2;
  const bw = Math.min(18, (band * 0.62 - gap * (k - 1)) / k);
  const groupW = bw * k + gap * (k - 1);
  let out = yAxis(max, top, bottom, left, right, spec.unit ?? '');
  spec.labels.forEach((label, i) => {
    const x0 = left + band * i + (band - groupW) / 2;
    spec.series.forEach((s, j) => {
      const v = s.values[i];
      // Keep tiny-but-real values visible as a 2px sliver, as the source chart does.
      const h = Math.max(v > 0 ? 2 : 0, (v / max) * (bottom - top));
      out += `<path class="mark s-${s.color}" d="${bar(x0 + j * (bw + gap), bottom - h, bw, h)}"/>`;
    });
    const tip = `${label}: ` + spec.series.map(s => `${s.name} ${fmt(s.values[i], spec.unit)}`).join(' · ');
    out += `<rect class="hit" x="${left + band * i}" y="${top - 10}" width="${band}" height="${bottom - top + 10}" data-tip="${esc(tip)}"/>`;
    out += `<text class="tick" x="${left + band * i + band / 2}" y="${H - 5}" text-anchor="middle">${esc(label)}</text>`;
  });
  // Direct label on the latest value of the first series only (selective labelling).
  const s0 = spec.series[0], last = n - 1, v = s0.values[last];
  const x = left + band * last + (band - groupW) / 2 + bw / 2;
  out += `<text class="val" x="${x}" y="${bottom - (v / max) * (bottom - top) - 4}" text-anchor="middle">${short(v)}${spec.unit === '%' ? '%' : ''}</text>`;
  return out;
}

function line(spec: Extract<ChartSpec, { kind: 'line' }>, uid: string) {
  const left = 30, right = W - 10, top = 14, bottom = H - 18;
  const s = spec.series[0];
  const min = spec.min ?? 0, max = spec.max ?? niceMax(Math.max(...s.values));
  const n = spec.labels.length;
  const x = (i: number) => left + ((right - left) * i) / (n - 1);
  const y = (v: number) => bottom - ((v - min) / (max - min)) * (bottom - top);
  let out = '';
  for (const t of [min, (min + max) / 2, max]) {
    out += `<line class="grid" x1="${left}" x2="${right}" y1="${y(t)}" y2="${y(t)}"/><text class="tick" x="${left - 5}" y="${y(t) + 3}" text-anchor="end">${short(t)}${spec.unit === '%' ? '%' : ''}</text>`;
  }
  const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  out += `<defs><linearGradient id="g-${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="stop-${s.color}" stop-opacity=".35"/><stop offset="1" class="stop-${s.color}" stop-opacity="0"/></linearGradient></defs>`;
  out += `<polygon points="${x(0)},${bottom} ${pts} ${x(n - 1)},${bottom}" fill="url(#g-${uid})"/>`;
  out += `<polyline class="line s-${s.color}" points="${pts}"/>`;
  const lv = s.values[n - 1];
  out += `<circle class="dot s-${s.color}" cx="${x(n - 1)}" cy="${y(lv)}" r="4"/>`;
  out += `<text class="val" x="${x(n - 1)}" y="${y(lv) - 8}" text-anchor="end">${fmt(lv, spec.unit)}</text>`;
  const band = (right - left) / (n - 1);
  spec.labels.forEach((label, i) => {
    out += `<rect class="hit" x="${x(i) - band / 2}" y="${top - 10}" width="${band}" height="${bottom - top + 10}" data-tip="${esc(`${label}: ${s.name} ${fmt(s.values[i], spec.unit)}`)}"/>`;
    out += `<text class="tick" x="${x(i)}" y="${H - 5}" text-anchor="middle">${esc(label)}</text>`;
  });
  return out;
}

function rows(spec: Extract<ChartSpec, { kind: 'rows' }>) {
  const s = spec.series[0];
  const left = 74, right = W - 40, top = 6;
  const n = spec.labels.length;
  const rowH = (H - top - 2) / n;
  const bh = Math.min(12, rowH - 7);
  const max = spec.max ?? niceMax(Math.max(...s.values));
  let out = '';
  spec.labels.forEach((label, i) => {
    const y = top + rowH * i + (rowH - bh) / 2;
    const v = s.values[i];
    const w = (v / max) * (right - left);
    out += `<text class="tick row-label" x="${left - 8}" y="${y + bh / 2 + 3.5}" text-anchor="end">${esc(label)}</text>`;
    if (spec.track) out += `<rect class="track" x="${left}" y="${y}" width="${right - left}" height="${bh}" rx="3"/>`;
    out += `<path class="mark s-${s.color}" d="${hbar(left, y, w, bh)}"/>`;
    out += `<text class="val" x="${left + w + 6}" y="${y + bh / 2 + 3.5}">${fmt(v, spec.unit)}</text>`;
    out += `<rect class="hit" x="0" y="${top + rowH * i}" width="${W}" height="${rowH}" data-tip="${esc(`${label}: ${s.name} ${fmt(v, spec.unit)}`)}"/>`;
  });
  return out;
}

let uidCounter = 0;

/** Returns the HTML for a tile's chart block. */
export function renderChart(c: TileChart, systemName: string): string {
  const uid = `c${++uidCounter}`;
  const body = c.spec.kind === 'columns' ? columns(c.spec) : c.spec.kind === 'line' ? line(c.spec, uid) : rows(c.spec);
  const summary = `${c.title}${c.sample ? ' (sample data)' : ''}. ` + c.spec.labels
    .map((l, i) => `${l}: ` + c.spec.series.map(s => `${s.name} ${fmt(s.values[i], c.spec.unit)}`).join(', '))
    .join('; ');
  const legend = c.spec.series.length > 1
    ? `<ul class="chart-legend">${c.spec.series.map(s => `<li><i class="sw s-${s.color}"></i>${esc(s.name)}</li>`).join('')}</ul>`
    : '';
  return `<figure class="chart" aria-label="${esc(systemName)} chart">
<figcaption><span class="chart-title">${esc(c.title)}</span><span class="chart-badge${c.sample ? ' is-sample' : ''}" title="${esc(c.source)}">${esc(c.badge)}</span></figcaption>
<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}">${body}</svg>${legend}
</figure>`;
}

/** One shared tooltip for every [data-tip] mark on the page. */
export function initChartTooltips() {
  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.append(tip);
  let active: Element | null = null;
  document.addEventListener('pointermove', e => {
    const t = (e.target as Element).closest?.('[data-tip]');
    if (active && active !== t) active.classList.remove('is-hover');
    active = t;
    if (!t) { tip.hidden = true; return; }
    t.classList.add('is-hover');
    tip.textContent = t.getAttribute('data-tip');
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    const x = Math.min(e.clientX + 14, innerWidth - r.width - 8);
    const y = e.clientY - r.height - 12 < 8 ? e.clientY + 16 : e.clientY - r.height - 12;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  });
  document.addEventListener('pointerleave', () => { tip.hidden = true; });
}
