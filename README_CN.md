<div align="center">

# Mindmap Studio · 思维导图与 PPT 汇报导图工作台

**一份 Markdown 源文件 → 16:9 汇报级 PPT 思维导图、透明背景高清 PNG、矢量 SVG、PDF 与零依赖离线交互 HTML**

*完全离线 · 8 套社论级视觉主题 · 4 套特化人群一键预设 · 独立命令行工具 + AI Agent Skill*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](package.json)
[![CI](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/UHEARME/mindmap-studio/actions/workflows/ci.yml)
[![AI Agent Skill](https://img.shields.io/badge/AI_Agent_Skill-Claude%20%7C%20Codex%20%7C%20Antigravity-0F172A)](#作为-ai-agent-skill-安装)

[English](README.md) · **简体中文**

</div>

---

> 市面上多数思维导图工具导出的是花哨杂乱的“彩虹蜘蛛网”，一旦贴进 PowerPoint、Keynote 或 LaTeX Beamer，四周留白失衡、文字缩成蚂蚁大小。
> **Mindmap Studio** 以 Markdown 为唯一可编辑源，面向**咨询顾问、科研答辩、架构工程师与深度阅读者**提供特化排版预设，**核心解析与交互查看零 npm 依赖、零 CDN、100% 本地离线运行**。

<p align="center">
  <img src="assets/hero-consulting.png" alt="Mindmap Studio 咨询 16:9 幻灯片预设" width="100%"/>
  <em>咨询汇报预设（<code>--preset consulting</code>）：16:9 宽屏画幅、McKinsey 风格 Action Title 行动标题栏、右向 MECE 逻辑树、直角折线连线与 <code>==核心结论==</code> 焦点高亮。</em>
</p>

<p align="center">
  <img src="assets/hero-blueprint.png" alt="Mindmap Studio 工程蓝图 16:9 预设" width="100%"/>
  <em>工程蓝图预设（<code>--preset engineering</code>）：深蓝工程制图网格、16:9 系统架构树与性能瓶颈聚焦卡片。</em>
</p>

---

## 面向特化人群的 4 套一键预设

| 预设参数 | 目标人群与场景 | 视觉与布局组合 | 差异化优势 |
| :--- | :--- | :--- | :--- |
| **`--preset consulting`** | 咨询顾问、商业汇报、产品策略 PPT | `paper` 暖纸风 + 右向 MECE 树 + 直角折线（`elbow`）+ `16:9` 宽屏 | 自动生成顶部**结论型行动标题（Action Title）**与底部分析出处；单主色克制排版，仅对 1–2 个关键抓手做 `==高亮==` |
| **`--preset academic`** | 科研人员、硕博答辩、论文综述、组会汇报 | `frost` 冷白极简 + 双侧布局 + `16:9` 幻灯片框 + 文献注脚 | 严格保留原文数字、单位、条件和证据链，不因美化静默删字，直接插入答辩 PPT / Beamer |
| **`--preset engineering`** | 架构师、技术 RFC、系统拆解与排障复盘 | `blueprint` 深蓝制图网格 + 右向结构 + 直角折线 + `16:9` | 蓝图工程质感，让系统架构、SLA 指标与瓶颈定位一目了然 |
| **`--preset study`** | 读书笔记、知识库梳理、考证与课程复习 | `sepia` 复古护眼纸 + 双侧布局 + 多分支色区 + 离线交互 HTML | 单文件离线 HTML 内置 **`/` 实时关键词检索**、分支折叠、一键概览与 **8 主题实时切换** |

---

## 8 套内置视觉主题

<p align="center">
  <img src="assets/themes-gallery.png" alt="Mindmap Studio 8 套视觉主题总览" width="100%"/>
</p>

生成的离线交互文件 `mindmap.html` 内置全部 8 套主题变量（`paper`、`frost`、`blueprint`、`slate`、`ember`、`terminal`、`neon`、`sepia`），打开浏览器即可零网络一键切换、搜索和导出矢量 SVG。

---

## 30 秒快速上手

### 环境要求
- **Node.js 18+**（导出 Markdown / JSON / SVG / 离线交互 HTML 无需安装任何第三方依赖）
- 仅在导出 `png` / `jpg` / `pdf` 时自动调用本机 Chrome 或 Edge 无头渲染（可通过 `CHROME_PATH` 指定）

### 克隆并运行

```bash
git clone https://github.com/UHEARME/mindmap-studio.git
cd mindmap-studio

# 1. 咨询 16:9 汇报页（Action Title + 右向 MECE + 直角折线）
node scripts/build.mjs examples/consulting-growth.mindmap.md --out outputs/consulting --preset consulting --formats png

# 2. 工程架构 16:9 蓝图
node scripts/build.mjs examples/engineering-rfc.mindmap.md --out outputs/engineering --preset engineering --formats png

# 3. 导出透明背景 2 倍高清 PNG（直接拖拽进已有 PPT / Keynote / Beamer 母版）
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/overlay --theme frost --layout right --connector elbow --transparent --formats png

# 4. 纯离线生成交互 HTML + SVG + JSON（不依赖浏览器）
node scripts/build.mjs examples/academic-paper.mindmap.md --out outputs/offline --preset study --formats none
```

### 作为 AI Agent Skill 安装

直接克隆到你的 AI Agent 技能目录，支持 **Google Antigravity**、**Claude Code**、**Codex**、**Cursor**：

```bash
# Antigravity
git clone https://github.com/UHEARME/mindmap-studio.git ~/.gemini/config/skills/mindmap-studio

# Claude Code / Codex
git clone https://github.com/UHEARME/mindmap-studio.git ~/.claude/skills/mindmap-studio
```

---

## 致谢与开源协议

本项目采用 **[MIT License](LICENSE)** 开源，并遵循上游 MIT 协议保留完整版权声明于 [`licenses/`](licenses/)：
- 工作流规范参考 [`galiacheng/mindmap-skills`](https://github.com/galiacheng/mindmap-skills)（MIT）
- 8 套视觉变量与无头渲染核验模块改编自 [`imshaikot/render-visual-skill`](https://github.com/imshaikot/render-visual-skill)（MIT）

如果这个工具帮你省下了做 PPT 汇报图和整理知识导图的时间，欢迎点一个 **Star ⭐** 支持！
