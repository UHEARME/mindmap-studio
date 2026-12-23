#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

export const VERSION = '1.0.0';
const skill = dirname(dirname(fileURLToPath(import.meta.url)));

export const PRESETS = {
  consulting: {
    theme: 'paper',
    layout: 'right',
    connector: 'elbow',
    accent: 'single',
    slide: '16:9',
  },
  academic: {
    theme: 'frost',
    layout: 'balanced',
    connector: 'curve',
    accent: 'single',
    slide: '16:9',
  },
  engineering: {
    theme: 'blueprint',
    layout: 'right',
    connector: 'elbow',
    accent: 'single',
    slide: '16:9',
  },
  study: {
    theme: 'sepia',
    layout: 'balanced',
    connector: 'curve',
    accent: 'multi',
    slide: 'auto',
  },
};

const escape = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

const plain = s =>
  s
    .replace(/^\s*\[!\]\s*/, '')
    .replace(/==(.+?)==/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');

export function extractSafeLink(source) {
  const m = String(source).match(/\[[^\]]+\]\(([^)\s]+)\)/);
  if (!m) return null;
  const url = m[1].trim();
  return /^https?:\/\//i.test(url) ? url : null;
}

export function isSpotlight(source) {
  return /^\s*\[!\]\s*/.test(source) || /==.+?==/.test(source);
}

export function listThemes() {
  return readdirSync(join(skill, 'themes'))
    .filter(n => n.endsWith('.css'))
    .map(n => n.slice(0, -4))
    .sort();
}

export function readThemeCss(name) {
  return readFileSync(join(skill, 'themes', `${name}.css`), 'utf8')
    .replace(/^@import[^\r\n]*$/gm, '')
    .trim();
}

function parseSimpleFrontmatter(lines) {
  const meta = {};
  for (const raw of lines) {
    const m = raw.match(/^([A-Za-z0-9_-]+)\s*:\s*(.+?)\s*$/);
    if (!m) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    meta[m[1]] = val;
  }
  return meta;
}

export function parseMarkdown(source) {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  let start = 0;
  let meta = {};
  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
    if (end < 0) throw new Error('Unclosed YAML frontmatter');
    meta = parseSimpleFrontmatter(lines.slice(1, end));
    start = end + 1;
  }
  let root;
  let headingStack = [];
  let listStack = [];
  let id = 0;
  const nodes = [];

  function make(label, parent, line) {
    if (!label.trim()) throw new Error(`Empty label at line ${line}`);
    const url = extractSafeLink(label);
    const spotlight = isSpotlight(label);
    const n = {
      id: `n${id++}`,
      label: plain(label),
      source: label,
      line,
      ...(spotlight ? { spotlight: true } : {}),
      ...(url ? { url } : {}),
      children: [],
    };
    if (parent) {
      parent.children.push(n);
      n.parent = parent.id;
    }
    nodes.push(n);
    return n;
  }

  for (let i = start; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim()) continue;
    if (/\t/.test(raw)) throw new Error(`Use spaces, not tabs, at line ${i + 1}`);
    const h = raw.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (h) {
      const level = h[1].length;
      if (level === 1) {
        if (root) throw new Error(`Exactly one H1 root required (line ${i + 1})`);
        root = make(h[2], null, i + 1);
        headingStack = [{ level: 1, node: root }];
      } else {
        if (!root) throw new Error(`H1 root required before line ${i + 1}`);
        while (headingStack.at(-1)?.level >= level) headingStack.pop();
        if (level !== headingStack.at(-1).level + 1) throw new Error(`Skipped heading level at line ${i + 1}`);
        const n = make(h[2], headingStack.at(-1).node, i + 1);
        headingStack.push({ level, node: n });
      }
      listStack = [];
      continue;
    }
    const b = raw.match(/^( *)(?:[-+*]|\d+[.)])\s+(.+)$/);
    if (!b || !root || /!\[/.test(b?.[2] ?? '')) {
      throw new Error(
        `Unsupported content at line ${i + 1}: ${raw.slice(0, 100)}. Convert explicitly to headings/bullets; preserve the original.`,
      );
    }
    const indent = b[1].length;
    if (indent % 2) throw new Error(`Use two-space list indentation at line ${i + 1}`);
    while (listStack.length && listStack.at(-1).indent >= indent) listStack.pop();
    if ((listStack.length ? listStack.at(-1).indent + 2 : 0) !== indent) {
      throw new Error(`Skipped list level at line ${i + 1}`);
    }
    const parent = listStack.at(-1)?.node ?? headingStack.at(-1).node;
    const n = make(b[2], parent, i + 1);
    listStack.push({ indent, node: n });
  }
  if (!root) throw new Error('One H1 root is required');
  return { root, nodes, meta };
}

