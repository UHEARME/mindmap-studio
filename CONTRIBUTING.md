# Contributing to Mindmap Studio

Contributions, theme ideas, bug reports, and new specialized presentation presets are warmly welcome!

## Local Setup

```bash
git clone https://github.com/UHEARME/mindmap-studio.git
cd mindmap-studio
npm test
```

## Guidelines

1. Keep `scripts/build.mjs` zero-dependency (Node.js 18+ built-ins only) and 100% offline.
2. Add unit tests in `scripts/build.test.mjs` for any parser, layout, or SVG/HTML change.
3. Preserve upstream MIT license notices under `licenses/`.
4. Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`) in Pull Requests.
