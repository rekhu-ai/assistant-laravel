/*! @rekhu/assistant-widget 0.9.1 · https://rekhu.com · generated from src/index.js, do not edit */
(() => {
/*
 * The Rekhu Assistant widget: a chat button and panel as <rekhu-assistant>, in its own shadow DOM so the app's CSS and
 * this one never meet. It speaks protocol 1 (PROTOCOL.md) with a Rekhu server package in the app's back end, for
 * example @rekhu/assistant-node. The conversation lives on the server; the browser only keeps its id.
 *
 * Nothing touches the DOM until define() or mount() runs, so importing it during server rendering (Nuxt, Next) is safe.
 */

const PROTOCOL = 1;

const CLIP_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.5 3.5 0 015 5l-8.6 8.6a2 2 0 01-2.8-2.8l7.9-7.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CSS = `
:host { all: initial; --c: #4f46e5; font: var(--rekhu-font, 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif); color: var(--rekhu-text, #111827); }
* { box-sizing: border-box; }
.launcher { position: fixed; inset-inline-end: 20px; bottom: 20px; z-index: 2147483000; width: 56px; height: 56px; border-radius: 50%; border: 0; background: var(--c); color: #fff; cursor: pointer; box-shadow: 0 8px 24px rgba(0,0,0,.18); display: grid; place-items: center; }
.launcher svg { width: 26px; height: 26px; }
.panel { position: fixed; inset-inline-end: 20px; bottom: 88px; z-index: 2147483000; width: min(var(--rekhu-width, 400px), calc(100vw - 32px)); height: min(var(--rekhu-height, 600px), calc(100vh - 120px)); background: var(--rekhu-bg, #fff); border-radius: var(--rekhu-radius, 16px); box-shadow: 0 16px 48px rgba(0,0,0,.2); display: none; flex-direction: column; overflow: hidden; }
.panel.open { display: flex; }
header { display: flex; align-items: center; gap: 8px; padding: 12px 14px; background: var(--c); color: #fff; }
header strong { flex: 1; font-size: 15px; }
header button { background: transparent; border: 0; color: #fff; opacity: .85; cursor: pointer; font-size: 12px; padding: 4px 6px; border-radius: 6px; }
header button:hover { opacity: 1; background: rgba(255,255,255,.15); }
.log { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; background: var(--rekhu-log-bg, #f9fafb); }
.msg { max-width: 88%; padding: 8px 12px; border-radius: 14px; white-space: normal; word-wrap: break-word; }
.msg .table { overflow-x: auto; margin: 4px 0; } .msg table { border-collapse: collapse; font-size: 12px; width: 100%; } .msg th, .msg td { text-align: start; padding: 4px 8px; border-bottom: 1px solid var(--rekhu-border, #e5e7eb); white-space: nowrap; } .msg th { font-weight: 600; }
.msg p { margin: 0 0 6px; } .msg p:last-child { margin: 0; } .msg ul, .msg ol { margin: 4px 0; padding-inline-start: 20px; }
.msg a { color: var(--c); }
.msg pre { margin: 4px 0; padding: 8px 10px; border-radius: 8px; background: rgba(127,127,127,.1); overflow-x: auto; font-size: 12px; white-space: pre; } .msg code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .92em; }
.bot:has(.chart) { align-self: stretch; max-width: 100%; }
.user { align-self: flex-end; background: var(--c); color: #fff; border-end-end-radius: 4px; }
.user a { color: #fff; }
.bot { align-self: flex-start; background: var(--rekhu-surface, #fff); border: 1px solid var(--rekhu-border, #e5e7eb); border-end-start-radius: 4px; }
.step { align-self: flex-start; font-size: 12px; color: #6b7280; }
.step::before { content: ""; display: inline-block; width: 8px; height: 8px; margin-inline-end: 6px; border-radius: 50%; background: var(--c); animation: pulse 1s infinite alternate; }
.step.over::before { animation: none; background: #9ca3af; }
@keyframes pulse { from { opacity: .3 } to { opacity: 1 } }
.card { align-self: stretch; background: var(--rekhu-surface, #fff); border: 1px solid var(--rekhu-border, #e5e7eb); border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
.card .title { font-weight: 600; }
.card .detail { font-size: 12px; color: #4b5563; }
.card .said { font-size: 14px; color: inherit; margin: 6px 0 2px; }
.card .said p { margin: 0 0 4px; }
.card.done { border-color: #a7f3d0; background: #ecfdf5; } .card.failed { border-color: #fecaca; background: #fef2f2; }
.card .file { display: flex; align-items: center; gap: 6px; font-size: 13px; word-break: break-all; } .card .file-size { color: #6b7280; white-space: nowrap; }
.row { display: flex; gap: 8px; flex-wrap: wrap; }
.attach { display: inline-flex; align-items: center; justify-content: center; width: 34px; cursor: pointer; color: #6b7280; border-radius: 8px; }
.attach:hover { background: #f3f4f6; color: #111827; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 12px; }
.chips:empty { display: none; }
.chip { font-size: 12px; background: #f3f4f6; border-radius: 999px; padding: 2px 4px 2px 10px; display: inline-flex; align-items: center; gap: 4px; }
.chip button { border: 0; background: none; cursor: pointer; color: #6b7280; font: inherit; }
.files { margin-top: 6px; font-size: 12px; opacity: .85; }
.files li { margin-inline-start: 16px; }
header img.logo { height: 22px; max-width: 96px; object-fit: contain; margin-inline-end: 8px; }
.card img.picture { display: block; max-width: 100%; max-height: 320px; margin: 6px 0; border-radius: 6px; border: 1px solid #e5e7eb; }
.card dl.rows { display: grid; grid-template-columns: auto 1fr; gap: 2px 12px; margin: 6px 0; }
.btn { border: 0; border-radius: 8px; padding: 7px 12px; font: inherit; font-weight: 600; cursor: pointer; background: var(--c); color: #fff; text-decoration: none; display: inline-block; }
.btn.light { background: #f3f4f6; color: #374151; } .btn.danger { background: #dc2626; }
.btn:disabled { opacity: .5; cursor: default; }
dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; font-size: 12px; } dt { color: #6b7280; } dd { margin: 0; }
form { display: flex; gap: 8px; padding: 10px; border-top: 1px solid var(--rekhu-border, #e5e7eb); background: var(--rekhu-bg, #fff); }
textarea { flex: 1; resize: none; color: inherit; background: var(--rekhu-surface, #fff); border: 1px solid var(--rekhu-border, #d1d5db); border-radius: 10px; padding: 8px 10px; font: inherit; max-height: 120px; outline: none; }
textarea:focus { border-color: var(--c); }
.error { align-self: stretch; font-size: 13px; color: #991b1b; background: #fef2f2; border-radius: 10px; padding: 8px 10px; }
.quick { display: flex; flex-wrap: wrap; gap: 6px; }
.quick button { border: 1px solid var(--rekhu-border, #e5e7eb); border-radius: 999px; background: var(--rekhu-surface, #fff); padding: 4px 10px; font: inherit; font-size: 12px; color: inherit; cursor: pointer; }
.quick button:hover { border-color: var(--c); }
.report { align-self: flex-start; max-width: 88%; margin-top: -6px; font-size: 12px; color: #6b7280; }
.report-link { background: none; border: 0; padding: 2px 0; font: inherit; color: inherit; cursor: pointer; }
.report-link:hover, .report-link:focus-visible { color: var(--rekhu-text, #111827); text-decoration: underline; }
.report-form { margin: 4px 0 0; padding: 10px 12px; border: 1px solid var(--rekhu-border, #e5e7eb); border-radius: 12px; background: var(--rekhu-surface, #fff); display: flex; flex-direction: column; gap: 8px; color: var(--rekhu-text, #111827); }
.report-form fieldset { border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.report-form legend { font-weight: 600; margin-bottom: 4px; padding: 0; }
.report-reason { display: flex; align-items: center; gap: 6px; cursor: pointer; }
.report-reason input { accent-color: var(--c); margin: 0; }
.report-comment { display: flex; flex-direction: column; gap: 2px; }
.report-comment textarea { width: 100%; min-height: 56px; max-height: 120px; resize: vertical; font-size: 13px; }
.report-count { align-self: flex-end; font-size: 11px; color: #9ca3af; }
.report-error { color: #991b1b; }
.report-thanks { color: #047857; }
.debug { align-self: stretch; margin-top: -6px; font-size: 12px; color: #6b7280; }
.debug-toggle { background: none; border: 0; padding: 2px 0; font: inherit; color: inherit; cursor: pointer; }
.debug-toggle:hover, .debug-toggle:focus-visible { color: var(--rekhu-text, #111827); text-decoration: underline; }
.debug.failed .debug-toggle { color: #b45309; }
.debug-toggle::before { content: "▾"; display: inline-block; margin-inline-end: 4px; transform: rotate(-90deg); }
.debug-toggle:dir(rtl)::before { transform: rotate(90deg); }
.debug-toggle[aria-expanded="true"]::before { transform: none; }
.debug-list { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; color: var(--rekhu-text, #111827); }
.debug-list[hidden] { display: none; }
.debug-action { min-width: 0; padding: 8px 10px; border: 1px solid var(--rekhu-border, #e5e7eb); border-radius: 10px; background: var(--rekhu-surface, #fff); display: flex; flex-direction: column; gap: 4px; }
.debug-action.failed { border-color: #fde68a; background: #fffbeb; }
.debug-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; }
.debug code, .debug pre { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; }
.debug-name { font-weight: 600; }
.debug-mark { color: #047857; } .debug-action.failed .debug-mark { color: #b45309; }
.debug-ms { margin-inline-start: auto; color: #6b7280; }
.debug-label { margin-top: 2px; font-size: 11px; font-weight: 600; color: #6b7280; }
.debug-copy { margin-inline-start: 6px; padding: 1px 8px; border: 1px solid var(--rekhu-border, #e5e7eb); border-radius: 6px; background: none; font: inherit; font-size: 11px; color: #4b5563; cursor: pointer; }
.debug-copy:hover, .debug-copy:focus-visible { color: var(--rekhu-text, #111827); border-color: currentColor; }
.debug-error { color: #991b1b; }
.debug pre { margin: 0; padding: 6px 8px; max-height: 220px; overflow: auto; border-radius: 6px; background: rgba(127,127,127,.1); white-space: pre; text-align: left; }
.debug pre.debug-input { max-height: none; color: #4b5563; }
header button.menu { font-size: 16px; line-height: 1; padding: 2px 6px; }
.body { flex: 1; display: flex; min-height: 0; position: relative; }
.chat { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.side { display: none; flex-direction: column; width: 250px; flex: none; border-inline-end: 1px solid var(--rekhu-border, #e5e7eb); background: var(--rekhu-bg, #fff); min-height: 0; }
.panel.side-open { width: min(var(--rekhu-wide-width, 760px), calc(100vw - 32px)); }
.panel.side-open .side { display: flex; }
.side .search { margin: 10px; padding: 7px 10px; border: 1px solid var(--rekhu-border, #d1d5db); border-radius: 8px; font: inherit; font-size: 13px; color: inherit; background: var(--rekhu-surface, #fff); outline: none; }
.side .search:focus { border-color: var(--c); }
.side ul { list-style: none; margin: 0; padding: 0 6px 6px; overflow-y: auto; flex: 1; }
.side li { position: relative; border-radius: 8px; }
.side li:hover, .side li.current { background: rgba(127,127,127,.1); }
.side li.current { box-shadow: inset 3px 0 0 var(--c); }
.side li.current:dir(rtl) { box-shadow: inset -3px 0 0 var(--c); }
.side .pick { display: block; width: 100%; padding: 8px 32px 8px 10px; padding-inline: 10px 32px; border: 0; background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer; border-radius: 8px; }
.side .pick .title { display: block; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.side .pick .meta { display: block; font-size: 11px; opacity: .65; margin-top: 2px; }
.side .dots { position: absolute; top: 6px; inset-inline-end: 4px; border: 0; background: transparent; color: inherit; opacity: .6; cursor: pointer; padding: 2px 6px; border-radius: 6px; font-size: 14px; }
.side .dots:hover, .side .dots:focus-visible { opacity: 1; background: rgba(127,127,127,.15); }
.side .row-menu { display: flex; gap: 6px; padding: 0 10px 8px; flex-wrap: wrap; align-items: center; font-size: 12px; }
.side .row-menu input { flex: 1; min-width: 0; padding: 5px 8px; border: 1px solid var(--rekhu-border, #d1d5db); border-radius: 6px; font: inherit; color: inherit; background: var(--rekhu-surface, #fff); }
.side .row-menu .btn { padding: 4px 9px; font-size: 12px; }
.side .note { padding: 10px 14px; font-size: 12px; opacity: .7; }
.side .load { margin: 6px 10px 10px; }
@media (max-width: 640px) { .panel.side-open { width: min(var(--rekhu-width, 400px), calc(100vw - 32px)); } .side { position: absolute; inset: 0; z-index: 2; width: auto; border-inline-end: 0; } }
`;


const FILE_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';

const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// charts: an answer may hold a ```chart block with a JSON spec, drawn here as an inline SVG without dependencies
const CHART_TYPES = ['bar', 'line', 'area', 'pie', 'donut'];
// the first colour is the widget's accent (--c), so a chart matches the panel; the rest stay apart from it and each other
const PALETTE = ['var(--c, #4f46e5)', '#0ea5e9', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

const amount = (n, digits = 2) => { try { return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(n); } catch { return String(n); } };
const compact = (n) => { try { return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n); } catch { return String(n); } };
const clip = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

// a few round steps from low to high (0, 250, 500 …), always including zero
const ticks = (low, high) => {
    if (low === high) high = low + 1;
    const raw = (high - low) / 4;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw);
    const out = [];
    for (let v = Math.floor(low / step) * step; v <= Math.ceil(high / step) * step + step / 1e6; v += step) out.push(Number(v.toPrecision(12)));
    return out;
};

// the spec as the chart needs it, or null when it cannot be drawn: an unknown type, no series, or a value that is not a number
const chartSpec = (spec) => {
    if (!spec || typeof spec !== 'object' || !CHART_TYPES.includes(spec.type)) return null;
    const round = spec.type === 'pie' || spec.type === 'donut';
    let series = (Array.isArray(spec.series) ? spec.series : []).slice(0, round ? 1 : PALETTE.length)
        .map((s) => ({ name: String(s?.name ?? ''), data: Array.isArray(s?.data) ? s.data.slice(0, 100) : [] }));
    if (!series.length || series.some((s) => !s.data.length || s.data.some((v) => typeof v !== 'number' || !Number.isFinite(v)))) return null;
    const size = Math.max(...series.map((s) => s.data.length));
    const labels = Array.from({ length: size }, (_, i) => String(Array.isArray(spec.labels) && spec.labels[i] != null ? spec.labels[i] : i + 1));
    if (round && (series[0].data.some((v) => v < 0) || !series[0].data.some((v) => v > 0))) return null;
    series = series.map((s, i) => ({ ...s, colour: PALETTE[i % PALETTE.length] }));
    return { type: spec.type, round, title: spec.title == null ? '' : String(spec.title), unit: spec.unit == null ? '' : String(spec.unit), labels, series };
};

// bar, line and area: a value axis on the left, the labels along the bottom
const plot = (c) => {
    const W = 400, H = 220, left = 44, right = 8, top = c.unit ? 22 : 12, bottom = 28;
    const values = c.series.flatMap((s) => s.data);
    const axis = ticks(Math.min(0, ...values), Math.max(0, ...values));
    const low = axis[0], high = axis[axis.length - 1];
    const y = (v) => top + (1 - (v - low) / (high - low)) * (H - top - bottom);
    const band = (W - left - right) / c.labels.length;
    const x = (i) => left + band * (i + 0.5);
    const tip = (i, s, v) => `<title>${escape(c.labels[i])}${s.name ? ` · ${escape(s.name)}` : ''}: ${escape(amount(v))}${c.unit ? ` ${escape(c.unit)}` : ''}</title>`;
    const few = c.labels.length * (c.type === 'bar' ? c.series.length : 1) <= 12;
    const out = [];
    if (c.unit) out.push(`<text x="${left - 6}" y="10" text-anchor="end" font-size="10" fill="currentColor" fill-opacity=".7">${escape(c.unit)}</text>`);
    for (const v of axis) {
        out.push(`<line x1="${left}" x2="${W - right}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="currentColor" stroke-opacity="${v === 0 ? '.35' : '.12'}"/>`);
        out.push(`<text x="${left - 6}" y="${y(v).toFixed(1)}" dy=".32em" text-anchor="end" font-size="10" fill="currentColor" fill-opacity=".7">${escape(compact(v))}</text>`);
    }
    // with many labels, every second (or third …) one, so they do not run into each other
    const every = Math.ceil(c.labels.length / 10);
    c.labels.forEach((label, i) => {
        if (i % every === 0) out.push(`<text x="${x(i).toFixed(1)}" y="${H - bottom + 16}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity=".8">${escape(clip(label, Math.max(4, Math.floor(band * every / 6))))}</text>`);
    });
    const zero = y(Math.max(low, Math.min(0, high)));
    if (c.type === 'bar') {
        const group = band * 0.72, width = group / c.series.length;
        c.series.forEach((s, j) => s.data.forEach((v, i) => {
            const bx = x(i) - group / 2 + j * width, by = Math.min(y(v), zero), height = Math.max(Math.abs(zero - y(v)), v === 0 ? 0 : 1);
            out.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(width - 2, 1).toFixed(1)}" height="${height.toFixed(1)}" rx="${width > 6 ? 2 : 0}" style="fill:${s.colour}">${tip(i, s, v)}</rect>`);
            if (few) out.push(`<text x="${(bx + (width - 2) / 2).toFixed(1)}" y="${(v < 0 ? by + height + 10 : by - 3).toFixed(1)}" text-anchor="middle" font-size="9" fill="currentColor">${escape(compact(v))}</text>`);
        }));
    } else {
        c.series.forEach((s) => {
            const points = s.data.map((v, i) => [x(i).toFixed(1), y(v).toFixed(1)]);
            const line = points.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join(' ');
            if (c.type === 'area') out.push(`<path d="${line} L${points[points.length - 1][0]},${zero.toFixed(1)} L${points[0][0]},${zero.toFixed(1)} Z" style="fill:${s.colour}" fill-opacity=".18"/>`);
            out.push(`<path d="${line}" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" style="stroke:${s.colour}"/>`);
            s.data.forEach((v, i) => {
                out.push(`<circle cx="${points[i][0]}" cy="${points[i][1]}" r="2.5" style="fill:${s.colour}">${tip(i, s, v)}</circle>`);
                if (few && c.series.length === 1) out.push(`<text x="${points[i][0]}" y="${(Number(points[i][1]) - 6).toFixed(1)}" text-anchor="middle" font-size="9" fill="currentColor">${escape(compact(v))}</text>`);
            });
        });
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" dir="ltr" role="img" aria-label="${escape(c.title)}" style="direction:ltr;display:block;max-width:100%;height:auto;overflow:visible">${out.join('')}</svg>`;
};

// pie and donut: the first series, a slice per label with its share on it
const round = (c) => {
    const S = 200, cx = 100, cy = 100, r = 96, inner = c.type === 'donut' ? 58 : 0;
    const data = c.series[0].data;
    const total = data.reduce((a, v) => a + v, 0);
    const at = (angle, radius) => `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
    const out = [];
    let start = -Math.PI / 2;
    data.forEach((v, i) => {
        if (v <= 0) return;
        // a slice of the whole circle stops just short of it, so the arc has two ends
        const end = start + Math.min(v / total, 0.99999) * 2 * Math.PI;
        const large = end - start > Math.PI ? 1 : 0;
        const colour = PALETTE[i % PALETTE.length];
        const d = inner
            ? `M${at(start, r)} A${r},${r} 0 ${large} 1 ${at(end, r)} L${at(end, inner)} A${inner},${inner} 0 ${large} 0 ${at(start, inner)} Z`
            : `M${cx},${cy} L${at(start, r)} A${r},${r} 0 ${large} 1 ${at(end, r)} Z`;
        out.push(`<path d="${d}" stroke="#fff" stroke-width="1" style="fill:${colour}"><title>${escape(c.labels[i])}: ${escape(amount(v))}${c.unit ? ` ${escape(c.unit)}` : ''} (${escape(amount((v / total) * 100, 1))}%)</title></path>`);
        if (v / total >= 0.06) {
            const middle = (start + end) / 2, [lx, ly] = at(middle, inner ? (r + inner) / 2 : r * 0.62).split(',');
            out.push(`<text x="${lx}" y="${ly}" dy=".32em" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">${escape(amount((v / total) * 100, 0))}%</text>`);
        }
        start = end;
    });
    if (inner) out.push(`<text x="${cx}" y="${cy}" dy=".32em" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor">${escape(compact(total))}${c.unit ? ` ${escape(c.unit)}` : ''}</text>`);
    return `<svg viewBox="0 0 ${S} ${S}" width="100%" dir="ltr" role="img" aria-label="${escape(c.title)}" style="direction:ltr;display:block;max-width:220px;height:auto;margin:0 auto">${out.join('')}</svg>`;
};