function charWidth(ch) {
  return /[\u0000-\u007f]/.test(ch) ? 0.58 : 1;
}

function textWidth(str) {
  let w = 0;
  for (const ch of str) w += charWidth(ch);
  return w;
}

/**
 * Bilingual word-aware wrapper:
 * - Latin/ASCII words stay intact across line breaks unless a single token exceeds max width.
 * - CJK characters wrap naturally per character.
 */
export function wrap(text, max = 12) {
  const tokens = String(text).match(/\(?[A-Za-z0-9_./:+%-]+\)?|\s+|[^\sA-Za-z0-9_./:+%-]/g) ?? [];
  const lines = [];
  let line = '';
  let count = 0;

  const flush = () => {
    const trimmed = line.trimEnd();
    if (trimmed) lines.push(trimmed);
    line = '';
    count = 0;
  };

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      if (line && count + 0.35 <= max) {
        line += ' ';
        count += 0.35;
      }
      continue;
    }
    const tw = textWidth(token);
    if (count > 0 && count + tw > max) {
      flush();
    }
    if (tw > max) {
      for (const ch of token) {
        const cw = charWidth(ch);
        if (count > 0 && count + cw > max) flush();
        line += ch;
        count += cw;
      }
    } else {
      line += token;
      count += tw;
    }
  }
  flush();
  return lines.length ? lines : [''];
}

export function layout(tree, options = {}) {
  const mode = options.layout ?? 'balanced';
  if (!['balanced', 'right', 'left'].includes(mode)) {
    throw new Error(`Invalid layout "${mode}". Expected: balanced, right, left`);
  }
  const { root, nodes } = tree;
  const hGap = 320;
  const vGapChild = 20;
  const vGapBranch = 32;

  function measure(n, depth = 0, branchIndex = -1) {
    n.depth = depth;
    n.branchIndex = branchIndex;
    n.w = depth === 0 ? 284 : depth === 1 ? 256 : 246;
    const maxChars = depth === 0 ? 11.2 : depth === 1 ? 11.6 : 11.4;
    n.lines = wrap(n.label, maxChars);
    const lineH = depth === 0 ? 27 : 24;
    n.lineH = lineH;
    n.h = Math.max(depth === 0 ? 88 : depth === 1 ? 62 : 54, n.lines.length * lineH + 26);
    n.children.forEach((c, idx) => measure(c, depth + 1, depth === 0 ? idx : branchIndex));
    n.span = Math.max(
      n.h,
      n.children.reduce((a, c) => a + c.span, 0) + Math.max(0, n.children.length - 1) * vGapChild,
    );
  }
  measure(root);

  const groups = [[], []];
  const sizes = [0, 0];
  for (const n of root.children) {
    const side =
      mode === 'right' ? 1 : mode === 'left' ? 0 : sizes[0] <= sizes[1] ? 0 : 1;
    groups[side].push(n);
    sizes[side] += n.span + vGapBranch;
  }

  const maxSpan = Math.max(root.h, sizes[0], sizes[1]);
  const height = Math.max(520, maxSpan + 144);
  root.x = 0;
  root.y = height / 2 - root.h / 2;

  function place(n, side, top) {
    n.side = side;
    if (side === 1) {
      n.x = n.depth === 1 ? root.w + 72 : root.w + 72 + (n.depth - 1) * hGap;
    } else {
      n.x = n.depth === 1 ? -(n.w + 72) : -(n.w + 72) - (n.depth - 1) * hGap;
    }
    n.y = top + (n.span - n.h) / 2;
    const total =
      n.children.reduce((a, c) => a + c.span, 0) + Math.max(0, n.children.length - 1) * vGapChild;
    let y = top + (n.span - total) / 2;
    for (const c of n.children) {
      place(c, side, y);
      y += c.span + vGapChild;
    }
  }

  groups.forEach((g, side) => {
    if (!g.length) return;
    let y = (height - (sizes[side] - vGapBranch)) / 2;
    for (const n of g) {
      place(n, side, y);
      y += n.span + vGapBranch;
    }
  });

  const padX = 64;
  const minX = Math.min(...nodes.map(n => n.x)) - padX;
  const maxX = Math.max(...nodes.map(n => n.x + n.w)) + padX;
  const width = Math.max(820, maxX - minX);
  for (const n of nodes) n.x -= minX;
  return { width: Math.ceil(width), height: Math.ceil(height) };
}

