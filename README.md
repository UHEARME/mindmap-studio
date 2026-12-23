<div align="center">

# Mindmap Studio

**One Markdown Source → Slide-Ready 16:9 PPT Mindmaps, Transparent PNGs, Vector SVGs, PDFs & Offline Interactive HTML**

*Zero-CDN · 8 Editorial Themes · 4 Specialized Audience Presets · Standalone CLI + AI Agent Skill*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](package.json)
[![CI](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml)
[![Themes](https://img.shields.io/badge/Editorial_Themes-8-8A2BE2)](#eight-editorial-themes)
[![AI Agent Skill](https://img.shields.io/badge/AI_Agent_Skill-Claude%20%7C%20Codex%20%7C%20Antigravity-0F172A)](#use-as-an-ai-agent-skill)

**English** · [简体中文](README_CN.md)

</div>

---

> Most mindmap tools produce messy rainbow spider-webs that shrink into unreadable blobs when pasted into PowerPoint, Keynote, or LaTeX Beamer.
> **Mindmap Studio** treats Markdown as a single source of truth and renders **publication-grade, presentation-ready diagrams** tailored to consultants, researchers, engineers, and technical learners — completely offline, with zero external npm dependencies for core layout & HTML output.

<p align="center">
  <img src="assets/hero-consulting.png" alt="Mindmap Studio Consulting 16:9 Slide Preset with Action Title and Elbow Connectors" width="100%"/>
  <em>Consulting Preset (<code>--preset consulting</code>): 16:9 slide framing, McKinsey-style Action Title, MECE right-flow layout, orthogonal elbow connectors &amp; <code>==spotlight==</code> key findings.</em>
</p>

<p align="center">
  <img src="assets/hero-blueprint.png" alt="Mindmap Studio Engineering Blueprint 16:9 Slide Preset" width="100%"/>
  <em>Engineering Preset (<code>--preset engineering</code>): Blueprint drafting grid, 16:9 architecture tree &amp; spotlight bottleneck nodes.</em>
</p>

---

## Built for Specialized Audiences (4 One-Click Presets)

| Preset | Designed For | Visual System | Specialized Advantage |
| :--- | :--- | :--- | :--- |
| **`--preset consulting`** | Strategy consultants, PMs, executive decks | `paper` + Right MECE tree + `elbow` connectors + `16:9` slide frame | Auto-renders a full-sentence **Action Title** (`takeaway`) + source footer + restrained single-color palette with `==spotlight==` emphasis on key levers |
| **`--preset academic`** | Researchers, PhD defenses, literature reviews | `frost` + Balanced layout + `16:9` slide frame + citation footer | Preserves numbers, units, and evidence structure verbatim; drops straight into PowerPoint, Keynote, Marp, Slidev, or Beamer |
| **`--preset engineering`** | Staff engineers, system RFCs, incident trees | `blueprint` drafting grid + Right flow + `elbow` connectors + `16:9` | Crisp technical drafting aesthetics for system architectures, latency breakdowns, and design reviews |
| **`--preset study`** | Reading notes, exam prep, knowledge bases | `sepia` warm paper + Balanced layout + Multi-accent + Offline HTML | Single-file zero-CDN HTML viewer with **live search (`/`)**, branch folding, overview toggle, and **instant 8-theme switching** |

---

## Eight Editorial Themes

<p align="center">
  <img src="assets/themes-gallery.png" alt="Mindmap Studio 8 Built-in Editorial Themes Gallery" width="100%"/>
</p>

Every output artifact (`mindmap.html`) embeds **all 8 themes offline** — switch live between `paper`, `frost`, `blueprint`, `slate`, `ember`, `terminal`, `neon`, and `sepia` right in your browser without re-running the CLI.

---

## Why Mindmap Studio?

| Capability | Mindmap Studio | Online SaaS Mindmaps | Plain Markmap |
| :--- | :---: | :---: | :---: |
| **Single Markdown → MD / JSON / SVG / HTML / PNG / PDF** | ✅ | ❌ (export locked) | ⚠️ Partial |
| **16:9 PPT Slide Frame + Action Title + Citation Footer** | ✅ | ❌ | ❌ |
| **Alpha-Transparent Retina PNG (`--transparent`) for Slide Masters** | ✅ | ⚠️ Paid tier | ❌ |
| **Orthogonal Consulting Connectors (`--connector elbow`)** | ✅ | ⚠️ Manual | ❌ |
| **Spotlight Key-Finding Nodes (`==highlight==` / `[!]`)** | ✅ | ⚠️ Manual | ❌ |
| **100% Offline, Zero CDN, Zero Data Upload** | ✅ | ❌ | ⚠️ Partial |
| **Bilingual CJK + English Word-Boundary Wrapping** | ✅ | ⚠️ Mixed | ⚠️ Mixed |
| **Strict Lossless Parser (Fails Fast Instead of Silently Dropping Text)** | ✅ | ❌ | ❌ |
| **Drop-In AI Agent Skill (`SKILL.md`)** | ✅ | ❌ | ❌ |

---

## 30-Second Quick Start

### Requirements
- **Node.js 18+** (zero `npm install` needed for Markdown → SVG / JSON / Offline Interactive HTML)
- Local **Chrome or Edge** only when exporting raster `png`, `jpg`, or `pdf` (override with `CHROME_PATH` if needed)

### Clone & Run

```bash
git clone https://github.com/UHEARME/mindmap-studio.git
cd mindmap-studio

# 1. Consulting 16:9 MECE slide (Paper theme + Elbow connectors + Action Title)
node scripts/build.mjs examples/consulting-growth.mindmap.md --out outputs/consulting --preset consulting --formats png

# 2. Engineering 16:9 Blueprint architecture diagram
node scripts/build.mjs examples/engineering-rfc.mindmap.md --out outputs/engineering --preset engineering --formats png

# 3. Transparent 2x Retina PNG for dropping onto existing PPT / Keynote / Beamer slides
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/overlay --theme frost --layout right --connector elbow --transparent --formats png

# 4. Pure offline interactive HTML + SVG + JSON (zero browser needed)
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/offline --preset study --formats none
```

### Markdown Syntax & Frontmatter

```markdown
---
title: Enterprise Growth Strategy (MECE)
takeaway: Three focused levers expand Net Revenue Retention by +18 pts while keeping CAC payback under 6 months
footer: Source: Internal Cohort Audit (2026)
---
# Revenue Growth
## Acquisition
- Organic Developer SEO
- ==Partner Co-Selling (+42% Pipeline)==
## Retention
- [!] Usage-Based Tiering
- [Documentation](https://github.com/UHEARME/mindmap-studio)
```

- Use `==text==` or `[!]` prefix to highlight **1–2 key findings** in the theme's focal accent (`--a2`).
- Every run outputs a traceable bundle in `--out`: `mindmap.md`, `mindmap.json`, `mindmap.svg`, `mindmap.html` (interactive offline viewer with `/` search, live 8-theme dropdown, zoom/pan, overview fold, and SVG download), `poster.html`, `manifest.json` (with SHA-256 hash), plus requested `png` / `pdf` / `jpg`.
- Overwrite protection is **on by default** — pass `--force` only when intentionally updating an existing output folder.

---

## CLI Reference

```text
node scripts/build.mjs <input.md> --out <dir> [options]

Options:
  --out <dir>              Output directory (required)
  --preset <name>          Audience preset: consulting | academic | engineering | study
  --theme <name>           paper | frost | blueprint | slate | ember | terminal | neon | sepia
  --layout <mode>          balanced | right | left (default: balanced)
  --connector <style>      curve | elbow (default: curve)
  --accent <mode>          single | multi (default: single)
  --slide <aspect>         auto | 16:9 | 4:3 (default: auto)
  --takeaway <text>        Override frontmatter Action Title in slide mode
  --footer <text>          Override frontmatter source/citation footer
  --transparent            Alpha-transparent PNG for PPT/Keynote/Beamer overlays
  --formats <list|none>    png,pdf,jpg or none (default: png)
  --scale <0.5..4>         Retina pixel scale (default: 2)
  --force                  Overwrite existing outputs in --out
  --list-themes            List all built-in themes
  --list-presets           Print all audience preset configurations
```

---

## Use as an AI Agent Skill

Drop this repository directly into your agent's skills directory (works with **Claude Code**, **Codex**, **Google Antigravity**, and **Cursor**):

```bash
# Antigravity
git clone https://github.com/UHEARME/mindmap-studio.git ~/.gemini/config/skills/mindmap-studio

# Claude Code / Codex
git clone https://github.com/UHEARME/mindmap-studio.git ~/.claude/skills/mindmap-studio
```

Then simply prompt your agent:
> *"Turn this paper into a 16:9 academic defense mindmap using mindmap-studio, highlighting our two main quantitative findings."*

---

## Running Tests

```bash
npm test
```

---

## Credits & Open-Source Attribution

Mindmap Studio builds upon and credits two MIT-licensed upstream projects (complete license notices preserved in [`licenses/`](licenses/)):
- Workflow principles inspired by [`galiacheng/mindmap-skills`](https://github.com/galiacheng/mindmap-skills) (MIT)
- Editorial CSS color tokens & headless browser proof renderer adapted from [`imshaikot/render-visual-skill`](https://github.com/imshaikot/render-visual-skill) (MIT)

See [references/provenance.md](references/provenance.md) for full provenance and file-level attribution.

## License

Released under the [MIT License](LICENSE). If Mindmap Studio saved you hours on slides or research notes, consider giving it a **Star**!