/**
 * A chart spec ({ type, title, unit, labels, series: [{ name, data }] }) as safe HTML: a <figure> with the title, the
 * SVG and a legend; '' when the spec cannot be drawn. The SVG reads left to right in any language; the title and the
 * legend follow the text around them, so they read right to left in an Arabic chat.
 */
function renderChart(spec) {
    const c = chartSpec(spec);
    if (!c) return '';
    const items = c.round
        ? c.labels.map((label, i) => [PALETTE[i % PALETTE.length], label, `${amount(c.series[0].data[i] ?? 0)}${c.unit ? ` ${c.unit}` : ''}`])
        : c.series.length > 1 ? c.series.map((s) => [s.colour, s.name, '']) : [];
    const legend = items.length
        ? `<ul class="chart-legend" style="list-style:none;margin:6px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px">${items.map(([colour, name, value]) => `<li style="display:flex;align-items:center;gap:6px"><span style="flex:none;width:10px;height:10px;border-radius:2px;background:${colour}"></span>${escape(name)}${value ? ` <span style="opacity:.7">${escape(value)}</span>` : ''}</li>`).join('')}</ul>`
        : '';
    const title = c.title ? `<figcaption style="font-weight:600;margin:0 0 4px">${escape(c.title)}</figcaption>` : '';
    return `<figure class="chart" part="chart" style="margin:6px 0;max-width:100%">${title}${c.round ? round(c) : plot(c)}${legend}</figure>`;
}

