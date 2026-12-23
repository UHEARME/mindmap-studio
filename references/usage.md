# 输入与调用

将下列内容保存成 UTF-8 文件。此文件既是可编辑源，也是标准 Markmap 可读格式。

```markdown
---
title: 科研论文答辩结构
takeaway: 通过多尺度特征融合将双栏文档还原准确率提升至 98.4%，同时零依赖云端服务
footer: 来源：实验基准报告 (2026) · 内部评审稿
markmap:
  colorFreezeLevel: 2
  maxWidth: 280
---
# 多尺度文档解析框架
## 研究痛点
- 双栏排版错行
- ==公式符号乱码（核心瓶颈）==
## 核心方法
- 版面几何检测
  - X 投影分栏切分
- 混合保真重建
  - 文本层可编辑重构
  - 公式与矢量图 300 DPI 保护
## 实验验证
- [x] IEEE / Elsevier / ACM 样本通过
- ==平均版面保真度 98.4%==
```

## 常用命令

```powershell
# 路径始终以实际技能目录为准
$skillRoot = "$env:USERPROFILE\.gemini\config\skills\mindmap-studio"

# 1. 默认双侧导图（导出 MD/JSON/SVG/交互HTML/PNG）
node "$skillRoot\scripts\build.mjs" '.\demo.mindmap.md' --out '.\outputs\default' --theme paper --formats png

# 2. 咨询汇报 16:9 幻灯片模式（MECE 右向树 + 直角折线 + Action Title）
node "$skillRoot\scripts\build.mjs" '.\demo.mindmap.md' --out '.\outputs\consulting' --preset consulting --formats png,pdf

# 3. 学术答辩 16:9 幻灯片模式
node "$skillRoot\scripts\build.mjs" '.\demo.mindmap.md' --out '.\outputs\academic' --preset academic --formats png

# 4. 工程蓝图模式
node "$skillRoot\scripts\build.mjs" '.\demo.mindmap.md' --out '.\outputs\engineering' --preset engineering --formats png

# 5. 透明背景 2x PNG（直接插入现有 PPT / Keynote / Beamer 母版）
node "$skillRoot\scripts\build.mjs" '.\demo.mindmap.md' --out '.\outputs\transparent' --theme frost --layout right --connector elbow --transparent --formats png

# 6. 纯离线源文件生成（无 Chrome/Edge 依赖）
node "$skillRoot\scripts\build.mjs" '.\demo.mindmap.md' --out '.\outputs\offline' --preset study --formats none

# 7. 查看所有内置主题与预设
node "$skillRoot\scripts\build.mjs" --list-themes
node "$skillRoot\scripts\build.mjs" --list-presets
```

输出固定命名：`mindmap.md`、`mindmap.json`、`mindmap.svg`、`mindmap.html`（内置 8 主题实时切换与 `/` 搜索的离线交互查看器）、`poster.html`（静态渲染源）、所选 `mindmap.png/pdf/jpg` 和 `manifest.json`。默认拒绝覆盖已有文件，明确更新时可附加 `--force`。

## 标准 Markmap 引擎（可选）

```powershell
node "$skillRoot\scripts\markmap.mjs" '.\demo.mindmap.md' '.\demo.markmap.html'
```

此可选路径调用固定版本 `markmap-cli@0.18.12` 的 npm/npx，首次使用需要网络；仅下载渲染依赖，不上传输入。
