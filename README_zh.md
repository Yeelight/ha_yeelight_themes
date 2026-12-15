# Yeelight Themes

[English](README.md) | [中文](README_zh.md)

Yeelight 品牌的 Home Assistant 主题包。它是 Yeelight 卡片和中枢面板的可选配套主题，用来让 HA 原生界面、按钮、选择框、卡片和 Yeelight 卡片包保持一致的视觉风格。

主题只影响视觉，不提供灯光交互模型、服务调用、自动化或后端集成。

## 真实 Home Assistant 截图

以下截图来自真实 Home Assistant 实例，脚本会通过 Home Assistant 前端用户偏好 API 逐一选择主题后截图。

| Yeelight Light | Yeelight Dark | Yeelight Panel |
| --- | --- | --- |
| ![Yeelight Light Home Assistant 截图](assets/screenshots/yeelight-light.png) | ![Yeelight Dark Home Assistant 截图](assets/screenshots/yeelight-dark.png) | ![Yeelight Panel Home Assistant 截图](assets/screenshots/yeelight-panel.png) |

| Yeelight Classic Light | Yeelight Classic Dark | Yeelight Minimal |
| --- | --- | --- |
| ![Yeelight Classic Light Home Assistant 截图](assets/screenshots/yeelight-classic-light.png) | ![Yeelight Classic Dark Home Assistant 截图](assets/screenshots/yeelight-classic-dark.png) | ![Yeelight Minimal Home Assistant 截图](assets/screenshots/yeelight-minimal.png) |

## 主题总览

![Yeelight Themes 总览](assets/preview.svg)

## 功能特性

- Yeelight Light、Yeelight Dark、Yeelight Panel、Yeelight Classic Light、Yeelight Classic Dark、Yeelight Minimal 六套主题
- 每套主题内嵌 11 档品牌色阶（`ha-color-primary-05` … `95`）。色阶用「亮度阶梯镜像」生成：每档相对亮度与 Home Assistant 官方默认色阶逐一相等，只换色相（琥珀四套 38°、Classic 两套 210°）。因此 12 组 primary 语义取色（填充、描边、链接、选中态等）的 WCAG 对比度与官方默认完全一致，不会因为换品牌色而降低可读性
- 覆盖 HA 原生卡片、弹窗、按钮、选择框、输入框、开关、滑块和侧边栏变量
- 覆盖灯、开关、风扇、窗帘、媒体播放器、门锁、警戒、更新等常见状态色
- 提供 `yl-*` 变量给 Yeelight 卡片包复用；其中 `yl-accent` 与 `primary-color` 恒等，由校验脚本强制保证两处不会出现不同主色
- 主题里只声明**确实有读取方**的变量。已删除的死变量见下方「变量取舍」
- 不依赖自定义集成或 JavaScript 运行时

## 安装

### HACS 安装