const ACCENT_TOKENS = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--a4)'];

function accentFor(node, accentMode) {
  if (node.spotlight) return 'var(--a2)';
  if (accentMode !== 'multi' || node.branchIndex < 0) return 'var(--a1)';
  return ACCENT_TOKENS[node.branchIndex % ACCENT_TOKENS.length];
}

function connectorPath(sx, sy, ex, ey, style) {
  const mid = (sx + ex) / 2;
  if (style === 'elbow') {
    const r = Math.min(10, Math.abs(ex - sx) / 4, Math.abs(ey - sy) / 2);
    if (r < 1) return `M${sx} ${sy} L${ex} ${ey}`;
    const dirX = ex > sx ? 1 : -1;
    const dirY = ey > sy ? 1 : -1;
    return [
      `M${sx} ${sy}`,
      `L${mid - dirX * r} ${sy}`,
      `Q${mid} ${sy} ${mid} ${sy + dirY * r}`,
      `L${mid} ${ey - dirY * r}`,
      `Q${mid} ${ey} ${mid + dirX * r} ${ey}`,
      `L${ex} ${ey}`,
    ].join(' ');
  }
  return `M${sx} ${sy} C${mid} ${sy} ${mid} ${ey} ${ex} ${ey}`;
}

export function svgFor(tree, size, css, options = {}) {
  const accentMode = options.accent ?? 'single';
  const connectorStyle = options.connector ?? 'curve';
  const transparent = Boolean(options.transparent);
  const slide = options.slide ?? 'auto';
  const takeaway = options.takeaway ?? tree.meta?.takeaway ?? tree.meta?.subtitle ?? '';
  const footer = options.footer ?? tree.meta?.footer ?? tree.meta?.source ?? '';

  if (!['curve', 'elbow'].includes(connectorStyle)) {
    throw new Error(`Invalid connector "${connectorStyle}". Expected: curve, elbow`);
  }
  if (!['auto', '16:9', '4:3'].includes(slide)) {
    throw new Error(`Invalid slide aspect "${slide}". Expected: auto, 16:9, 4:3`);
  }

  const { nodes, root } = tree;
  const byId = new Map(nodes.map(n => [n.id, n]));

  const paths = nodes
    .filter(n => n.parent)
    .map(n => {
      const p = byId.get(n.parent);
      const right = n.side === 1;
      const sx = p.x + (right ? p.w : 0);
      const sy = p.y + p.h / 2;
      const ex = n.x + (right ? 0 : n.w);
      const ey = n.y + n.h / 2;
      const stroke = accentFor(n, accentMode);
      const sw = n.spotlight ? '2.6' : n.depth === 1 ? '2.4' : '1.8';
      const op = n.spotlight ? '.92' : n.depth === 1 ? '.74' : '.52';
      const d = connectorPath(sx, sy, ex, ey, connectorStyle);
      return `<path data-child="${n.id}" d="${d}" fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"/>`;
    })
    .join('');

  const boxes = nodes
    .map(n => {
      const isRoot = n === root;
      const isL1 = n.depth === 1;
      const spot = Boolean(n.spotlight) && !isRoot;
      const accent = accentFor(n, accentMode);
      const rx = isRoot ? 22 : isL1 ? 14 : 11;
      const fill = isRoot ? 'var(--a1)' : 'var(--surface)';
      const stroke = isRoot ? 'var(--a1)' : spot ? 'var(--a2)' : isL1 ? accent : 'var(--line)';
      const strokeW = spot ? '2.4' : isL1 ? '1.6' : '1.2';
      const textFill = isRoot ? 'var(--ground)' : 'var(--ink)';
      const fontSize = isRoot ? 21 : isL1 ? 18 : 16.5;
      const fontWeight = isRoot ? 700 : isL1 || spot ? 600 : 400;
      const lineH = n.lineH ?? (isRoot ? 27 : 24);
      const startY = n.y + (n.h - n.lines.length * lineH) / 2 + lineH * 0.76;
      const filterAttr = isRoot || isL1 || spot ? ' filter="url(#card-shadow)"' : '';
      const stripe =
        isL1 || spot
          ? `<rect x="${n.side === 1 ? n.x + 1 : n.x + n.w - 6}" y="${n.y + 8}" width="5" height="${n.h - 16}" rx="2.5" fill="${accent}"/>`
          : '';
      const spotGlow = spot
        ? `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" fill="var(--a2)" fill-opacity=".08" pointer-events="none"/>`
        : '';
      const dot = n.children.length
        ? `<circle class="fold-dot" cx="${n.side === 0 ? n.x + 11 : n.x + n.w - 11}" cy="${n.y + 11}" r="3.4" fill="${isRoot ? 'var(--ground)' : accent}" fill-opacity=".85"/>`
        : '';
      const linkBadge = n.url
        ? `<a href="${escape(n.url)}" target="_blank" rel="noopener noreferrer" class="node-link" aria-label="Open link"><title>${escape(n.url)}</title><text x="${n.side === 0 ? n.x + n.w - 14 : n.x + 14}" y="${n.y + 16}" text-anchor="middle" font-size="11" fill="${isRoot ? 'var(--ground)' : accent}">↗</text></a>`
        : '';
      const branchAttrs = n.children.length
        ? ' class="node branch" tabindex="0" role="button" aria-expanded="true"'
        : ' class="node"';
      const tspans = n.lines
        .map((l, i) => `<tspan x="${n.x + n.w / 2}" y="${(startY + i * lineH).toFixed(1)}">${escape(l)}</tspan>`)
        .join('');
      return `<g data-node="${n.id}" data-depth="${n.depth}"${spot ? ' data-spotlight="true"' : ''}${branchAttrs} aria-label="${escape(n.label)}"><title>${escape(n.label)}</title><rect class="card" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"${filterAttr}/>${spotGlow}${stripe}<text text-anchor="middle" fill="${textFill}" font-size="${fontSize}" font-weight="${fontWeight}">${tspans}</text>${dot}${linkBadge}</g>`;
    })
    .join('');

  let outW = size.width;
  let outH = size.height;
  let sceneTransform = '';
  let chrome = '';

  if (slide !== 'auto') {
    outW = slide === '16:9' ? 1920 : 1600;
    outH = slide === '16:9' ? 1080 : 1200;
    const headerH = takeaway ? 132 : 84;
    const footerH = footer ? 52 : 32;
    const pad = 44;
    const availW = outW - pad * 2;
    const availH = outH - headerH - footerH - pad;
    const fitScale = Math.min(availW / size.width, availH / size.height, 1.35);
    const tx = (outW - size.width * fitScale) / 2;
    const ty = headerH + (availH - size.height * fitScale) / 2;
    sceneTransform = ` transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${fitScale.toFixed(4)})"`;

    const slideTitle = tree.meta?.title || root.label;
    chrome = `<g id="slide-chrome">` +
      `<rect x="56" y="34" width="6" height="${takeaway ? 72 : 38}" rx="3" fill="var(--a1)"/>` +
      `<text x="76" y="64" fill="var(--ink)" font-size="30" font-weight="700">${escape(slideTitle)}</text>` +
      (takeaway
        ? `<text x="76" y="99" fill="var(--ink-dim)" font-size="19" font-weight="400">${escape(takeaway)}</text>`
        : '') +
      `<line x1="56" y1="${headerH - 8}" x2="${outW - 56}" y2="${headerH - 8}" stroke="var(--line)" stroke-width="1.2"/>` +
      (footer
        ? `<text x="56" y="${outH - 22}" fill="var(--ink-faint)" font-size="14">${escape(footer)}</text>`
        : '') +
      `</g>`;
  }

  const background = transparent
    ? ''
    : `<rect width="100%" height="100%" fill="var(--ground)"/><rect width="100%" height="100%" fill="url(#dot-grid)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${outW} ${outH}" aria-label="${escape(root.label)}"><defs><pattern id="dot-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="var(--dot)"/></pattern><filter id="card-shadow" x="-12%" y="-16%" width="124%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000000" flood-opacity="0.14"/></filter></defs><style>${css}\ntext{font-family:"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Segoe UI",Arial,sans-serif}.branch{cursor:pointer}.branch:focus .card{stroke:var(--a2);stroke-width:3}.node.dim{opacity:.22}.node.match .card{stroke:var(--a2);stroke-width:3}.node-link{cursor:pointer}</style>${background}${chrome}<g id="scene"${sceneTransform}>${paths}${boxes}</g></svg>`;
}