// a chart block whose closing ``` has not arrived yet: room for the chart, not the JSON as it streams in
const CHART_PENDING = '<figure class="chart pending" part="chart" aria-busy="true" style="margin:6px 0;height:120px;border-radius:8px;background:rgba(127,127,127,.08)"></figure>';

// a small, safe markdown: everything escaped first, then paragraphs, lists, tables, fenced code and charts, bold,
// italics, code and links to http(s) or the app's own paths (never javascript:, data: or //other-host)
const render = (text, target) => {
    const inline = (s) => escape(s)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/(?!\/))[^\s)]+)\)/g, `<a href="$2" target="${target}" rel="noopener">$1</a>`);
    const out = [];
    let list = null;
    let table = null;
    let code = null;
    const row = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
    const closeList = () => { if (list) { out.push(`</${list.kind}>`); list = null; } };
    const closeTable = () => {
        if (!table) return;
        const [head, ...body] = table;
        out.push('<div class="table"><table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'
            + body.map((r) => '<tr>' + head.map((_, i) => `<td>${inline(r[i] || '')}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
        table = null;
    };
    // a fenced block; "open" when the text ends before its closing ``` (an answer still streaming)
    const closeCode = (open = false) => {
        const body = code.lines.join('\n');
        if (code.lang === 'chart') {
            let chart = '';
            try { chart = renderChart(JSON.parse(body)); } catch { /* not JSON (yet): drawn as code, or waited for */ }
            if (chart) out.push(chart);
            else if (open) out.push(CHART_PENDING);
            else out.push(`<pre><code>${escape(body)}</code></pre>`);
        } else if (!open || code.lines.length) {
            out.push(`<pre><code${code.lang ? ` class="language-${escape(code.lang)}"` : ''}>${escape(body)}</code></pre>`);
        }
        code = null;
    };
    for (const line of String(text).split('\n')) {
        if (code) {
            if (/^\s*```\s*$/.test(line)) closeCode();
            else code.lines.push(line);
            continue;
        }
        const fence = line.match(/^\s*```\s*([\w-]*)\s*$/);
        if (fence) {
            closeList();
            closeTable();
            code = { lang: fence[1].toLowerCase(), lines: [] };
            continue;
        }
        // a table: rows between pipes; the |---|---| line under the header only separates
        if (/^\s*\|.*\|\s*$/.test(line)) {
            closeList();
            if (/^\s*\|[\s:|-]+\|\s*$/.test(line) && /-/.test(line)) continue;
            (table = table || []).push(row(line));
            continue;
        }
        closeTable();
        const item = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
        if (item) {
            const kind = /^\s*\d+\./.test(line) ? 'ol' : 'ul';
            if (!list || list.kind !== kind) { closeList(); list = { kind }; out.push(`<${kind}>`); }
            out.push(`<li>${inline(item[1])}</li>`);
            continue;
        }
        closeList();
        if (line.trim()) out.push(`<p>${inline(line)}</p>`);
    }
    if (code) closeCode(true);
    closeList();
    closeTable();
    return out.join('');
};

/** The widget's markdown as safe HTML, charts included; links open in the same window (the widget routes the app's own). */
const markdown = (text) => render(text, '_top');

/**
 * An answer as safe HTML, with everything the widget draws inside one: paragraphs, lists, tables, code, links and
 * charts. For a chat screen of your own; links open in a new tab. Call it again on the whole text as it streams.
 */
function renderMessage(text) {
    return render(text, '_blank');
}

// the widget's own words, in the user's language (the "locale" option, else the page's lang, else the browser's);
// the "texts" option overrides any of them
const TEXTS = {
    en: {
        signedOut: 'Your session has ended. Reload the page and sign in again.',
        busy: 'That was a lot of messages at once. Wait a minute and try again.',
        unavailable: 'The assistant is not available right now. Please try again in a moment.',
        failed: 'Something went wrong.',
        name: 'Assistant', new: 'New', newTitle: 'Start a new conversation', close: 'Close', message: 'Message',
        placeholder: 'Type a message…', send: 'Send', open: 'Open', confirm: 'Confirm', cancel: 'Cancel',
        confirmed: 'Confirmed', cancelled: 'Cancel that',
        report: 'Report a problem', reportTitle: 'What went wrong?', reportPlaceholder: 'What did you expect instead? (optional)',
        reportSend: 'Send report', reportThanks: 'Thanks, we will look into it.', reportFailed: 'Could not send the report.',
        download: 'Download',
        attach: 'Attach files',
        debugAction: '{n} action', debugActions: '{n} actions', debugFailed: '{n} failed', debugOk: 'ok', debugError: 'failed',
        debugInput: 'Input', debugRead: 'What the assistant read', debugWhy: 'Why it failed', debugCopy: 'Copy', debugCopied: 'Copied',
        conversations: 'Conversations', search: 'Search conversations', more: 'More', loadMore: 'Show more', rename: 'Rename', save: 'Save',
        delete: 'Delete', deleteAsk: 'Delete this conversation?', noConversations: 'No earlier conversations yet.', nothingFound: 'Nothing found.',
        question: '1 question', questions: '{n} questions',
    },
    ar: {
        signedOut: 'انتهت جلستك. أعد تحميل الصفحة وسجّل الدخول من جديد.',
        busy: 'رسائل كثيرة في وقت واحد. انتظر دقيقة ثم حاول مرة أخرى.',
        unavailable: 'المساعد غير متاح الآن. حاول مرة أخرى بعد قليل.',
        failed: 'حدث خطأ ما.',
        name: 'المساعد', new: 'جديد', newTitle: 'ابدأ محادثة جديدة', close: 'إغلاق', message: 'الرسالة',
        placeholder: 'اكتب رسالتك…', send: 'إرسال', open: 'فتح', confirm: 'تأكيد', cancel: 'إلغاء',
        confirmed: 'تم التأكيد', cancelled: 'ألغِ ذلك',
        report: 'الإبلاغ عن مشكلة', reportTitle: 'ما الخطأ؟', reportPlaceholder: 'ماذا كنت تتوقع بدلاً من ذلك؟ (اختياري)',
        reportSend: 'إرسال البلاغ', reportThanks: 'شكراً، سنراجع ذلك.', reportFailed: 'تعذّر إرسال البلاغ.',
        download: 'تنزيل',
        attach: 'إرفاق ملفات',
        debugAction: 'إجراء واحد', debugActions: '{n} إجراءات', debugFailed: 'فشل {n}', debugOk: 'تم', debugError: 'فشل',
        debugInput: 'المدخلات', debugRead: 'ما قرأه المساعد', debugWhy: 'سبب الفشل', debugCopy: 'نسخ', debugCopied: 'تم النسخ',
        conversations: 'المحادثات', search: 'ابحث في المحادثات', more: 'المزيد', loadMore: 'عرض المزيد', rename: 'إعادة تسمية', save: 'حفظ',
        delete: 'حذف', deleteAsk: 'حذف هذه المحادثة؟', noConversations: 'لا توجد محادثات سابقة بعد.', nothingFound: 'لا توجد نتائج.',
        question: 'سؤال واحد', questions: '{n} أسئلة',
    },
    nl: {
        signedOut: 'Je sessie is verlopen. Laad de pagina opnieuw en log weer in.',
        busy: 'Dat waren veel berichten tegelijk. Wacht een minuut en probeer het opnieuw.',
        unavailable: 'De assistent is nu niet beschikbaar. Probeer het zo opnieuw.',
        failed: 'Er ging iets mis.',
        name: 'Assistent', new: 'Nieuw', newTitle: 'Begin een nieuw gesprek', close: 'Sluiten', message: 'Bericht',
        placeholder: 'Typ een bericht…', send: 'Verstuur', open: 'Openen', confirm: 'Bevestigen', cancel: 'Annuleren',
        confirmed: 'Bevestigd', cancelled: 'Annuleer dat',
        report: 'Meld een probleem', reportTitle: 'Wat ging er mis?', reportPlaceholder: 'Wat had je verwacht? (optioneel)',
        reportSend: 'Verstuur melding', reportThanks: 'Bedankt, we kijken ernaar.', reportFailed: 'De melding kon niet worden verstuurd.',
        download: 'Downloaden',
        attach: 'Bestanden toevoegen',
        debugAction: '{n} actie', debugActions: '{n} acties', debugFailed: '{n} mislukt', debugOk: 'gelukt', debugError: 'mislukt',
        debugInput: 'Invoer', debugRead: 'Wat de assistent las', debugWhy: 'Waarom het mislukte', debugCopy: 'Kopiëren', debugCopied: 'Gekopieerd',
        conversations: 'Gesprekken', search: 'Zoek in gesprekken', more: 'Meer', loadMore: 'Toon meer', rename: 'Hernoemen', save: 'Opslaan',
        delete: 'Verwijderen', deleteAsk: 'Dit gesprek verwijderen?', noConversations: 'Nog geen eerdere gesprekken.', nothingFound: 'Niets gevonden.',
        question: '1 vraag', questions: '{n} vragen',
    },
};

const language = (locale) => {
    const wanted = String(locale || document.documentElement.lang || navigator.language || 'en').toLowerCase().split(/[-_]/)[0];
    return TEXTS[wanted] ? wanted : 'en';
};


/**
 * The connection without the widget, for a chat screen of your own (Vue, React, Nuxt, a mobile web view). It speaks
 * protocol 1 with your back end's chat route: the same headers, sign-in and conversation as the widget.
 *
 *     const chat = createClient({ endpoint: '/rekhu/assistant/chat', headers: () => ({ Authorization: `Bearer ${token}` }) });
 *     const { greeting, quick, messages, report } = await chat.history();
 *     await chat.send('Where is my order?', (event) => { … });   // start, text, step, card, debug, error, done (PROTOCOL.md)
 *     await chat.report({ message: 'm_2', reason: 'wrong_answer', comment: 'I expected …' });   // { message: thank-you }
 */
function createClient(options = {}) {
    const opts = () => ({ credentials: 'same-origin', storage: 'session', ...(typeof options === 'function' ? options() : options) });
    const keyOf = (name) => `rekhu-assistant:${opts().visitor ? 'visitor:' : ''}${name}`;
    const area = () => { try { const k = opts().storage; return k === 'local' ? localStorage : k === 'none' ? null : sessionStorage; } catch { return null; } };
    let visitor = null;
    const visitorId = () => {
        if (visitor) return visitor;
        try { visitor = localStorage.getItem('rekhu-assistant:visitor-id'); } catch { /* private mode */ }
        if (!visitor || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitor)) {
            // randomUUID needs https or localhost; elsewhere the same shape from getRandomValues
            visitor = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
            try { localStorage.setItem('rekhu-assistant:visitor-id', visitor); } catch { /* kept for this page only */ }
        }
        return visitor;
    };
    const headers = async (accept) => {
        const o = opts();
        const extra = typeof o.headers === 'function' ? await o.headers() : (o.headers || {});
        return {
            'Content-Type': 'application/json', Accept: accept, 'X-Requested-With': 'XMLHttpRequest', 'X-Rekhu-Protocol': String(PROTOCOL),
            ...(o.csrf ? { 'X-CSRF-TOKEN': o.csrf } : {}), ...(o.visitor ? { 'X-Rekhu-Visitor': visitorId() } : {}), ...extra,
        };
    };
    // the endpoint with a path added before its query string: /chat?x=1 → /chat/report?x=1
    const at = (path) => { const [base, query] = String(opts().endpoint).split('?'); return `${base.replace(/\/$/, '')}/${path}${query ? `?${query}` : ''}`; };
    const request = async (method, body, accept = 'application/json', query = '', url = null) => {
        const h = await headers(accept);
        // files go as a form, as a browser sends an upload: the browser sets the boundary itself
        const form = typeof FormData !== 'undefined' && body instanceof FormData;
        if (form) delete h['Content-Type'];
        return fetch(url || opts().endpoint + query, { method, headers: h, credentials: opts().credentials, body: form ? body : (body ? JSON.stringify(body) : undefined) });
    };
    // the chat of its own this widget talks to (config scopes), on every request
    const scoped = (query) => (opts().scope ? `${query}${query.includes('?') || opts().endpoint.includes('?') ? '&' : '?'}scope=${encodeURIComponent(opts().scope)}` : query);
    const words = () => ({ ...TEXTS[language(opts().locale)], ...(opts().texts || {}) });
    const client = {
        /** The conversation id, kept per tab (or as "storage" says); null for a fresh chat. */
        get conversation() { try { return area()?.getItem(keyOf('conversation')) || null; } catch { return null; } },
        set conversation(id) { try { const a = area(); if (a) id ? a.setItem(keyOf('conversation'), id) : a.removeItem(keyOf('conversation')); } catch { /* private mode */ } },
        /**
         * { conversation, messages: [{ id, role, text }], greeting?, quick?, report? } — what the user saw, and for a fresh
         * chat the greeting and quick questions. report: { reasons: [{ key, label }], max_comment } when answers can be reported.
         */
        async history() {
            const id = client.conversation;
            const response = await request('GET', null, 'application/json', scoped(id ? `${opts().endpoint.includes('?') ? '&' : '?'}conversation=${encodeURIComponent(id)}` : ''));
            // the app turned the chat off for this user or tenant (enabledUsing): the widget shows nothing
            if (response.status === 403) {
                const why = await response.json().catch(() => ({}));
                if (why.available === false) throw Object.assign(new Error(why.message || words().unavailable), { status: 403, available: false });
            }
            if (!response.ok) throw new Error(words().unavailable);
            return response.json();
        },
        /** Sends a message (or { confirm: id }) and calls onEvent for every event of the answer; rejects with what to tell the user. */
        async send(message, onEvent = () => {}) {
            const o = opts();
            const t = words();
            const locale = o.locale === undefined ? (navigator.language || null) : o.locale;
            const payload = typeof message === 'object' && message ? message : { message: String(message) };
            const fields = { ...payload, conversation: client.conversation, locale, ...(o.scope ? { scope: o.scope } : {}) };
            let body = fields;
            // files the user attached: the message goes as a form with them (files[])
            if (Array.isArray(payload.files) && payload.files.length) {
                body = new FormData();
                Object.entries(fields).forEach(([k, v]) => { if (k !== 'files' && v !== null && v !== undefined) body.append(k, String(v)); });
                payload.files.forEach((file) => body.append('files[]', file, file.name));
            }
            const response = await request('POST', body, 'text/event-stream');
            // the server says why in the user's language; our own words when it says nothing
            const said = async () => (response.headers.get('content-type') || '').includes('json') ? ((await response.json().catch(() => ({}))).message || '') : '';
            if (response.status === 401 || response.status === 419) throw Object.assign(new Error(t.signedOut), { status: response.status });
            if (response.status === 429) throw Object.assign(new Error((await said()) || t.busy), { status: 429 });
            if (!response.ok || !response.body) throw Object.assign(new Error((await said()) || t.unavailable), { status: response.status });
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            for (;;) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                let end;
                while ((end = buffer.indexOf('\n\n')) !== -1) {
                    const raw = buffer.slice(0, end);
                    buffer = buffer.slice(end + 2);
                    const line = raw.split('\n').find((l) => l.startsWith('data:'));
                    if (!line) continue;
                    const event = JSON.parse(line.slice(5));
                    if (event.type === 'start' && event.conversation) client.conversation = event.conversation;
                    onEvent(event);
                }
            }
        },
        /**
         * Reports a problem with one answer: its id (from history() or the stream's done event), one of the reasons from
         * history().report, and what the user expected (optional). "conversation" defaults to the one the client keeps.
         * Resolves to { message } (the thank-you, in the user's language); rejects with what to tell the user.
         */
        async report({ message, reason, comment = null, conversation = client.conversation } = {}) {
            const t = words();
            const o = opts();
            const locale = o.locale === undefined ? (navigator.language || null) : o.locale;
            const response = await request('POST', { conversation, message, reason, comment: comment || null, locale }, 'application/json', '', at('report'));
            const body = await response.json().catch(() => ({}));
            if (response.status === 401 || response.status === 419) throw Object.assign(new Error(t.signedOut), { status: response.status });
            if (!response.ok) throw Object.assign(new Error(body.message || t.reportFailed), { status: response.status, errors: body.errors });
            return { message: body.message || t.reportThanks };
        },
        /** Runs the action behind a confirm card. */
        confirm(id, onEvent) { return client.send({ confirm: id }, onEvent); },
        /**
         * A page of the user's earlier conversations, newest first: { conversations: [{ id, title, scope, updated_at,
         * questions }], next? }. query searches titles and questions; before is the next of the page before.
         */
        async conversations({ query = '', before = null, limit = 30 } = {}) {
            const params = new URLSearchParams({ limit: String(limit) });
            if (query) params.set('q', query);
            if (before) params.set('before', before);
            if (opts().scope) params.set('scope', opts().scope);
            const url = at('conversations');
            const response = await request('GET', null, 'application/json', '', `${url}${url.includes('?') ? '&' : '?'}${params}`);
            if (response.status === 401 || response.status === 419) throw Object.assign(new Error(words().signedOut), { status: response.status });
            if (!response.ok) throw Object.assign(new Error(words().unavailable), { status: response.status });
            return response.json();
        },
        /** Makes an earlier conversation the current one and resolves to its history (as history() gives it). */
        async open(id) {
            client.conversation = id;
            return client.history();
        },
        /** Names a conversation; an empty title goes back to its first question. Resolves to the item as the list shows it. */
        async rename(id, title) {
            const response = await request('PATCH', { title: String(title ?? '') }, 'application/json', '', at(`conversations/${encodeURIComponent(id)}`));
            const body = await response.json().catch(() => ({}));
            if (!response.ok) throw Object.assign(new Error(body.message || words().failed), { status: response.status });
            return body.conversation;
        },
        /** Deletes a conversation for good; when it is the current one, the next message starts a new one. */
        async remove(id) {
            const response = await request('DELETE', null, 'application/json', '', at(`conversations/${encodeURIComponent(id)}`));
            if (!response.ok && response.status !== 404) throw Object.assign(new Error(words().failed), { status: response.status });
            if (client.conversation === id) client.conversation = null;
        },
        /** A new chat: the next message starts a new conversation, and the current one stays in the list. */
        newChat() { client.conversation = null; },
        /** Forgets the conversation; the next message starts a new one. */
        async forget() {
            const id = client.conversation;
            client.conversation = null;
            if (id) await request('DELETE', { conversation: id }).catch(() => {});
        },
        /** For the public chat: this browser's anonymous id. */
        visitorId,
        /** The raw call, for anything the protocol adds later. */
        request,
    };
    return client;
}

// a file size as people read it: 820 B, 12 KB, 3.4 MB; '' when there is none
const bytes = (size) => {
    let n = Number(size);
    if (size == null || size === '' || !Number.isFinite(n) || n < 0) return '';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i += 1; }
    return `${i === 0 ? n : n < 10 ? n.toFixed(1) : Math.round(n)} ${units[i]}`;
};

// the developer view: the actions the assistant ran for one answer, from the server's debug events (sent only when
// debug is on, never to visitors)
const count = (words, n) => String(words).replace('{n}', String(n));
const failedAction = (a) => a.ok === false || Boolean(a.error);

// "2 actions · 1 failed · 340 ms"
const debugSummary = (actions, t) => {
    const failed = actions.filter(failedAction).length;
    const ms = actions.reduce((sum, a) => sum + (Number(a.ms) || 0), 0);
    return [count(actions.length === 1 ? t.debugAction : t.debugActions, actions.length), failed ? count(t.debugFailed, failed) : '', `${amount(ms, 0)} ms`].filter(Boolean).join(' · ');
};

// JSON indented for reading; a result the server cut short is not valid JSON and is shown as it came
const readable = (value) => {
    if (typeof value === 'string') { try { return JSON.stringify(JSON.parse(value), null, 2); } catch { return value; } }
    return JSON.stringify(value ?? null, null, 2);
};

// one action as a developer pastes it into a bug report
const debugReport = (a) => JSON.stringify(Object.fromEntries(Object.entries({
    action: a.action, input: a.input ?? {}, ok: !failedAction(a), ms: a.ms, error: a.error, errors: a.errors,
    result: typeof a.result === 'string' ? (() => { try { return JSON.parse(a.result); } catch { return a.result; } })() : a.result,
}).filter(([, v]) => v !== undefined)), null, 2);

// one action: its name, ok or failed, the time and a copy button, then its input, then why it failed or what the
// assistant read; long lines scroll sideways instead of breaking inside a word
const debugAction = (a, t) => {
    const failed = failedAction(a);
    const pre = (value, cls = '') => `<pre dir="ltr"${cls ? ` class="${cls}"` : ''}>${escape(readable(value))}</pre>`;
    const label = (text) => `<div class="debug-label">${escape(text)}</div>`;
    const outcome = failed
        ? label(t.debugWhy) + `<div class="debug-error">${escape(a.error || t.failed)}</div>${a.errors && typeof a.errors === 'object' && Object.keys(a.errors).length ? pre(a.errors) : ''}`
        : a.result != null && a.result !== '' ? label(t.debugRead) + pre(a.result) : '';
    return `<li class="debug-action${failed ? ' failed' : ''}" part="debug-action"><div class="debug-head"><code class="debug-name" dir="ltr">${escape(a.action ?? '')}</code>`
        + `<span class="debug-mark">${failed ? '✕' : '✓'} ${escape(failed ? t.debugError : t.debugOk)}</span><span class="debug-ms" dir="ltr">${escape(amount(Number(a.ms) || 0, 0))} ms</span>`
        + `<button type="button" class="debug-copy" part="debug-copy">${escape(t.debugCopy)}</button></div>`
        + label(t.debugInput) + `<pre dir="ltr" class="debug-input">${escape(JSON.stringify(a.input ?? {}))}</pre>${outcome}</li>`;
};

const build = () => class RekhuAssistantElement extends HTMLElement {
    /** Options set from JavaScript (mount() or element.configure()) win over the data-settings attribute. */
    configure(options = {}) {
        this.options = { ...(this.options || {}), ...options };
        if (this.shadowRoot && options.color) this.style.setProperty('--c', options.color);
        return this;
    }

    /** The widget's own words in the user's language. */
    get t() {
        return { ...TEXTS[language(this.settings.locale)], ...(this.settings.texts || {}) };
    }

    get settings() {
        let attribute = {};
        try { attribute = JSON.parse(this.dataset.settings || '{}'); } catch { /* a broken attribute is no settings */ }
        return { credentials: 'same-origin', storage: 'session', ...attribute, ...(this.options || {}) };
    }

    connectedCallback() {
        if (this.shadowRoot) return;
        const s = this.settings;
        const t = this.t;
        if (!s.endpoint) { console.error('<rekhu-assistant>: no endpoint; pass data-settings or mount({ endpoint })'); return; }
        // one connection for everything the widget says to the server
        this.client = createClient(() => this.settings);
        this.busy = false;
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${CSS}</style>
<button class="launcher" part="launcher" aria-label="${escape(s.name || t.name)}">${ICON}</button>
<section class="panel" part="panel" role="dialog" aria-label="${escape(s.name || t.name)}">
  <header part="header"><button class="menu" part="menu" hidden aria-expanded="false" title="${escape(t.conversations)}" aria-label="${escape(t.conversations)}">☰</button><strong part="title">${escape(s.name || t.name)}</strong><button class="restart" part="restart" title="${escape(t.newTitle)}">${escape(t.new)}</button><button class="close" part="close" aria-label="${escape(t.close)}">✕</button></header>
  <div class="body">
  <aside class="side" part="conversations" aria-label="${escape(t.conversations)}"><input class="search" part="search" type="search" placeholder="${escape(t.search)}" aria-label="${escape(t.search)}"><ul part="conversation-list"></ul></aside>
  <div class="chat">
  <div class="log" part="log" aria-live="polite"></div>
  <div class="chips" part="files"></div>
  <form part="form">${s.files === false ? '' : `<label class="attach" part="attach" title="${escape(t.attach)}" aria-label="${escape(t.attach)}"><input type="file" multiple hidden>${CLIP_ICON}</label>`}<textarea part="input" rows="1" placeholder="${escape(s.placeholder || t.placeholder)}" aria-label="${escape(t.message)}"></textarea><button class="btn" part="send" type="submit">${escape(t.send)}</button></form>
  </div>
  </div>
</section>`;
        // "dir": the page's direction is followed by itself (the host inherits it); an explicit one wins
        if (s.dir === 'rtl' || s.dir === 'ltr') this.setAttribute('dir', s.dir);
        if (s.color) this.style.setProperty('--c', s.color);
        this.panel = root.querySelector('.panel');
        this.log = root.querySelector('.log');
        this.input = root.querySelector('textarea');
        this.sendButton = root.querySelector('form .btn');
        // files waiting to go with the next message, shown as chips that can be taken off again
        this.files = [];
        this.chips = root.querySelector('.chips');
        const picker = root.querySelector('.attach input');
        if (picker) {
            picker.addEventListener('change', () => { this.files.push(...picker.files); picker.value = ''; this.showFiles(); });
            this.panel.addEventListener('dragover', (e) => { e.preventDefault(); });
            this.panel.addEventListener('drop', (e) => { e.preventDefault(); this.files.push(...(e.dataTransfer?.files || [])); this.showFiles(); });
        }
        root.querySelector('.launcher').addEventListener('click', () => this.toggle());
        root.querySelector('.close').addEventListener('click', () => this.toggle(false));
        root.querySelector('.restart').addEventListener('click', () => this.restart());
        this.side = root.querySelector('.side');
        this.list = root.querySelector('.side ul');
        this.menuButton = root.querySelector('.menu');
        this.menuButton.addEventListener('click', () => this.showList(!this.panel.classList.contains('side-open')));
        let searching = null;
        const search = root.querySelector('.side .search');
        search.addEventListener('input', () => {
            clearTimeout(searching);
            searching = setTimeout(() => { this.query = search.value.trim(); this.listConversations(); }, 250);
        });
        root.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); this.send(); });
        this.input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.send(); } });
        this.input.addEventListener('input', () => { this.input.style.height = 'auto'; this.input.style.height = `${this.input.scrollHeight}px`; });
        // every link in the chat (page cards, links in answers) goes through the app's router when it has one
        this.log.addEventListener('click', (e) => {
            const link = e.composedPath().find((el) => el instanceof HTMLAnchorElement);
            // a download is the browser's to fetch, never a page for the router
            if (link && !link.hasAttribute('download') && this.go(link.getAttribute('href'))) e.preventDefault();
        });
        this.greet();
        // the conversation so far, the server's greeting, its brand, and whether the chat is there for this user at all
        this.restore();
        if (this.load('open') === '1') this.toggle(true);
    }

    /** True when the app's own router took the link; false lets the browser follow it. */
    go(href) {
        const navigate = this.settings.navigate;
        if (typeof navigate !== 'function' || !href) return false;
        let url;
        try { url = new URL(href, location.href); } catch { return false; }
        if (url.origin !== location.origin && !this.settings.navigateOrigins?.includes(url.origin)) return false;
        return navigate(url.origin === location.origin ? url.pathname + url.search + url.hash : url.href, url) !== false;
    }

    open() { this.toggle(true); }
    close() { this.toggle(false); }

    // a visitor's conversation and a signed-in user's are kept apart, so signing in starts clean
    key(name) { return `rekhu-assistant:${this.settings.visitor ? 'visitor:' : ''}${name}`; }

    load(name) {
        const store = this.storageArea();
        try { return store ? store.getItem(this.key(name)) : null; } catch { return null; }
    }

    store(name, value) {
        const store = this.storageArea();
        try { if (store) value === null ? store.removeItem(this.key(name)) : store.setItem(this.key(name), value); } catch { /* private mode */ }
    }

    storageArea() {
        const kind = this.settings.storage;
        try { return kind === 'local' ? localStorage : kind === 'none' ? null : sessionStorage; } catch { return null; }
    }

    /** The conversation id, kept by the client. */
    get conversation() {
        return this.client?.conversation || null;
    }

    // after a reload, the conversation goes on where it was
    async restore() {
        try {
            const history = this.client.history();
            this.offered = history.then((d) => d.report || null, () => null);
            const data = await history;
            if (data.brand) this.brand(data.brand);
            if (data.history === true && this.settings.history !== false) {
                this.hasHistory = true;
                this.menuButton.hidden = false;
                if (this.load('side') === '1' && !matchMedia('(max-width: 640px)').matches) this.showList(true);
            }
            if (!this.settings.greeting && data.greeting) this.serverGreeting = data.greeting;
            if (Array.isArray(data.quick) && !(data.messages || []).length) this.quick = data.quick;
            if (!(data.messages || []).length) this.greet();
            for (const line of data.messages || []) {
                this.add(line.role, markdown(line.text));
                if (line.role === 'bot' && line.id) await this.reportLink(line.id);
            }
        } catch (error) {
            // not available for this user or tenant: no launcher, no panel
            if (error?.available === false) { this.style.display = 'none'; this.emit('unavailable', { message: error.message }); }
            /* else the greeting stays */
        }
    }

    /**
     * The look the server gives this tenant (white-label): its name in the header, its logo, its colours. The page's own
     * name setting and CSS variables win; colours are #hex only, the logo an https, same-site or data: image.
     */
    brand(b) {
        const root = this.shadowRoot;
        if (!root || !b || typeof b !== 'object') return;
        if (typeof b.name === 'string' && b.name && !this.settings.name) {
            root.querySelector('[part="title"]').textContent = b.name;
            root.querySelector('.launcher').setAttribute('aria-label', b.name);
            this.panel.setAttribute('aria-label', b.name);
        }
        if (typeof b.logo === 'string' && /^(https:\/\/|\/[^/]|data:image\/(png|jpeg|webp|svg\+xml);base64,)/.test(b.logo) && !root.querySelector('[part="logo"]')) {
            const img = document.createElement('img');
            img.setAttribute('part', 'logo');
            img.className = 'logo';
            img.alt = '';
            img.src = b.logo;
            root.querySelector('header').prepend(img);
        }
        const vars = { accent: '--c', text: '--rekhu-text', background: '--rekhu-bg', surface: '--rekhu-surface', border: '--rekhu-border' };
        for (const [k, v] of Object.entries(b.colors || {})) {
            if (vars[k] && /^#[0-9a-fA-F]{3,8}$/.test(String(v)) && !this.style.getPropertyValue(vars[k])) this.style.setProperty(vars[k], v);
        }
    }

    toggle(open = !this.panel.classList.contains('open')) {
        this.panel.classList.toggle('open', open);
        this.store('open', open ? '1' : null);
        if (open) this.input.focus();
    }

    greet() {
        this.log.innerHTML = '';
        const greeting = this.settings.greeting || this.serverGreeting;
        if (greeting) this.add('bot', markdown(greeting));
        // a fresh chat: your quick questions, as the server offers them to this user
        const quick = this.settings.quick || this.quick;
        if (!this.conversation && quick?.length) {
            const row = this.add('quick', quick.map((q) => `<button type="button" part="quick-button">${escape(q)}</button>`).join(''));
            row.setAttribute('part', 'quick');
            row.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => this.send(quick[i])));
        }
    }

    async restart() {
        if (this.busy) return;
        if (this.hasHistory) {
            this.client.newChat();
            this.greet();
            this.markCurrent();
            return;
        }
        const forgotten = this.client.forget();
        this.greet();
        await forgotten;
    }

    /** Shows or hides the list of earlier conversations; it remembers how the user left it. */
    showList(open) {
        this.panel.classList.toggle('side-open', open);
        this.menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
        this.store('side', open ? '1' : null);
        if (open) this.listConversations();
    }

    /** The first page of the list, for the search typed; more pages come with "Show more". */
    async listConversations(before = null) {
        const t = this.t;
        const asked = (this.listAsked = (this.listAsked || 0) + 1);
        try {
            const page = await this.client.conversations({ query: this.query || '', before });
            if (asked !== this.listAsked) return;
            if (!before) this.list.innerHTML = '';
            this.list.querySelector('.load')?.remove();
            for (const item of page.conversations || []) this.list.append(this.row(item));
            if (!this.list.querySelector('li')) this.list.innerHTML = `<p class="note">${escape(this.query ? t.nothingFound : t.noConversations)}</p>`;
            if (page.next) {
                const more = document.createElement('button');
                more.type = 'button';
                more.className = 'btn light load';
                more.textContent = t.loadMore;
                more.addEventListener('click', () => this.listConversations(page.next));
                this.list.append(more);
            }
        } catch (error) {
            if (!before) this.list.innerHTML = `<p class="note">${escape(error.message || t.unavailable)}</p>`;
        }
    }

    /** One conversation in the list: its title, when, how many questions, and its menu (rename, delete). */
    row(item) {
        const t = this.t;
        const li = document.createElement('li');
        li.dataset.id = item.id;
        li.setAttribute('part', 'conversation');
        if (item.id === this.conversation) li.classList.add('current');
        const count = item.questions === 1 ? t.question : t.questions.replace('{n}', amount(Number(item.questions) || 0, 0));
        li.innerHTML = `<button type="button" class="pick"><span class="title">${escape(item.title || t.new)}</span><span class="meta">${escape(this.when(item.updated_at))}${item.questions ? ` · ${escape(count)}` : ''}</span></button>`
            + `<button type="button" class="dots" aria-label="${escape(t.more)}" aria-haspopup="true">⋯</button>`;
        li.querySelector('.pick').addEventListener('click', () => this.openConversation(item.id));
        li.querySelector('.dots').addEventListener('click', () => this.rowMenu(li, item));
        return li;
    }

    /** The row's menu under it: rename in place, or delete after a second click. */
    rowMenu(li, item) {
        const t = this.t;
        const open = li.querySelector('.row-menu');
        this.list.querySelectorAll('.row-menu').forEach((m) => m.remove());
        if (open) return;
        const menu = document.createElement('div');
        menu.className = 'row-menu';
        menu.innerHTML = `<button type="button" class="btn light rename">${escape(t.rename)}</button><button type="button" class="btn danger delete">${escape(t.delete)}</button>`;
        li.append(menu);
        menu.querySelector('.rename').addEventListener('click', () => {
            menu.innerHTML = `<input type="text" maxlength="80" value="${escape(item.title || '')}" aria-label="${escape(t.rename)}"><button type="button" class="btn save">${escape(t.save)}</button><button type="button" class="btn light cancel">${escape(t.cancel)}</button>`;
            const input = menu.querySelector('input');
            input.focus();
            input.select();
            const save = async () => {
                try {
                    const named = await this.client.rename(item.id, input.value);
                    li.replaceWith(this.row(named || { ...item, title: input.value }));
                } catch (error) { menu.innerHTML = `<span>${escape(error.message)}</span>`; }
            };
            menu.querySelector('.save').addEventListener('click', save);
            menu.querySelector('.cancel').addEventListener('click', () => menu.remove());
            input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') menu.remove(); });
        });
        menu.querySelector('.delete').addEventListener('click', () => {
            menu.innerHTML = `<span>${escape(t.deleteAsk)}</span><button type="button" class="btn danger yes">${escape(t.delete)}</button><button type="button" class="btn light no">${escape(t.cancel)}</button>`;
            menu.querySelector('.no').addEventListener('click', () => menu.remove());
            menu.querySelector('.yes').addEventListener('click', async () => {
                const current = item.id === this.conversation;
                try {
                    await this.client.remove(item.id);
                    li.remove();
                    if (current) this.greet();
                    if (!this.list.querySelector('li')) this.list.innerHTML = `<p class="note">${escape(t.noConversations)}</p>`;
                } catch (error) { menu.innerHTML = `<span>${escape(error.message)}</span>`; }
            });
        });
    }

    /** Opens an earlier conversation in the chat; on a small screen the list makes room for it. */
    async openConversation(id) {
        if (this.busy) return;
        try {
            const data = await this.client.open(id);
            this.log.innerHTML = '';
            for (const line of data.messages || []) {
                this.add(line.role, markdown(line.text));
                if (line.role === 'bot' && line.id) await this.reportLink(line.id);
            }
            if (!(data.messages || []).length) this.greet();
            this.markCurrent();
            if (matchMedia('(max-width: 640px)').matches) this.showList(false);
            this.input.focus();
        } catch (error) {
            this.add('error', escape(error.message || this.t.failed));
        }
    }

    /** Highlights the conversation in the chat. */
    markCurrent() {
        this.list?.querySelectorAll('li').forEach((li) => li.classList.toggle('current', li.dataset.id === this.conversation));
    }

    /** When a conversation was last used: the time for today, else the day, in the user's language. */
    when(at) {
        const date = new Date(at);
        if (Number.isNaN(date.getTime())) return '';
        const locale = this.settings.locale || navigator.language || undefined;
        const today = new Date().toDateString() === date.toDateString();
        try {
            return today ? date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString(locale, { day: 'numeric', month: 'short', ...(date.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
        } catch { return date.toISOString().slice(0, 10); }
    }

    add(kind, html) {
        const el = document.createElement('div');
        el.className = kind === 'user' || kind === 'bot' ? `msg ${kind}` : kind;
        el.setAttribute('part', kind === 'user' || kind === 'bot' ? `message ${kind}` : kind.split(' ')[0]);
        el.innerHTML = html;
        this.log.appendChild(el);
        this.log.scrollTop = this.log.scrollHeight;
        return el;
    }

    showFiles() {
        this.chips.innerHTML = this.files.map((f, i) => `<span class="chip">${escape(f.name)}<button type="button" data-i="${i}" aria-label="✕">✕</button></span>`).join('');
        this.chips.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.files.splice(Number(b.dataset.i), 1); this.showFiles(); }));
    }

    send(asked = null) {
        const text = (asked ?? this.input.value).trim();
        const files = asked === null ? this.files.splice(0) : [];
        if ((!text && !files.length) || this.busy) return;
        if (asked === null) { this.input.value = ''; this.input.style.height = 'auto'; this.showFiles(); }
        // the first message replaces the quick questions
        this.log.querySelector('.quick')?.remove();
        this.lastUser = this.add('user', markdown(text) + (files.length ? `<ul class="files">${files.map((f) => `<li>${escape(f.name)}</li>`).join('')}</ul>` : ''));
        this.post(files.length ? { message: text, files } : { message: text });
    }

    emit(name, detail) {
        this.dispatchEvent(new CustomEvent(`rekhu:${name}`, { detail, bubbles: true, composed: true }));
    }

    async post(payload) {
        this.busy = true;
        this.sendButton.disabled = true;
        let bubble = null;
        let text = '';
        let step = null;
        let answer = null;
        const actions = [];
        const endStep = () => { if (step) { step.classList.add('over'); step = null; } };
        try {
            await this.client.send(payload, (event) => {
                // what the server read of the files, under the user's message
                if (event.type === 'start' && Array.isArray(event.files) && event.files.length && this.lastUser) {
                    this.lastUser.querySelector('.files')?.remove();
                    this.lastUser.insertAdjacentHTML('beforeend', `<ul class="files">${event.files.map((f) => `<li>${escape(f.name)} · ${escape(f.about || '')}</li>`).join('')}</ul>`);
                }
                if (event.type === 'text') {
                    endStep();
                    if (!bubble) { bubble = this.add('bot', ''); text = ''; }
                    text += event.text;
                    bubble.innerHTML = markdown(text);
                    this.log.scrollTop = this.log.scrollHeight;
                }
                if (event.type === 'step') { endStep(); bubble = null; step = this.add('step', escape(event.label)); }
                if (event.type === 'card') { endStep(); bubble = null; this.card(event); }
                if (event.type === 'error') { endStep(); this.add('error', escape(event.message)); this.emit('error', event); }
                if (event.type === 'done' && event.message) answer = event.message;
                if (event.type === 'debug') actions.push(event);
            });
            if (actions.length) this.debug(actions);
            if (answer) await this.reportLink(answer);
        } catch (error) {
            if (actions.length) this.debug(actions);
            if (error.status === 401 || error.status === 419) this.emit('unauthorized', { status: error.status });
            this.add('error', escape(error.message || this.t.failed));
        } finally {
            endStep();
            this.busy = false;
            this.sendButton.disabled = false;
            if (this.hasHistory && this.panel.classList.contains('side-open')) this.listConversations();
        }
    }

    /** The developer view under an answer: a line with what the assistant ran, which opens the list of its actions. */
    debug(actions) {
        const t = this.t;
        const id = `debug-${Math.random().toString(36).slice(2, 8)}`;
        const box = this.add(actions.some(failedAction) ? 'debug failed' : 'debug',
            `<button type="button" class="debug-toggle" part="debug-toggle" aria-expanded="false" aria-controls="${id}">${escape(debugSummary(actions, t))}</button>`
            + `<ol class="debug-list" id="${id}" hidden>${actions.map((a) => debugAction(a, t)).join('')}</ol>`);
        const toggle = box.querySelector('button');
        const list = box.querySelector('ol');
        toggle.addEventListener('click', () => {
            list.hidden = !list.hidden;
            toggle.setAttribute('aria-expanded', String(!list.hidden));
            list.querySelectorAll('pre').forEach((pre) => { pre.scrollTop = 0; pre.scrollLeft = 0; });
        });
        list.querySelectorAll('.debug-copy').forEach((button, i) => button.addEventListener('click', async () => {
            const text = debugReport(actions[i]);
            try {
                await navigator.clipboard.writeText(text);
            } catch {
                const area = Object.assign(document.createElement('textarea'), { value: text });
                this.shadowRoot.appendChild(area);
                area.select();
                document.execCommand?.('copy');
                area.remove();
            }
            button.textContent = t.debugCopied;
            setTimeout(() => { button.textContent = t.debugCopy; }, 1500);
        }));
        return box;
    }

    /** What the server lets users report: its reasons and the comment limit; null when reports are off. */
    offer() {
        if (this.settings.report === false) return Promise.resolve(null);
        this.offered ??= this.client.history().then((d) => d.report || null, () => null);
        return this.offered;
    }

    /** "Report a problem" under the answer just added; it opens a small form in place. */
    async reportLink(id) {
        const offer = await this.offer();
        if (!offer?.reasons?.length) return;
        const t = this.t;
        const box = this.add('report', '');
        const link = () => {
            box.innerHTML = `<button type="button" class="report-link" part="report-link">⚑ ${escape(t.report)}</button>`;
            box.querySelector('button').addEventListener('click', () => form());
        };
        const form = () => {
            const max = Number(offer.max_comment) || 1000;
            const name = `reason-${id}-${Math.random().toString(36).slice(2, 8)}`;
            const reasons = offer.reasons.map((r, i) => `<label class="report-reason" part="report-reason"><input type="radio" name="${name}" value="${escape(r.key)}"${i === 0 ? ' checked' : ''}> ${escape(r.label)}</label>`).join('');
            box.innerHTML = `<form class="report-form" part="report-form" novalidate>
<fieldset><legend>${escape(t.reportTitle)}</legend>${reasons}</fieldset>
<label class="report-comment" part="report-comment"><textarea maxlength="${max}" rows="2" placeholder="${escape(t.reportPlaceholder)}" aria-label="${escape(t.reportPlaceholder)}"></textarea><span class="report-count" dir="ltr" aria-live="polite">0 / ${max}</span></label>
<div class="report-error" role="alert" hidden></div>
<div class="row"><button type="submit" class="btn" part="report-send">${escape(t.reportSend)}</button><button type="button" class="btn light" part="report-cancel">${escape(t.cancel)}</button></div>
</form>`;
            const el = box.querySelector('form');
            const comment = el.querySelector('textarea');
            const count = el.querySelector('.report-count');
            const error = el.querySelector('.report-error');
            const buttons = el.querySelectorAll('button');
            comment.addEventListener('input', () => { count.textContent = `${comment.value.length} / ${max}`; });
            el.querySelector('[part=report-cancel]').addEventListener('click', () => { link(); box.querySelector('button').focus(); });
            el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); link(); box.querySelector('button').focus(); } });
            el.addEventListener('submit', async (e) => {
                e.preventDefault();
                const reason = el.querySelector('input[type=radio]:checked')?.value;
                buttons.forEach((b) => { b.disabled = true; });
                error.hidden = true;
                try {
                    const { message } = await this.client.report({ message: id, reason, comment: comment.value.trim() || null });
                    box.innerHTML = `<span class="report-thanks" part="report-thanks" role="status">✓ ${escape(message)}</span>`;
                    this.emit('report', { message: id, reason });
                } catch (failure) {
                    error.textContent = failure.message || t.reportFailed;
                    error.hidden = false;
                    buttons.forEach((b) => { b.disabled = false; });
                }
            });
            el.querySelector('input[type=radio]:checked')?.focus();
            this.log.scrollTop = this.log.scrollHeight;
        };
        link();
    }

    /**
     * A card of the app's own kind (Card::make on the server): drawn by the renderer the page registered for that kind
     * (settings.cards[kind] or window.RekhuAssistant.cards[kind], a function of (data, card) giving HTML or an element),
     * else as a simple box: its title, text, rows ({label, value}) and buttons ({label, message}, which send that message).
     */
    ownCard(event) {
        const data = event.data || {};
        const shared = typeof window !== 'undefined' && window.RekhuAssistant ? (window.RekhuAssistant.cards || {}) : {};
        const render = (this.settings.cards || {})[event.kind] || shared[event.kind];
        const el = this.add(`card own ${escape(event.kind)}`, '');
        el.setAttribute('part', `card ${event.kind}`);
        if (typeof render === 'function') {
            const out = render(data, event);
            if (out instanceof Element) el.appendChild(out); else el.innerHTML = String(out ?? '');
        } else {
            const rows = Array.isArray(data.rows) ? data.rows.map((r) => `<dt>${escape(r.label ?? '')}</dt><dd>${escape(r.value ?? '')}</dd>`).join('') : '';
            const buttons = Array.isArray(data.buttons) ? data.buttons.filter((b) => b && b.label && b.message) : [];
            // a picture only as a data: URL the server sent (a proof of a page), never an address to load
            const picture = typeof data.image === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data.image) ? `<img class="picture" src="${data.image}" alt="${escape(data.alt || event.title || '')}">` : '';
            el.innerHTML = `${event.title || data.title ? `<div class="title">${escape(event.title || data.title)}</div>` : ''}${data.text ? `<div class="detail">${escape(data.text)}</div>` : ''}${picture}${rows ? `<dl class="rows">${rows}</dl>` : ''}`
                + (buttons.length ? `<div class="row">${buttons.map((b, i) => `<button class="btn ${i ? 'light' : ''}" data-say="${i}">${escape(b.label)}</button>`).join('')}</div>` : '');
            el.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => {
                if (this.busy) return;
                this.send(String(buttons[Number(b.dataset.say)].message));
            }));
        }
        this.emit('card', event);
    }

    /** The arrow on a link button points the way the text reads. */
    get arrow() {
        return getComputedStyle(this).direction === 'rtl' ? '←' : '→';
    }

    card(event) {
        if (!['page', 'done', 'failed', 'file', 'confirm'].includes(event.kind)) {
            this.ownCard(event);
            return;
        }
        if (event.kind === 'page') {
            this.add('card', `<div class="row"><a class="btn" href="${escape(event.url)}" target="_top">${escape(event.label)} ${this.arrow}</a></div>`);
        }
        if (event.kind === 'done' || event.kind === 'failed') {
            const link = event.url ? `<div class="row"><a class="btn light" href="${escape(event.url)}" target="_top">${escape(this.t.open)} ${this.arrow}</a></div>` : '';
            this.add(`card ${event.kind}`, `<div class="title">${event.kind === 'done' ? '✓' : '✕'} ${escape(event.title)}</div>${event.message ? `<div class="detail">${escape(event.message)}</div>` : ''}${link}`);
            // the app's data changed: a single page app refreshes what it shows
            if (event.kind === 'done') {
                this.emit('action', event);
                if (typeof this.settings.onAction === 'function') this.settings.onAction(event);
            }
        }
        if (event.kind === 'file') {
            // a signed link the server made for this user; only http(s) or the app's own paths become a link
            const href = /^(?:https?:\/\/|\/(?!\/))/i.test(String(event.url || '')) ? String(event.url) : null;
            const size = bytes(event.size);
            const name = String(event.name || '');
            const el = this.add('card file', `${event.title ? `<div class="title">${escape(event.title)}</div>` : ''}<div class="file">${FILE_ICON}<span>${escape(name)}</span>${size ? `<span class="file-size">${escape(size)}</span>` : ''}</div>`
                + (href ? `<div class="row"><a class="btn" part="file-link" href="${escape(href)}" download="${escape(name)}" target="_blank" rel="noopener">${escape(this.t.download)}</a></div>` : ''));
            el.setAttribute('part', 'card file');
        }
        if (event.kind === 'confirm') {
            // the server sends what the user reads; the assistant's sentence is shown as words, without a link to follow above the button,
            // and a row that is not a text is never drawn
            const rows = Object.entries(event.input || {}).filter(([, v]) => v !== null && typeof v !== 'object').map(([k, v]) => `<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`).join('');
            const el = this.add('card', `<div class="title">${escape(event.title)}</div>${event.message ? `<div class="detail said">${markdown(String(event.message)).replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, '$1')}</div>` : ''}${rows ? `<dl>${rows}</dl>` : ''}<div class="row"><button class="btn ${event.danger ? 'danger' : ''}" data-yes>${escape(this.t.confirm)}</button><button class="btn light" data-no>${escape(this.t.cancel)}</button></div>`);
            const buttons = el.querySelectorAll('button');
            el.querySelector('[data-yes]').addEventListener('click', () => {
                if (this.busy) return;
                buttons.forEach((b) => { b.disabled = true; });
                this.add('user', markdown(this.t.confirmed));
                this.post({ confirm: event.id });
            });
            el.querySelector('[data-no]').addEventListener('click', () => {
                if (this.busy) return;
                buttons.forEach((b) => { b.disabled = true; });
                this.add('user', markdown(this.t.cancelled));
                this.post({ message: 'No, cancel that.' });
            });
        }
    }
};

/** Registers <rekhu-assistant> once; does nothing outside a browser. */
function define() {
    if (typeof window === 'undefined' || !window.customElements) return;
    if (!customElements.get('rekhu-assistant')) customElements.define('rekhu-assistant', build());
}

/** Adds the assistant to the page (document.body unless "target" is given) and returns the element; call destroy() to remove it. */
function mount(options = {}) {
    if (typeof window === 'undefined') return null;
    define();
    const el = document.createElement('rekhu-assistant');
    el.configure(options);
    (options.target || document.body).appendChild(el);
    el.destroy = () => el.remove();
    return el;
}

define();
window.RekhuAssistant = { mount, define, createClient, markdown, renderMessage, renderChart, PROTOCOL, cards: (window.RekhuAssistant && window.RekhuAssistant.cards) || {} };
})();
