import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  PRESETS,
  build,
  extractSafeLink,
  interactiveHtml,
  isSpotlight,
  layout,
  listThemes,
  parseMarkdown,
  readThemeCss,
  svgFor,
  wrap,
} from './build.mjs';

function assertNoOverlap(nodes, size) {
  for (const a of nodes) {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= size.width && a.y + a.h <= size.height, `${a.id} out of bounds`);
    for (const b of nodes) {
      if (a === b) continue;
      assert.ok(
        a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y,
        `${a.id} overlaps ${b.id}`,
      );
    }
  }
}

test('Chinese headings, ordered lists, checkboxes and links retain hierarchy', () => {
  const t = parseMarkdown('# 根\n## 证据\n- 长度 10 mm\n  1. [x] 已核对\n### 引用\n- [原文](https://example.com)');
  assert.equal(t.nodes.length, 6);
  assert.equal(t.root.children[0].children[0].children[0].label, '[x] 已核对');
  assert.equal(t.nodes.at(-1).source, '[原文](https://example.com)');
  assert.equal(t.nodes.at(-1).url, 'https://example.com');
});

test('Unsupported content, invalid hierarchy and extra roots fail instead of losing content', () => {
  for (const s of [
    '# Root\nText',
    '# Root\n| a | b |',
    '# Root\n```js\nalert(1)\n```',
    '# Root\n# Other',
    '# Root\n- a\n    - skipped',
    '# Root\n### skipped',
    '# Root\n- ![image](x.png)',
  ]) {
    assert.throws(() => parseMarkdown(s));
  }
});

test('Large asymmetric hierarchy retains every node without overlapping boxes', () => {
  const md =
    '# Root\n' +
    Array.from(
      { length: 11 },
      (_, i) =>
        '## Branch ' +
        i +
        '\n' +
        Array.from(
          { length: i + 1 },
          (_, j) => '- 节点 ' + j + '\n  - 非常长的中文标签以及需要完整保留的条件和数据 123.45 MPa\n',
        ).join(''),
    ).join('');
  const t = parseMarkdown(md);
  const size = layout(t);
  assert.equal(t.nodes.length, 144);
  assertNoOverlap(t.nodes, size);
});

test('Markup in labels is escaped and unsafe URL schemes are rejected', () => {
  const t = parseMarkdown('# <script>alert(1)</script>\n- A & B\n- [Bad](javascript:alert(1))');
  const s = svgFor(t, layout(t), '');
  assert.ok(!s.includes('<script>'));
  assert.ok(s.includes('&lt;script&gt;'));
  assert.ok(s.includes('A &amp; B'));
  assert.equal(extractSafeLink('[Bad](javascript:alert(1))'), null);
  assert.equal(extractSafeLink('[Good](https://github.com/UHEARME)'), 'https://github.com/UHEARME');
  assert.ok(!s.includes('href="javascript:'));
  assert.ok(!s.includes('javascript:'));
});

test('Bilingual word-aware wrapping keeps English words intact', () => {
  const lines = wrap('Offline Interactive Architecture', 11.4);
  assert.ok(lines.every(line => !line.endsWith('Arch') && !line.startsWith('itecture')));
  assert.equal(lines.join(' '), 'Offline Interactive Architecture');
});

test('Right and left directional layouts keep all boxes valid and non-overlapping', () => {
  const md = '# Roadmap\n## Phase 1\n- Research\n  - Benchmarks\n## Phase 2\n- Launch\n## Phase 3\n- Growth';
  for (const mode of ['right', 'left']) {
    const t = parseMarkdown(md);
    const size = layout(t, { layout: mode });
    assertNoOverlap(t.nodes, size);
    for (const child of t.root.children) {
      if (mode === 'right') assert.ok(child.x > t.root.x + t.root.w);
      if (mode === 'left') assert.ok(child.x + child.w < t.root.x);
    }
  }
});

