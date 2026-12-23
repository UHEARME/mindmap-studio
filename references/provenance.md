# Provenance & Upstream Attribution

Mindmap Studio integrates workflow design and visual rendering components from two MIT-licensed open-source projects, with original extensions for strict bilingual layout, 16:9 presentation slides, and offline interactive tooling:

- **Workflow Principles**: Adapted from [`galiacheng/mindmap-skills`](https://github.com/galiacheng/mindmap-skills) (MIT, commit `51ccad0684fea02e25950a48ca2794dbd63e4d69`) — source fidelity, Markmap-compatible Markdown, and non-destructive output practices.
- **Visual Theme Tokens & Headless Proof Renderer**: Adapted from [`imshaikot/render-visual-skill`](https://github.com/imshaikot/render-visual-skill) (MIT, commit `8e4f66b05aa1f8c70a6c8f9ecfd7e3a78f365ba1`) — eight editorial CSS themes (`themes/*.css`) and pixel-verified PNG/JPEG/PDF export (`scripts/chrome.mjs`, `render.mjs`, `cli.mjs`, `images.mjs`, `parts.mjs`, `markup.mjs`, `gif.mjs`), with `windowsHide: true` added for clean Windows headless execution and online font `@import` lines stripped during build for 100% offline reproducibility.
- **Original Engine (`scripts/build.mjs`, `scripts/markmap.mjs`, `scripts/build.test.mjs`)**:
  - Lossless strict Markdown hierarchy parser with XSS escaping and safe URL filtering
  - Bilingual CJK + English word-boundary wrapping
  - Three directional layouts (`balanced`, `right`, `left`), curved and orthogonal `elbow` connectors, `==spotlight==` / `[!]` focal nodes, `16:9` / `4:3` slide framing with Action Title & footer, and alpha-transparent PNG pipeline
  - Four specialized audience presets (`consulting`, `academic`, `engineering`, `study`)
  - Zero-CDN offline interactive HTML viewer with live 8-theme switching, real-time `/` search, zoom/pan, level-1 overview fold, and SVG download

Full upstream MIT license notices are preserved in [licenses/mindmap-MIT.txt](../licenses/mindmap-MIT.txt) and [licenses/render-visual-MIT.txt](../licenses/render-visual-MIT.txt), and file hashes are tracked in [upstream-lock.json](upstream-lock.json).