[![打开 Home Assistant 并将本仓库添加到 HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Yeelight&repository=ha_yeelight_themes&category=theme)

1. 打开 HACS。
2. 将本仓库作为 **Theme** 类型的自定义仓库添加，或在进入 HACS 主题目录后直接安装。
3. 安装 **Yeelight Themes**。
4. 调用 Home Assistant 服务 `frontend.reload_themes`，或重启 Home Assistant。

### 手动安装

1. 将 `themes/yeelight.yaml` 复制到 `config/themes/yeelight.yaml`。
2. 确认 Home Assistant 已启用主题目录：

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

3. 调用 `frontend.reload_themes`，或重启 Home Assistant。

## 兼容性

- Home Assistant 2024.1.0 或更新版本。
- 通过 HACS 安装时，需要 HACS 2.0.0 或更新版本。
- 不依赖任何自定义集成。主题文件由 Home Assistant 内置的 `frontend` 集成加载。

## 使用

1. 进入 设置 → 外观。
2. 选择主题：
   - **Yeelight Light**：适合日常看板的暖色浅色界面。
   - **Yeelight Dark**：适合夜间和壁挂屏的深色界面。
   - **Yeelight Panel**：从旧 Yeelight 中控屏主题整理而来的高对比深色主题。
   - **Yeelight Classic Light**：从旧 Lucore 浅色主题整理而来的蓝色浅色主题，并补齐 HA 原生控件变量。
   - **Yeelight Classic Dark**：从旧 Lucore 深色主题整理而来的蓝色深色主题，并补齐 HA 原生控件变量。
   - **Yeelight Minimal**：更克制的主题，支持 HA 的 light/dark mode。

## 主题变量

每套主题都会先定义标准 HA 变量，再定义 Yeelight 专用变量：

| 分组 | 示例 |
| --- | --- |
| 核心色 | `primary-color`、`accent-color`、`dark-primary-color`、`light-primary-color` |
| 界面表面 | `primary-background-color`、`secondary-background-color`、`card-background-color`、`ha-card-background` |
| 原生控件 | `ha-color-form-background`、`wa-color-surface-raised`、`input-fill-color`、`input-ink-color`、`input-idle-line-color` |
| 实体状态 | `state-light-active-color`、`state-switch-active-color`、`state-lock-locked-color`、`state-alarm_control_panel-armed_away-color` |
| 反馈色 | `success-color`、`warning-color`、`error-color`、`info-color` |
| Yeelight 卡片 | `yl-accent`、`yl-warm`、`yl-surface`、`yl-text`、`yl-muted`、`yl-radius-card`、`yl-card-shadow` |

### 变量取舍

Home Assistant 官方文档明确说明：除少数几个变量外，其余主题变量都属于「不受支持」，行为可能随版本变化。因此本主题只声明**经实测确有读取方**的变量，判断依据是三处来源同时搜索 `var(--名称[, ])`：

1. Home Assistant 前端 bundle（`/usr/local/lib/python3.14/site-packages/hass_frontend/frontend_latest/*.js`）
2. 社区卡片包（mini-media-player、mushroom、bubble-card、button-card 等）
3. Yeelight 自家两个前端扩展（`ha_yeelight_dashboard`、`ha_yeelight_cards`）

注意判定必须用宽正则 `var\(\s*--名称\s*[,)]` 覆盖 `var(--名称, 回退值)` 形态 —— 严格正则 `var\(--名称\)` 会把大量活变量误判为死变量。另外「字符串在 bundle 里出现」不等于被读取：`--state-*` 是按 `--state-{域}-{device_class}-{状态}-color` 模板拼接的；`--mdc-theme-*` 与 `--mdc-select-*` 在 bundle 里只有赋值、没有 `var()` 读取。

已确认删除的变量族：

| 删除的变量 | 实测结论 |
| --- | --- |
| `mdc-select-*`（8 个） | bundle 只有赋值、`var()` 读取 0 次，社区卡 0 次 |
| `mdc-text-field-*`（5 个零读取键） | 是 HA 把 `input-*` 重新导出成 MDC 名字的转发层；真正被读的是 `input-*`（10 个键全部活） |
| `md-filled-select-text-field-*`、`md-filled-text-field-*`（8 个） | 零读取 |
| `ha-select-*`、`ha-picker-field-*`（8 个） | 零读取 |
| `md-sys-color-{on-primary,outline-variant,surface-container*}`（5 个） | 零读取 |
| `paper-*`（8 个） | 已从 HA 默认主题与官方文档消失；仅保留 mini-media-player 仍在读的 9 个 |
| `switch-checked-*` / `switch-unchecked-*` | 同上，仅 mini-media-player 读 |
| `sidebar-selected-background-color` | 不在 HA 默认主题里 |
| `state-icon-active-color`、`state-{binary_sensor-on,sensor-active,update-on,alarm_control_panel-disarmed,lock-*,alarm_control_panel-armed_away}-color` | 命名已过期；现代前端拼的是 `--state-{域}-{device_class}-{状态}-color` |

未覆盖的变量家族：`--ha-switch-*`、`--ha-radio-*`、`--ha-checkbox-*`、`--ha-button-*`、`--ha-chip-*`、`--ha-list-*`、`--ha-tab-*`、`--ha-slider-*`、`--ha-ripple-*`、`--ha-tooltip-*`、`--ha-icon-button-*`。它们是**组件局部定义**，不在全局 `html{}` 规则里；主题只写入 `document.documentElement` 的内联样式，覆盖它们等于对所有组件（含社区卡片）全局强加。

## 发布验证

每次发布都会执行：

```bash
npm run validate
```

验证范围包括导出的主题名称、必需的 Home Assistant 变量、状态色、Yeelight 配套变量、真实截图证据、HACS 包结构、HACS default-store PR 正文格式，以及 Lucore Home Assistant Docker 同步路径是否会将本主题包复制到 `/config/themes/yeelight.yaml`。

如需针对本地 Home Assistant 重新生成截图：

```bash
HA_URL=http://localhost:18124 HA_USERNAME=<user> HA_PASSWORD=<password> npm run screenshots:ha
```

截图脚本会通过 Home Assistant 的 `frontend/set_user_data` API 保存主题偏好，刷新仪表盘，检查当前主题和 CSS 变量，并写入 `assets/screenshots/ha-theme-screenshots.json`。

如需验证用户首选项页的 HA 原生控件：

```bash
HA_URL=http://localhost:18124 HA_USERNAME=<user> HA_PASSWORD=<password> npm run validate:ha-controls
```

原生控件验证会将 `themes/yeelight.yaml` 同步到本地 HA 运行时主题文件，调用 `frontend.reload_themes`，逐个应用 Yeelight 深色主题用例，包括 `Yeelight Minimal` 的 `dark: true` 模式，截取 `/profile/general`，并在 `assets/screenshots/ha-native-controls.json` 中记录 select/dropdown 表单控件的对比度。

## 发布说明

当前版本：**v1.1.0**。每次推送 `v*` 标签都会自动发布 GitHub Release：英文正文取自 [CHANGELOG.md](CHANGELOG.md)，中文正文取自本节。

### v1.1.0（2026-12-15）

- **新增** — 每套主题内嵌 11 档品牌色阶（`ha-color-primary-05` … `95`），按亮度阶梯镜像生成，HA 原生开关、复选框、单选、按钮、滑块、链接和选中态全部跟随 Yeelight 品牌色，对比度与官方默认一致。新增 `--state-unavailable-color`、`--yl-warm`、`--yl-primary-text`。校验脚本新增色阶形态、`yl-accent === primary-color`、文字与头像对比度、统一卡片圆角等守卫。
- **变更** — `--primary-color` 及其 MDC/MDS 同义变量落到色阶上（浅色主题取 40 档，对白 3.26；深色主题取 60 档，对深 8.63）。`--yl-accent`、`--yl-primary`、`--yl-control-active-color` 跟随 `primary-color`；`--yl-warm` 六套主题统一为琥珀色；`ha-card-border-radius` 与 `yl-radius-card` 统一为 `12px`。截图与预览图已重新采集。
- **移除** — 每套主题删除 55 个无读取方的变量（每套 169 → 128 个键，文件 1199 → 1038 行）。
- **修复** — 原生控件不再回退到 HA 默认青色；`--yl-accent` 残留旧值导致的双主色问题；Yeelight 卡片点亮开关滑块对轨道对比度达到 3.26；深色主题侧边栏头像与 `Yeelight Classic Light` 全部文字/表面对比度达到 4.5。

## 自定义

你可以复制主题到自己的 YAML 文件，再覆盖需要调整的变量：

```yaml
frontend:
  themes:
    My Yeelight Light:
      primary-color: "#FFB84D"
      accent-color: "#2B8CFF"
```

调整 Yeelight 卡片时，优先覆盖 `yl-*` 变量；调整 HA 原生组件时，优先覆盖 `primary-color`、`ha-card-background`、`divider-color`、`state-*-color` 等标准变量。

## 边界

本主题包只负责 Home Assistant 的视觉样式。灯光控制、设备发现、自动化和服务调用应由 Home Assistant 集成或 Lovelace 卡片承担，而不是由主题承担。

## 许可证

MIT License