test('Consulting 16:9 slide mode renders elbow connectors, Action Title, footer, and spotlight nodes', () => {
  const md = [
    '---',
    'title: Q4 Growth Framework',
    'takeaway: Three MECE levers lift net retention by 18% while cutting CAC payback under 6 months',
    'footer: Source: Internal Cohort Audit (2026)',
    '---',
    '# Revenue Levers',
    '## Acquisition',
    '- ==Organic SEO (+42% YoY)==',
    '## Retention',
    '- [!] Enterprise Onboarding SLA',
  ].join('\n');
  const t = parseMarkdown(md);
  assert.equal(t.meta.takeaway.includes('18%'), true);
  assert.equal(isSpotlight('==Organic SEO=='), true);
  assert.equal(isSpotlight('[!] Key Risk'), true);
  const svg = svgFor(t, layout(t, { layout: 'right' }), readThemeCss('paper'), {
    connector: 'elbow',
    slide: '16:9',
  });
  assert.ok(svg.includes('width="1920" height="1080"'));
  assert.ok(svg.includes('id="slide-chrome"'));
  assert.ok(svg.includes('Three MECE levers'));
  assert.ok(svg.includes('data-spotlight="true"'));
  assert.ok(svg.includes(' Q'), 'elbow connector uses rounded orthogonal corners');
});

test('Transparent mode strips opaque ground rect for slide overlays', () => {
  const t = parseMarkdown('# Overlay\n## Pillar A\n- Point 1');
  const svg = svgFor(t, layout(t), readThemeCss('paper'), { transparent: true });
  assert.ok(!svg.includes('fill="var(--ground)"/><rect'));
});

test('Multi-accent mode applies distinct theme accent variables across top branches', () => {
  const t = parseMarkdown('# Hub\n## A\n- a1\n## B\n- b1\n## C\n- c1\n## D\n- d1');
  const svg = svgFor(t, layout(t), readThemeCss('paper'), { accent: 'multi' });
  assert.ok(svg.includes('var(--a1)'));
  assert.ok(svg.includes('var(--a2)'));
  assert.ok(svg.includes('var(--a3)'));
  assert.ok(svg.includes('var(--a4)'));
});

test('Interactive HTML embeds offline 8-theme switcher, live search, and strips CDN font imports', () => {
  const themes = listThemes();
  assert.equal(themes.length, 8);
  const allThemes = Object.fromEntries(themes.map(name => [name, readThemeCss(name)]));
  const t = parseMarkdown('# Demo\n## Alpha\n- Item 1');
  const size = layout(t);
  const svg = svgFor(t, size, allThemes.paper);
  const html = interactiveHtml(svg, t, size, allThemes.paper, { theme: 'paper', allThemes });
  assert.ok(!html.includes('fonts.googleapis.com'));
  assert.ok(html.includes('id="theme-select"'));
  assert.ok(html.includes('id="search"'));
  for (const name of themes) {
    assert.ok(html.includes(`data-theme="${name}"`), `missing theme ${name}`);
  }
});

test('End-to-end CLI presets, overwrite guard, --force, and transparent validation', () => {
  assert.deepEqual(Object.keys(PRESETS).sort(), ['academic', 'consulting', 'engineering', 'study']);
  const dir = mkdtempSync(join(tmpdir(), 'mindmap-studio-test-'));
  try {
    const mdPath = join(dir, 'sample.md');
    const outDir = join(dir, 'out');
    writeFileSync(mdPath, '# Test Map\n## Branch A\n- ==Key Finding==\n## Branch B\n- Point 2\n', 'utf8');
    const res = build([mdPath, '--out', outDir, '--preset', 'consulting', '--formats', 'none']);
    assert.equal(res.nodes, 5);
    assert.equal(res.theme, 'paper');
    assert.equal(res.layout, 'right');
    assert.equal(res.connector, 'elbow');
    assert.equal(res.slide, '16:9');
    assert.equal(res.width, 1920);
    assert.equal(res.height, 1080);
    const manifest = JSON.parse(readFileSync(join(outDir, 'manifest.json'), 'utf8'));
    assert.equal(manifest.preset, 'consulting');
    assert.throws(() => build([mdPath, '--out', outDir, '--formats', 'none']), /Refusing to overwrite/);
    assert.throws(() => build([mdPath, '--out', outDir, '--transparent', '--formats', 'pdf', '--force']), /only supported for PNG/);
    const forced = build([mdPath, '--out', outDir, '--preset', 'engineering', '--formats', 'none', '--force']);
    assert.equal(forced.theme, 'blueprint');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
