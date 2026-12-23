<div align="center">

# Mindmap Studio

**基于单一 Markdown 源的离线思维导图与演示图件生成工具**

*单一源多格式输出 · 8 套视觉主题 · 4 类专业场景预设 · 16:9 演示画幅与透明背景 PNG · 零依赖离线交互 HTML · CLI 与 AI Agent Skill*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](package.json)
[![CI](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml)
[![AI Agent Skill](https://img.shields.io/badge/AI_Agent_Skill-Claude%20%7C%20Codex%20%7C%20Antigravity-0F172A)](#ai-agent-skill-集成)

[English](README.md) · **简体中文**

</div>

---

## 项目简介

**Mindmap Studio** 是一款本地离线运行的 Markdown 思维导图与演示图件编译工具。通过维护单一 Markmap 兼容 Markdown 文件，可同步输出**离线交互 HTML、矢量 SVG、16:9 / 4:3 汇报幻灯片图、透明背景高清 PNG、矢量 PDF 及结构化 JSON**，确保文本源与视觉成品始终一致。

核心解析、自动布局、SVG 绘制与离线交互查看器**无需安装任何外部 npm 依赖**（仅依赖 Node.js 18+ 内置模块），零 CDN 请求、不上传任何内容，适用于科研答辩、商业咨询、工程架构评审与知识管理等专业场景。

<p align="center">
  <img src="assets/hero-consulting.png" alt="Mindmap Studio 咨询 16:9 演示预设" width="100%"/>
  <em>咨询预设（<code>--preset consulting</code>）：16:9 宽屏画幅、结论型行动标题栏（Action Title）、右向 MECE 逻辑树、直角折线连线与 <code>==重点节点==</code> 强调。</em>
</p>

<p align="center">
  <img src="assets/hero-blueprint.png" alt="Mindmap Studio 工程蓝图 16:9 架构预设" width="100%"/>
  <em>工程预设（<code>--preset engineering</code>）：深蓝工程制图网格、16:9 架构层级布局与关键路径节点高亮。</em>
</p>

---

## 面向专业场景的 4 类一键预设

| 预设参数 | 适用场景 | 视觉与布局配置 | 核心能力 |
| :--- | :--- | :--- | :--- |
| **`--preset consulting`** | 商业汇报、咨询分析、产品策略 PPT | `paper` + 右向 MECE 树 + 直角折线（`elbow`）+ `16:9` 画幅 | 自动排版顶部结论型标题（`takeaway`）与底部出处，单主色克制层级并支持 `==重点标注==` |
| **`--preset academic`** | 科研论文梳理、硕博答辩、文献综述 | `frost` + 双侧布局 + `16:9` 画幅 + 文献注脚 | 严格保留数值、单位、条件与证据关系，不因美化省略文本，适配 PowerPoint / Keynote / Beamer |
| **`--preset engineering`** | 技术 RFC、系统架构评审、故障分析树 | `blueprint` 制图网格 + 右向层级 + 直角折线 + `16:9` | 清晰表达系统分层、依赖关系与关键路径，适用于工程技术文档与评审材料 |
| **`--preset study`** | 读书笔记、课程提纲、个人知识库 | `sepia` 暖纸护眼 + 双侧布局 + 多分支色区 + 离线交互 HTML | 单文件离线查看器内置 `/` 实时检索、层级折叠与 8 套主题实时切换 |

---

## 8 套内置视觉主题

<p align="center">
  <img src="assets/themes-gallery.png" alt="Mindmap Studio 8 套视觉主题总览" width="100%"/>
</p>

生成的 `mindmap.html` 内置全部 8 套主题变量（`paper`、`frost`、`blueprint`、`slate`、`ember`、`terminal`、`neon`、`sepia`），打开浏览器即可完全离线切换、检索节点与导出矢量 SVG。

---

## 快速开始

### 环境要求
- **Node.js 18+**（生成 Markdown / JSON / SVG / 离线交互 HTML 无需额外依赖）
- 导出 `png` / `jpg` / `pdf` 时调用本机 Chrome 或 Edge 无头渲染（可通过 `CHROME_PATH` 指定路径）

### 常用命令

```bash
git clone https://github.com/UHEARME/mindmap-studio.git
cd mindmap-studio

# 1. 咨询 16:9 演示图件
node scripts/build.mjs examples/consulting-growth.mindmap.md --out outputs/consulting --preset consulting --formats png

# 2. 工程架构 16:9 蓝图
node scripts/build.mjs examples/engineering-rfc.mindmap.md --out outputs/engineering --preset engineering --formats png

# 3. 透明背景 2 倍分辨率 PNG（适用于直接叠加至已有 PPT / Keynote / Beamer 母版）
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/overlay --theme frost --layout right --connector elbow --transparent --formats png

# 4. 纯离线交互 HTML + SVG + JSON（无需浏览器）
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/offline --preset study --formats none
```

### AI Agent Skill 集成

支持直接安装至 **Google Antigravity**、**Claude Code**、**Codex** 与 **Cursor**：

```bash
# Antigravity
git clone https://github.com/UHEARME/mindmap-studio.git ~/.gemini/config/skills/mindmap-studio

# Claude Code / Codex
git clone https://github.com/UHEARME/mindmap-studio.git ~/.claude/skills/mindmap-studio
```

---

## 致谢与开源协议

本项目基于 **[MIT License](LICENSE)** 开源，并遵循上游 MIT 协议在 [`licenses/`](licenses/) 中保留完整版权声明：
- 工作流设计参考 [`galiacheng/mindmap-skills`](https://github.com/galiacheng/mindmap-skills)（MIT）
- 主题变量与无头浏览器渲染核验模块改编自 [`imshaikot/render-visual-skill`](https://github.com/imshaikot/render-visual-skill)（MIT）