export function interactiveHtml(svg, tree, size, css, options = {}) {
  const initialTheme = options.theme ?? 'paper';
  const allThemes = options.allThemes ?? { [initialTheme]: css };
  const themeNames = Object.keys(allThemes).sort();
  const viewW = options.viewWidth ?? size.width;
  const viewH = options.viewHeight ?? size.height;

  const themeBlocks = themeNames
    .map(name => allThemes[name].replace(/:root\s*\{/, `:root[data-theme="${name}"] {`))
    .join('\n');

  const data = JSON.stringify(
    tree.nodes.map(n => ({
      id: n.id,
      parent: n.parent ?? null,
      depth: n.depth,
      label: n.label,
      children: n.children.map(c => c.id),
    })),
  ).replace(/</g, '\\u003c');

  const themeOptions = themeNames
    .map(t => `<option value="${escape(t)}"${t === initialTheme ? ' selected' : ''}>${escape(t)}</option>`)
    .join('');

  return `<!doctype html>
<html lang="zh-CN" data-theme="${escape(initialTheme)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(tree.root.label)} · Mindmap Studio</title>
<style>
${css}
${themeBlocks}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:14px "Microsoft YaHei","PingFang SC","Segoe UI",Arial,sans-serif;overflow:hidden}
nav{height:56px;display:flex;align-items:center;gap:8px;padding:8px 16px;border-bottom:1px solid var(--line);background:var(--surface)}
nav .title{font-weight:700;margin-right:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}
button,select,input{background:var(--ground);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:6px 10px;font:inherit;font-size:13px}
button,select{cursor:pointer}
button:hover,select:hover{border-color:var(--a1)}
input[type="search"]{width:180px;outline:none}
input[type="search"]:focus{border-color:var(--a1)}
.sep{width:1px;height:22px;background:var(--line);margin:0 2px}
#match-count{font-size:12px;color:var(--ink-dim);min-width:44px}
.hint{margin-left:auto;font-size:12px;color:var(--ink-dim);white-space:nowrap}
svg{display:block;width:100vw;height:calc(100vh - 56px);touch-action:none}
@media(max-width:960px){.hint{display:none}}
@media(max-width:680px){nav .title{display:none}input[type="search"]{width:120px}}
</style>
</head>
<body>
<nav>
  <span class="title" title="${escape(tree.root.label)}">${escape(tree.root.label)}</span>
  <input id="search" type="search" placeholder="Search / 搜索 (/)" aria-label="Search nodes">
  <span id="match-count"></span>
  <span class="sep"></span>
  <select id="theme-select" aria-label="Theme">${themeOptions}</select>
  <button id="fit" title="Reset view (0)">Fit / 适应</button>
  <button id="zoom-in" title="Zoom in (+)">+</button>
  <button id="zoom-out" title="Zoom out (-)">−</button>
  <button id="expand">Expand / 展开</button>
  <button id="collapse-l1">Overview / 概览</button>
  <button id="download-svg">SVG</button>
  <span class="hint">Click fold · Wheel zoom · Drag pan · / search</span>
</nav>
${svg}
<script>
const nodes = ${data};
const byId = new Map(nodes.map(n => [n.id, n]));
const closed = new Set();
const svg = document.querySelector('svg');
const initialView = [0, 0, ${viewW}, ${viewH}];
let view = [...initialView];

function updateView() { svg.setAttribute('viewBox', view.join(' ')); }

function zoomBy(factor) {
  const w = view[2] * factor;
  if (w < 120 || w > ${viewW} * 12) return;
  const h = view[3] * factor;
  view = [view[0] + (view[2] - w) / 2, view[1] + (view[3] - h) / 2, w, h];
  updateView();
}

function visibility() {
  const hidden = new Set();
  for (const n of nodes) {
    if (n.parent && (hidden.has(n.parent) || closed.has(n.parent))) hidden.add(n.id);
    const el = document.querySelector('[data-node="' + n.id + '"]');
    if (el) {
      el.style.display = hidden.has(n.id) ? 'none' : '';
      if (n.children.length) el.setAttribute('aria-expanded', String(!closed.has(n.id)));
    }
    const edge = document.querySelector('[data-child="' + n.id + '"]');
    if (edge) edge.style.display = hidden.has(n.id) ? 'none' : '';
  }
}

function toggle(id) {
  closed.has(id) ? closed.delete(id) : closed.add(id);
  visibility();
}

for (const el of document.querySelectorAll('.branch')) {
  el.addEventListener('click', e => {
    if (e.target.closest('.node-link')) return;
    if (!moved) toggle(el.dataset.node);
  });
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(el.dataset.node); }
  });
}

document.getElementById('fit').onclick = () => { view = [...initialView]; updateView(); };
document.getElementById('zoom-in').onclick = () => zoomBy(1 / 1.18);
document.getElementById('zoom-out').onclick = () => zoomBy(1.18);
document.getElementById('expand').onclick = () => { closed.clear(); visibility(); };
document.getElementById('collapse-l1').onclick = () => {
  closed.clear();
  for (const n of nodes) if (n.depth === 1 && n.children.length) closed.add(n.id);
  visibility();
};

const themeSelect = document.getElementById('theme-select');
themeSelect.onchange = () => {
  document.documentElement.setAttribute('data-theme', themeSelect.value);
};

const searchInput = document.getElementById('search');
const matchCount = document.getElementById('match-count');
function applySearch() {
  const q = searchInput.value.trim().toLowerCase();
  const els = document.querySelectorAll('[data-node]');
  if (!q) {
    els.forEach(el => { el.classList.remove('match', 'dim'); });
    matchCount.textContent = '';
    return;
  }
  let hits = 0;
  for (const n of nodes) {
    const el = document.querySelector('[data-node="' + n.id + '"]');
    if (!el) continue;
    if (n.label.toLowerCase().includes(q)) {
      hits++;
      el.classList.add('match');
      el.classList.remove('dim');
      let p = n.parent;
      while (p) { closed.delete(p); p = byId.get(p)?.parent ?? null; }
    } else {
      el.classList.remove('match');
      el.classList.add('dim');
    }
  }
  visibility();
  matchCount.textContent = hits + '/' + nodes.length;
}
searchInput.addEventListener('input', applySearch);

document.getElementById('download-svg').onclick = () => {
  const clone = svg.cloneNode(true);
  const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mindmap.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

svg.addEventListener('wheel', e => {
  e.preventDefault();
  zoomBy(e.deltaY > 0 ? 1.12 : 1 / 1.12);
}, { passive: false });

let drag = null, moved = false;
svg.addEventListener('pointerdown', e => {
  if (e.target.closest('.node-link')) return;
  moved = false;
  drag = { x: e.clientX, y: e.clientY, v: [...view] };
});
window.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
  const scale = Math.max(view[2] / svg.clientWidth, view[3] / svg.clientHeight);
  view = [drag.v[0] - dx * scale, drag.v[1] - dy * scale, view[2], view[3]];
  updateView();
});
window.addEventListener('pointerup', () => { drag = null; });

window.addEventListener('keydown', e => {
  if (document.activeElement === searchInput) {
    if (e.key === 'Escape') { searchInput.value = ''; applySearch(); searchInput.blur(); }
    return;
  }
  if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault(); searchInput.focus();
  } else if (e.key === '+' || e.key === '=') zoomBy(1 / 1.18);
  else if (e.key === '-') zoomBy(1.18);
  else if (e.key === '0') { view = [...initialView]; updateView(); }
});
</script>
</body>
</html>`;
}

const HELP_TEXT = `Mindmap Studio v${VERSION} — Slide-Ready & Offline Interactive Mindmaps from One Markdown

Usage:
  node scripts/build.mjs <input.md> --out <dir> [options]

Options:
  --out <dir>              Output directory (required)
  --preset <name>          Audience preset: consulting | academic | engineering | study
  --theme <name>           Visual theme (default: paper). Run --list-themes to see all 8
  --layout <mode>          Layout direction: balanced | right | left (default: balanced)
  --connector <style>      Connector style: curve | elbow (default: curve)
  --accent <mode>          Branch accent mode: single | multi (default: single)
  --slide <aspect>         Canvas framing: auto | 16:9 | 4:3 (default: auto)
  --takeaway <text>        Action title / subtitle for slide mode (overrides frontmatter)
  --footer <text>          Source or citation footer for slide mode
  --transparent            Export PNG with alpha-transparent background (for PPT/Keynote)
  --formats <list|none>    Comma-separated: png,pdf,jpg or none (default: png)
  --scale <number>         Raster scale factor between 0.5 and 4 (default: 2)
  --force                  Allow overwriting existing outputs in --out
  --list-themes            Print all built-in themes and exit
  --list-presets           Print all audience presets and exit
  --version                Print version and exit
  --help                   Show this help text and exit`;

export function build(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(HELP_TEXT);
    return { help: true };
  }
  if (argv.includes('--version') || argv.includes('-v')) {
    console.log(VERSION);
    return { version: VERSION };
  }
  if (argv.includes('--list-themes')) {
    const themes = listThemes();
    console.log(themes.join('\n'));
    return { themes };
  }
  if (argv.includes('--list-presets')) {
    console.log(JSON.stringify(PRESETS, null, 2));
    return { presets: PRESETS };
  }

  const input = argv[0];
  const opts = {
    out: null,
    preset: null,
    theme: null,
    layout: null,
    connector: null,
    accent: null,
    slide: null,
    takeaway: null,
    footer: null,
    formats: 'png',
    scale: '2',
    transparent: false,
    force: false,
  };

  if (!input || input.startsWith('--')) {
    throw new Error(
      'Usage: node build.mjs input.md --out directory [--preset consulting|academic|engineering|study] [--theme paper] [--layout balanced|right|left] [--connector curve|elbow] [--slide auto|16:9|4:3] [--transparent] [--formats png,pdf,jpg|none]',
    );
  }

  for (let i = 1; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) throw new Error('Unexpected positional argument: ' + token);
    if (token === '--force') { opts.force = true; continue; }
    if (token === '--transparent') { opts.transparent = true; continue; }
    const eq = token.indexOf('=');
    const key = eq > 0 ? token.slice(2, eq) : token.slice(2);
    if (!(key in opts) || key === 'force' || key === 'transparent') {
      throw new Error('Unknown option: ' + token);
    }
    const val = eq > 0 ? token.slice(eq + 1) : argv[++i];
    if (val === undefined) throw new Error('Incomplete option: ' + token);
    opts[key] = val;
  }

  if (opts.preset && !(opts.preset in PRESETS)) {
    throw new Error(`Unknown preset "${opts.preset}". Available: ${Object.keys(PRESETS).join(', ')}`);
  }
  const base = opts.preset ? PRESETS[opts.preset] : {};
  const theme = opts.theme ?? base.theme ?? 'paper';
  const layoutMode = opts.layout ?? base.layout ?? 'balanced';
  const connector = opts.connector ?? base.connector ?? 'curve';
  const accent = opts.accent ?? base.accent ?? 'single';
  const slide = opts.slide ?? base.slide ?? 'auto';

  if (!opts.out) throw new Error('--out directory is required');
  if (!['balanced', 'right', 'left'].includes(layoutMode)) {
    throw new Error('Layout must be one of: balanced, right, left');
  }
  if (!['curve', 'elbow'].includes(connector)) {
    throw new Error('Connector must be one of: curve, elbow');
  }
  if (!['single', 'multi'].includes(accent)) {
    throw new Error('Accent must be one of: single, multi');
  }
  if (!['auto', '16:9', '4:3'].includes(slide)) {
    throw new Error('Slide aspect must be one of: auto, 16:9, 4:3');
  }

  const formats = opts.formats === 'none' ? [] : [...new Set(opts.formats.split(',').filter(Boolean))];
  if (formats.some(f => !['png', 'pdf', 'jpg'].includes(f))) {
    throw new Error('Formats: png,pdf,jpg or none');
  }
  if (opts.transparent && formats.some(f => f !== 'png')) {
    throw new Error('--transparent is only supported for PNG output (use --formats png or --formats none)');
  }
  const scale = Number(opts.scale);
  if (!Number.isFinite(scale) || scale < 0.5 || scale > 4) {
    throw new Error('Scale must be between 0.5 and 4');
  }
  const themes = listThemes();
  if (!themes.includes(theme)) {
    throw new Error('Themes: ' + themes.join(', '));
  }

  const source = readFileSync(resolve(input), 'utf8');
  const tree = parseMarkdown(source);
  const size = layout(tree, { layout: layoutMode });
  const canvasSize =
    slide === '16:9' ? { width: 1920, height: 1080 } : slide === '4:3' ? { width: 1600, height: 1200 } : size;
  const out = resolve(opts.out);

  const names = [
    'mindmap.md',
    'mindmap.json',
    'mindmap.svg',
    'mindmap.html',
    'poster.html',
    'manifest.json',
    ...formats.map(f => 'mindmap.' + f),
  ];
  if (!opts.force) {
    for (const n of names) {
      if (existsSync(join(out, n))) {
        throw new Error('Refusing to overwrite ' + join(out, n) + ' (pass --force to overwrite)');
      }
    }
  }

  const css = readThemeCss(theme);
  const allThemes = Object.fromEntries(themes.map(t => [t, readThemeCss(t)]));
  const svgOpts = {
    accent,
    connector,
    slide,
    transparent: opts.transparent,
    takeaway: opts.takeaway ?? undefined,
    footer: opts.footer ?? undefined,
  };
  const svg = svgFor(tree, size, css, svgOpts);
  const interactiveSvg = opts.transparent
    ? svgFor(tree, size, css, { ...svgOpts, transparent: false })
    : svg;

  mkdirSync(out, { recursive: true });
  const save = (name, content) => writeFileSync(join(out, name), content, 'utf8');
  save('mindmap.md', source);
  save('mindmap.json', JSON.stringify(tree.root, null, 2));
  save('mindmap.svg', svg);
  save(
    'mindmap.html',
    interactiveHtml(interactiveSvg, tree, size, css, {
      theme,
      allThemes,
      viewWidth: canvasSize.width,
      viewHeight: canvasSize.height,
    }),
  );
  save(
    'poster.html',
    `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escape(tree.root.label)}</title><style>*{margin:0;padding:0}body{width: ${canvasSize.width}px; height: ${canvasSize.height}px;overflow:hidden;${opts.transparent ? 'background:transparent' : ''}}svg{display:block}</style></head><body>${svg}</body></html>`,
  );

  const manifest = {
    version: VERSION,
    source: resolve(input),
    source_sha256: createHash('sha256').update(source).digest('hex'),
    preset: opts.preset ?? 'custom',
    theme,
    layout: layoutMode,
    connector,
    accent,
    slide,
    transparent: opts.transparent,
    nodes: tree.nodes.length,
    canvas: canvasSize,
    scale,
    requested_formats: formats,
    rendered_formats: [],
    status: 'sources-generated',
  };
  save('manifest.json', JSON.stringify(manifest, null, 2));

  for (const fmt of formats) {
    if (canvasSize.width * canvasSize.height * (fmt === 'pdf' ? 1 : scale * scale) > 80_000_000) {
      throw new Error('Canvas exceeds 80 megapixels. Sources are saved; lower --scale or export branch views.');
    }
    const args = [join(skill, 'scripts', 'render.mjs'), join(out, 'poster.html'), join(out, 'mindmap.' + fmt)];
    if (fmt !== 'pdf') args.push('--scale', String(scale));
    if (opts.transparent && fmt === 'png') args.push('--transparent');
    const r = spawnSync(process.execPath, args, { stdio: 'inherit', windowsHide: true });
    if (r.error || r.status !== 0) {
      manifest.status = 'render-failed';
      manifest.failed_format = fmt;
      save('manifest.json', JSON.stringify(manifest, null, 2));
      throw new Error('Render failed: ' + fmt + '; editable sources remain in ' + out);
    }
    manifest.rendered_formats.push(fmt);
    save('manifest.json', JSON.stringify(manifest, null, 2));
  }

  manifest.status = formats.length ? 'rendered-needs-visual-review' : 'sources-generated';
  save('manifest.json', JSON.stringify(manifest, null, 2));
  const summary = {
    output: out,
    nodes: tree.nodes.length,
    preset: opts.preset ?? 'custom',
    theme,
    layout: layoutMode,
    connector,
    accent,
    slide,
    transparent: opts.transparent,
    ...canvasSize,
    formats,
  };
  console.log(JSON.stringify(summary));
  return summary;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    build(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
