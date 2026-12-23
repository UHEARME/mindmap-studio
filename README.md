<div align="center">

# Mindmap Studio

**Offline-First Markdown to Mindmap & Presentation Diagram Publishing Toolkit**

*Single Markdown Source → 16:9 / 4:3 Presentation Slides, Transparent PNG Overlays, Vector SVGs, PDFs & Interactive Offline HTML · 8 Themes · 4 Domain Presets · CLI & AI Agent Skill*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](package.json)
[![CI](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml)
[![Themes](https://img.shields.io/badge/Visual_Themes-8-8A2BE2)](#eight-built-in-visual-themes)
[![AI Agent Skill](https://img.shields.io/badge/AI_Agent_Skill-Claude%20%7C%20Codex%20%7C%20Antigravity-0F172A)](#ai-agent-skill-integration)

**English** · [简体中文](README_CN.md)

</div>

---

## Overview

**Mindmap Studio** compiles a single Markmap-compatible Markdown outline into a traceable bundle of **interactive and presentation-ready diagrams** — including a zero-CDN offline HTML viewer, vector SVG, 16:9 / 4:3 slide graphics, alpha-transparent Retina PNGs, print PDFs, and structured JSON.

Core parsing, layout, SVG generation, and interactive HTML output require **zero external npm dependencies** (Node.js 18+ built-ins only), making the workflow deterministic, version-controllable in Git, and suitable for confidential academic, consulting, and engineering documents.

<p align="center">
  <img src="assets/hero-consulting.png" alt="Mindmap Studio Consulting 16:9 Presentation Preset with Action Title and Orthogonal Connectors" width="100%"/>
  <em>Consulting Preset (<code>--preset consulting</code>): 16:9 widescreen framing, Action Title header, right-aligned MECE tree, orthogonal elbow connectors, and focal <code>==highlight==</code> nodes.</em>
</p>

<p align="center">
  <img src="assets/hero-blueprint.png" alt="Mindmap Studio Engineering Blueprint 16:9 Architecture Preset" width="100%"/>
  <em>Engineering Preset (<code>--preset engineering</code>): Technical blueprint grid, 16:9 architecture layout, and highlighted critical-path nodes.</em>
</p>

---

## Domain Presets for Specialized Workflows

| Preset | Target Use Case | Visual Configuration | Functional Value |
| :--- | :--- | :--- | :--- |
| **`--preset consulting`** | Strategy decks, executive briefings, product planning | `paper` + Right-flow MECE tree + `elbow` connectors + `16:9` slide frame | Renders a structured Action Title (`takeaway`) and source footer on a 16:9 widescreen canvas with controlled accent hierarchy |
| **`--preset academic`** | Thesis defenses, literature reviews, research summaries | `frost` + Balanced layout + `16:9` slide frame + citation footer | Retains exact quantities, units, and evidence hierarchy without truncation; ready for PowerPoint, Keynote, or Beamer |
| **`--preset engineering`** | System RFCs, software architectures, root-cause trees | `blueprint` grid + Right-flow tree + `elbow` connectors + `16:9` | Clear directional hierarchy and orthogonal connectors tailored to technical design reviews |
| **`--preset study`** | Reading notes, course outlines, knowledge archives | `sepia` + Balanced layout + Multi-accent + Offline HTML | Single-file offline viewer with real-time `/` keyword search, depth folding, and instant 8-theme switching |

---

## Eight Built-In Visual Themes

<p align="center">
  <img src="assets/themes-gallery.png" alt="Mindmap Studio 8 Built-in Visual Themes Gallery" width="100%"/>
</p>

All 8 themes (`paper`, `frost`, `blueprint`, `slate`, `ember`, `terminal`, `neon`, `sepia`) are embedded offline inside every generated `mindmap.html` file for instant client-side switching with zero network requests.

---

## Core Capabilities

- **Single Source of Truth**: Generates `mindmap.md`, `mindmap.json`, `mindmap.svg`, `mindmap.html`, `poster.html`, `manifest.json` (with SHA-256 checksum), and requested `png` / `pdf` / `jpg` from one Markdown file.
- **Presentation-Ready Exports**:
  - Native `16:9` (`1920×1080`) and `4:3` (`1600×1200`) slide framing with YAML frontmatter `title`, `takeaway`, and `footer`.
  - Alpha-transparent high-DPI PNG (`--transparent`) for seamless placement over existing slide masters.
  - Selectable directional layouts (`--layout balanced | right | left`), connectors (`--connector curve | elbow`), and focal emphasis (`==text==` or `[!]`).
- **Offline Interactive HTML Viewer**: Zero-CDN standalone viewer featuring live `/` search with ancestor auto-expansion, branch folding, level-1 overview toggle, zoom/pan, live 8-theme selector, and one-click SVG export.
- **Strict Lossless Parsing & Bilingual Wrapping**: Fails fast with line numbers on unsupported structures (instead of silently dropping content), escapes HTML/XSS safely, and wraps CJK characters and English words cleanly at word boundaries.

---

## Quick Start

### Requirements
- **Node.js 18+** (no `npm install` needed for Markdown → SVG / JSON / Interactive HTML)
- Local **Chrome or Edge** only when exporting raster `png`, `jpg`, or `pdf` (override with `CHROME_PATH` if needed)

### Commands

```bash
git clone https://github.com/UHEARME/mindmap-studio.git
cd mindmap-studio

# 1. Consulting 16:9 slide (Paper theme + Elbow connectors + Action Title)
node scripts/build.mjs examples/consulting-growth.mindmap.md --out outputs/consulting --preset consulting --formats png

# 2. Engineering 16:9 architecture diagram (Blueprint theme)
node scripts/build.mjs examples/engineering-rfc.mindmap.md --out outputs/engineering --preset engineering --formats png

# 3. Transparent 2x PNG for slide-master overlays
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/overlay --theme frost --layout right --connector elbow --transparent --formats png

# 4. Pure offline interactive HTML + SVG + JSON (no browser required)
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/offline --preset study --formats none
```

### Markdown Input Example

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

---

## CLI Options

```text
node scripts/build.mjs <input.md> --out <dir> [options]

Options:
  --out <dir>              Output directory (required)
  --preset <name>          Domain preset: consulting | academic | engineering | study
  --theme <name>           paper | frost | blueprint | slate | ember | terminal | neon | sepia
  --layout <mode>          balanced | right | left (default: balanced)
  --connector <style>      curve | elbow (default: curve)
  --accent <mode>          single | multi (default: single)
  --slide <aspect>         auto | 16:9 | 4:3 (default: auto)
  --takeaway <text>        Override frontmatter Action Title in slide mode
  --footer <text>          Override frontmatter source/citation footer
  --transparent            Export PNG with alpha-transparent background
  --formats <list|none>    png,pdf,jpg or none (default: png)
  --scale <0.5..4>         Raster scale factor (default: 2)
  --force                  Allow overwriting existing outputs in --out
  --list-themes            List all built-in themes
  --list-presets           Print all domain presets
```

---

## AI Agent Skill Integration

Compatible with **Google Antigravity**, **Claude Code**, **Codex**, and **Cursor**:

```bash
# Antigravity
git clone https://github.com/UHEARME/mindmap-studio.git ~/.gemini/config/skills/mindmap-studio

# Claude Code / Codex
git clone https://github.com/UHEARME/mindmap-studio.git ~/.claude/skills/mindmap-studio
```

---

## Testing & Attribution

```bash
npm test
```

Mindmap Studio builds upon and credits two MIT-licensed upstream projects (complete license notices preserved in [`licenses/`](licenses/)):
- Workflow conventions adapted from [`galiacheng/mindmap-skills`](https://github.com/galiacheng/mindmap-skills) (MIT)
- Visual theme tokens and headless proof renderer adapted from [`imshaikot/render-visual-skill`](https://github.com/imshaikot/render-visual-skill) (MIT)

See [references/provenance.md](references/provenance.md) for file-level attribution.

## License

Released under the [MIT License](LICENSE).
