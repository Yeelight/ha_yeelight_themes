#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WORKSPACE_ROOT = resolve(ROOT, "../..");
const THEMES_DIR = join(ROOT, "themes");
const THEME_FILE = join(THEMES_DIR, "yeelight.yaml");
const HACS_FILE = join(ROOT, "hacs.json");
const README_FILE = join(ROOT, "README.md");
const README_ZH_FILE = join(ROOT, "README_zh.md");
const PREVIEW_SVG_FILE = join(ROOT, "assets/preview.svg");
const SCREENSHOTS_DIR = join(ROOT, "assets/screenshots");
const SCREENSHOT_REPORT_FILE = join(SCREENSHOTS_DIR, "ha-theme-screenshots.json");
const NATIVE_CONTROL_REPORT_FILE = join(SCREENSHOTS_DIR, "ha-native-controls.json");
const HACS_PR_BODY_FILE = join(ROOT, "docs/hacs-default-pr-body.md");
const HACS_SUBMISSION_DOC_FILE = join(ROOT, "docs/hacs-default-submission.md");
const PACKAGE_FILE = join(ROOT, "package.json");
const LOCKFILE_FILE = join(ROOT, "package-lock.json");
const CHANGELOG_FILE = join(ROOT, "CHANGELOG.md");
const DOCKERFILE = join(WORKSPACE_ROOT, "Dockerfile");
const CONFIGURATION_FILE = join(WORKSPACE_ROOT, "config/configuration.yaml");
const ENTRYPOINT_FILE = join(WORKSPACE_ROOT, "scripts/docker-entrypoint.sh");
const RUN_SH_FILE = join(WORKSPACE_ROOT, "run.sh");
const THEME_MIGRATION_FILE = join(WORKSPACE_ROOT, "config/www/yeelight-theme-migration.js");
const CONFIG_THEMES_DIR = join(WORKSPACE_ROOT, "config/themes");
const YEELIGHT_UI_PACKAGE = join(WORKSPACE_ROOT, "config/packages/yeelight_ui.yaml");
const LUCORE_UI_PACKAGE = join(WORKSPACE_ROOT, "config/packages/lucore_ui.yaml");

const REQUIRED_THEMES = [
  "Yeelight Light",
  "Yeelight Dark",
  "Yeelight Panel",
  "Yeelight Classic Light",
  "Yeelight Classic Dark",
  "Yeelight Minimal",
];
const REQUIRED_SCREENSHOTS = [
  ["Yeelight Light", "assets/screenshots/yeelight-light.png"],
  ["Yeelight Dark", "assets/screenshots/yeelight-dark.png"],
  ["Yeelight Panel", "assets/screenshots/yeelight-panel.png"],
  ["Yeelight Classic Light", "assets/screenshots/yeelight-classic-light.png"],
  ["Yeelight Classic Dark", "assets/screenshots/yeelight-classic-dark.png"],
  ["Yeelight Minimal", "assets/screenshots/yeelight-minimal.png"],
];
const REQUIRED_NATIVE_CONTROL_SCREENSHOTS = [
  { theme: "Yeelight Dark", screenshot: "assets/screenshots/native-controls-yeelight-dark.png" },
  { theme: "Yeelight Panel", screenshot: "assets/screenshots/native-controls-yeelight-panel.png" },
  { theme: "Yeelight Classic Dark", screenshot: "assets/screenshots/native-controls-yeelight-classic-dark.png" },
  { theme: "Yeelight Minimal", screenshot: "assets/screenshots/native-controls-yeelight-minimal.png", dark: true },
];
const REQUIRED_TOKENS = [
  "primary-color",
  // 易来琥珀品牌色阶（11 档）：HA 2026.10 的 primary 语义 token 全部派生自它。
  // 亮度阶梯镜像 HA 默认 primary 色阶，所以对比度与官方默认逐一相等。
  "ha-color-primary-05",
  "ha-color-primary-10",
  "ha-color-primary-20",
  "ha-color-primary-30",
  "ha-color-primary-40",
  "ha-color-primary-50",
  "ha-color-primary-60",
  "ha-color-primary-70",
  "ha-color-primary-80",
  "ha-color-primary-90",
  "ha-color-primary-95",
  // HA 2026.10 前端字面引用 18 处，此前 6 套主题全部缺失。
  "state-unavailable-color",
  // 自家卡片/户型图读 --yl-warm，此前靠代码 fallback。
  "yl-warm",
  "accent-color",
  "dark-primary-color",
  "light-primary-color",
  "primary-background-color",
  "secondary-background-color",
  "card-background-color",
  "ha-card-background",
  "divider-color",
  "primary-text-color",
  "secondary-text-color",
  "disabled-text-color",
  "text-primary-color",
  "app-header-background-color",
  "app-header-text-color",
  "sidebar-background-color",
  "sidebar-icon-color",
  "sidebar-text-color",
  "sidebar-selected-icon-color",
  "sidebar-selected-text-color",
  "mdc-theme-primary",
  "mdc-theme-secondary",
  "mdc-theme-surface",
  "mdc-theme-on-primary",
  "mdc-theme-on-surface",
  "md-sys-color-primary",
  "md-sys-color-surface",
  "md-sys-color-on-surface",
  "md-sys-color-on-surface-variant",
  "md-sys-color-outline",
  "ha-color-form-background",
  "ha-color-form-background-disabled",
  "ha-color-border-neutral-loud",
  "ha-color-on-neutral-normal",
  "ha-dialog-surface-background",
  "wa-color-surface-raised",
  "wa-color-surface-border",
  "wa-color-text-normal",
  "wa-color-text-quiet",
  "wa-color-neutral-fill-normal",
  "wa-color-neutral-on-quiet",
  "wa-color-danger-on-quiet",
  "wa-color-danger-fill-normal",
  "wa-color-danger-on-normal",
  "mdc-select-label-ink-color",
  "mdc-text-field-fill-color",
  "mdc-text-field-label-ink-color",
  "input-fill-color",
  "input-ink-color",
  "input-label-ink-color",
  "switch-checked-color",
  "switch-unchecked-color",
  "slider-color",
  "slider-secondary-color",
  "paper-item-icon-color",
  "paper-item-icon-active-color",
  "state-icon-color",
  "state-icon-unavailable-color",
  "state-light-active-color",
  "state-switch-active-color",
  "state-fan-active-color",
  "state-cover-active-color",
  "state-media_player-active-color",
  "success-color",
  "warning-color",
  "error-color",
  "info-color",
  "ha-card-border-radius",
  "ha-card-box-shadow",
  // yl-* 品牌伴侣变量只要求「两个扩展的源码里真的有人读」。
  // yl-primary / yl-hero-glow-color / yl-room-image-tint / yl-scene-warm-color 已确认零读取方
  // （两扩展 src/ 全量搜索无 var(--yl-...) 命中），故从必选清单移除；
  // 其余 16 个都有真实消费点（base.ts / styles.ts / geometry-*.styles.ts / accents.ts）。
  "yl-accent",
  "yl-primary-text",
  "yl-accent-soft",
  "yl-surface",
  "yl-surface-soft",
  "yl-surface-elevated",
  "yl-text",
  "yl-muted",
  "yl-border",
  "yl-radius-card",
  "yl-card-shadow",
  "yl-control-active-color",
  "yl-control-idle-color",
  "yl-state-good-color",
  "yl-state-warn-color",
  "yl-state-danger-color",
];

const CONTROL_CONTRAST_CHECKS = [
  // 表单输入（input-* 才是被真正读取的一层：fill 33 处、disabled-ink 12 处、idle-line 10 处、
  // label-ink 10 处、hover-line / outlined-* 各 8 处、ink 8 处、dropdown-icon 5 处）
  ["input-fill-color", "input-ink-color", 4.5],
  ["input-fill-color", "input-label-ink-color", 3],
  // 不再检查 mdc-select-* 与 mdc-text-field-*：它们是 HA 把 input-* 重新导出成 MDC 名字的
  // 转发层（bundle 里只有 --mdc-text-field-ink-color: var(--input-ink-color) 这类赋值，
  // var(--mdc-*) 读取为 0），社区卡 0 次读取。主题覆盖转发层会被 HA 的赋值盖掉。
  // 唯一例外 mdc-text-field-fill-color / mdc-text-field-label-ink-color 仍有真实读取（10 / 71 处），
  // 且它们本身就是 input-* 的镜像，保留一条 label 对比度即可。
  ["mdc-text-field-fill-color", "mdc-text-field-label-ink-color", 3],
  // mdc-select-label-ink-color 有 14 处真实读取（8 个组件的 [slot=overline] 规则：
  // ha-form / ha-dialog / ha-button / ha-icon-button / ha-svg-icon / ha-hls-player /
  // ha-top-app-bar-fixed / md-item），是 mdc-select-* 里唯一活着的键。
  ["input-fill-color", "mdc-select-label-ink-color", 3],
  // HA 新语义 token（表单与对话框）
  ["ha-color-form-background", "ha-color-on-neutral-normal", 4.5],
  ["wa-color-surface-raised", "wa-color-text-normal", 4.5],
  ["wa-color-surface-raised", "wa-color-text-quiet", 3],
  ["md-sys-color-surface", "md-sys-color-on-surface", 4.5],
  ["md-sys-color-surface", "md-sys-color-on-surface-variant", 3],
  // 不再检查 ["primary-color", "mdc-theme-on-primary"]：该 token 没有任何真实读取方。
  // HA 2026.10 前端 bundle 里 var(--mdc-theme-on-primary) 读取 0 次，只有 5 处本地赋值
  // （--mdc-theme-on-primary:var(--text-primary-color)，1 处在 ha-dropdown、4 处在 markdown 规则）；
  // 社区卡里只有 mini-media-player 出现 2 次，也都是本地赋值
  // （--mdc-theme-on-primary: var(--mmp-text-color)）。主题写在 documentElement 上的声明不生效。
  // 真正决定「品牌底色上放什么字」的是 --ha-color-on-primary-loud（HA 派生为 --white-color，恒定），
  // 其对比度由 assertBrandRamp 的「40 档承白字 ≥ 3」单独把关，这里不再重复。
  // 选中态与链接
  // --primary-color 在 HA 2026.10 前端被当作文字色用了 550 处（a{color:var(--primary-color)}、
  // 选中项、徽标、聚焦标签），同时是填充色（开关/滑杆/按钮/页签指示条，104 处）。
  // 它必须双向可读：作文字落在卡片底 ≥ 3（WCAG 1.4.11 非正文要求 3:1），
  // 作填充承白字 ≥ 3。HA 默认 #009AC7 两项同为 3.26，镜像 40 档 #C87E00 完全相同。
  // 不用 4.5：HA 官方自身 light 模式 on-primary-normal(40)/fill-primary-normal-resting(90)
  // 只有 2.86，4.5 门禁会把主色档压成深褐、丢掉品牌琥珀。
  ["card-background-color", "primary-color", 3],
  // fill-primary-quiet-resting 由色阶 95 档派生（不再要求主题显式声明），
  // 这里直接用档位自证：40 档文字落在 95 档底上 = 3.04。
  ["ha-color-primary-95", "ha-color-primary-40", 3],
  // 文本、辅助色与 --yl-primary-text 品牌文字色对比度守卫
  ["primary-background-color", "primary-text-color", 4.5],
  ["primary-background-color", "secondary-text-color", 4.5],
  ["card-background-color", "primary-text-color", 4.5],
  ["card-background-color", "secondary-text-color", 4.5],
  ["card-background-color", "accent-color", 3],
  ["card-background-color", "success-color", 3],
  ["card-background-color", "yl-primary-text", 4.5],
  ["primary-background-color", "yl-primary-text", 4.5],
  ["yl-surface-soft", "yl-primary-text", 4.5],
];

function fail(message) {
  throw new Error(message);
}

function readText(file) {
  if (!existsSync(file)) {
    fail(`Missing file: ${file}`);
  }
  return readFileSync(file, "utf8");
}

function parseYamlScalar(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  const withoutComment = trimmed.replace(/\s+#.*$/, "");
  const doubleQuoted = withoutComment.match(/^"([^"]*)"\s*$/);
  if (doubleQuoted) {
    return doubleQuoted[1];
  }
  const singleQuoted = withoutComment.match(/^'([^']*)'\s*$/);
  if (singleQuoted) {
    return singleQuoted[1];
  }
  return withoutComment.trim();
}

function parseCssColor(value) {
  const color = parseYamlScalar(value || "");
  let match = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (match) {
    let hex = match[1];
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((part) => `${part}${part}`)
        .join("");
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }

  match = color.match(/^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);
  if (match) {
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
    };
  }

  return null;
}

function relativeLuminance({ r, g, b }) {
  const normalize = (channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * normalize(r) + 0.7152 * normalize(g) + 0.0722 * normalize(b);
}

function contrastRatio(background, foreground) {
  const bg = parseCssColor(background);
  const fg = parseCssColor(foreground);
  if (!bg || !fg) {
    return null;
  }
  const bgLum = relativeLuminance(bg);
  const fgLum = relativeLuminance(fg);
  return (Math.max(bgLum, fgLum) + 0.05) / (Math.min(bgLum, fgLum) + 0.05);
}

function parseThemeKeys(yaml) {
  const themes = new Map();
  const anchors = new Map();
  let currentTheme = null;
  let currentMode = null;

  for (const rawLine of yaml.split(/\r?\n/)) {
    if (!rawLine.trim() || rawLine.trimStart().startsWith("#")) {
      continue;
    }

    const top = rawLine.match(/^"([^"]+)":(?:\s*&([A-Za-z0-9_-]+))?\s*$/);
    if (top) {
      currentTheme = {
        keys: new Set(),
        values: new Map(),
        modes: new Map(),
        modeValues: new Map(),
        mergeAnchors: [],
        modeMergeAnchors: new Map(),
      };
      themes.set(top[1], currentTheme);
      if (top[2]) {
        anchors.set(top[2], currentTheme.keys);
      }
      currentMode = null;
      continue;
    }

    if (!currentTheme) {
      continue;
    }

    const mode = rawLine.match(/^    (light|dark):\s*$/);
    if (mode) {
      currentMode = mode[1];
      currentTheme.modes.set(currentMode, new Set());
      currentTheme.modeValues.set(currentMode, new Map());
      currentTheme.modeMergeAnchors.set(currentMode, []);
      continue;
    }

    const merge = rawLine.match(/^(?:  |      )<<:\s*\*([A-Za-z0-9_-]+)\s*$/);
    if (merge) {
      if (currentMode) {
        currentTheme.modeMergeAnchors.get(currentMode).push(merge[1]);
      } else {
        currentTheme.mergeAnchors.push(merge[1]);
      }
      continue;
    }

    const modeKey = rawLine.match(/^      ([A-Za-z0-9_-]+):\s*(.*)$/);
    if (currentMode && modeKey) {
      currentTheme.modes.get(currentMode).add(modeKey[1]);
      currentTheme.modeValues.get(currentMode).set(modeKey[1], parseYamlScalar(modeKey[2]));
      continue;
    }

    const key = rawLine.match(/^  ([A-Za-z0-9_-]+):\s*(.*)$/);
    if (key && key[1] !== "modes") {
      currentTheme.keys.add(key[1]);
      currentTheme.values.set(key[1], parseYamlScalar(key[2]));
    }
  }

  for (const theme of themes.values()) {
    for (const anchor of theme.mergeAnchors) {
      const source = anchors.get(anchor);
      if (!source) {
        fail(`Unknown YAML merge anchor: ${anchor}`);
      }
      for (const key of source) {
        theme.keys.add(key);
      }
    }

    for (const [mode, modeAnchors] of theme.modeMergeAnchors) {
      const modeTokens = theme.modes.get(mode);
      for (const anchor of modeAnchors) {
        const source = anchors.get(anchor);
        if (!source) {
          fail(`Unknown YAML merge anchor in mode ${mode}: ${anchor}`);
        }
        for (const key of source) {
          modeTokens.add(key);
        }
      }
    }
  }

  return themes;
}

function assertHacsMetadata() {
  const hacs = JSON.parse(readText(HACS_FILE));

  if (hacs.name !== "Yeelight Themes") {
    fail("hacs.json name must stay Yeelight Themes.");
  }
  if (hacs.filename !== "yeelight.yaml") {
    fail("hacs.json filename must point to yeelight.yaml.");
  }
  if (hacs.content_in_root !== false) {
    fail("hacs.json content_in_root must be false for themes/ layout.");
  }
  if ("zip_release" in hacs) {
    fail("hacs.json must not use zip_release for a theme repository.");
  }
}

// 行级 parseThemeKeys 只认既定缩进形态；这里再交给 yaml 库按 YAML 1.2 + uniqueKeys 真实解析一次，
// 重复键（HA 会报 duplicate-key 警告）、错误缩进、未加引号的非字符串取值都会在这里暴露。
function assertThemeYamlParses() {
  let parsed;
  try {
    parsed = parseYaml(readText(THEME_FILE), { uniqueKeys: true });
  } catch (error) {
    fail(`themes/yeelight.yaml is not valid YAML: ${String(error.message).split("\n")[0]}`);
  }

  const names = Object.keys(parsed || {});
  if (names.join("|") !== REQUIRED_THEMES.join("|")) {
    fail(`Parsed YAML theme order or names mismatch: ${names.join(", ")}`);
  }

  for (const [name, theme] of Object.entries(parsed)) {
    if (theme === null || typeof theme !== "object" || Array.isArray(theme)) {
      fail(`${name} must be a mapping of CSS variables.`);
    }

    for (const [key, value] of Object.entries(theme)) {
      if (key === "modes") {
        for (const [mode, overrides] of Object.entries(value || {})) {
          if (!["light", "dark"].includes(mode) || overrides === null || typeof overrides !== "object") {
            fail(`${name} modes must only contain light/dark mappings.`);
          }
          if (Object.values(overrides).some((override) => typeof override !== "string")) {
            fail(`${name} modes.${mode} values must all be quoted strings.`);
          }
        }
        continue;
      }
      if (typeof value !== "string") {
        fail(`${name}.${key} must be a quoted string, got ${value === null ? "null" : typeof value}.`);
      }
    }
  }
}

// 发布三处版本必须同步：package.json / package-lock.json / CHANGELOG 最新一节，
// 且两份 README 的发布说明都要带当前 v{version}，release-notes.mjs 才能拼出中英 Release 正文。
function assertReleaseVersionSync() {
  const { version } = JSON.parse(readText(PACKAGE_FILE));
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    fail(`package.json version must be plain semver, got "${version}".`);
  }

  const lock = JSON.parse(readText(LOCKFILE_FILE));
  if (lock.version !== version || lock.packages?.[""]?.version !== version) {
    fail("package-lock.json version must match package.json.");
  }

  const changelog = readText(CHANGELOG_FILE);
  const firstVersion = changelog.match(/^## \[([^\]]+)\]/m);
  if (!firstVersion || firstVersion[1] !== version) {
    fail(`CHANGELOG.md must start with a "## [${version}]" section, found "${firstVersion?.[1] ?? "none"}".`);
  }
  const escaped = version.replace(/\./g, "\\.");
  if (!new RegExp(`^## \\[${escaped}\\] - \\d{4}-\\d{2}-\\d{2}$`, "m").test(changelog)) {
    fail(`CHANGELOG.md "## [${version}]" heading must carry a release date (YYYY-MM-DD).`);
  }

  const readme = readText(README_FILE);
  const releaseNotes = readme.split(/^## /m).find((section) => section.startsWith("Release notes\n"));
  if (!releaseNotes || !releaseNotes.includes(`v${version}`)) {
    fail(`README.md must have a "## Release notes" section that mentions v${version}.`);
  }

  const readmeZh = readText(README_ZH_FILE);
  const releaseNotesZh = readmeZh.split(/^## /m).find((section) => section.startsWith("发布说明\n"));
  if (!releaseNotesZh || !releaseNotesZh.includes(`v${version}`)) {
    fail(`README_zh.md must have a "## 发布说明" section that mentions v${version}.`);
  }
}
function assertThemeFiles() {
  if (!existsSync(THEMES_DIR)) {
    fail("Missing themes directory.");
  }

  const yamlFiles = readdirSync(THEMES_DIR).filter((file) => /\.ya?ml$/i.test(file));
  if (yamlFiles.length !== 1 || yamlFiles[0] !== "yeelight.yaml") {
    fail(`Expected exactly themes/yeelight.yaml, found: ${yamlFiles.join(", ") || "none"}`);
  }
}

function assertNoYamlMergeKeys() {
  const yaml = readText(THEME_FILE);

  if (/^\s*<<:\s*/m.test(yaml)) {
    fail("themes/yeelight.yaml must not use YAML merge keys because Home Assistant reports duplicate-key warnings for merge overrides.");
  }
  if (/^\s*[^#\n]+:\s*&[A-Za-z0-9_-]+\s*$/m.test(yaml) || /^\s*[^#\n]+:\s*\*[A-Za-z0-9_-]+\s*$/m.test(yaml)) {
    fail("themes/yeelight.yaml must not use YAML anchors or aliases in release output.");
  }
}

function assertThemeTokens() {
  const themes = parseThemeKeys(readText(THEME_FILE));
  const names = [...themes.keys()];

  if (names.join("|") !== REQUIRED_THEMES.join("|")) {
    fail(`Unexpected theme order or names: ${names.join(", ")}`);
  }
  if (names.some((name) => !name.startsWith("Yeelight "))) {
    fail(`All exported theme names must start with Yeelight: ${names.join(", ")}`);
  }

  let darkVariantCount = 0;

  for (const name of REQUIRED_THEMES) {
    const theme = themes.get(name);
    if (!theme) {
      fail(`Missing theme: ${name}`);
    }

    const tokenSets =
      name === "Yeelight Minimal"
        ? ["light", "dark"].map((mode) => {
            const modeTokens = theme.modes.get(mode);
            if (!modeTokens) {
              fail("Yeelight Minimal must define both modes.light and modes.dark.");
            }
            return {
              label: `${name} ${mode}`,
              isDark: mode === "dark",
              modeTokens,
              tokens: new Set([...theme.keys, ...modeTokens]),
              values: new Map([...theme.values, ...(theme.modeValues.get(mode) || new Map())]),
            };
          })
        : theme.modes.has("dark")
          ? [
              {
                label: `${name} dark`,
                isDark: true,
                modeTokens: theme.modes.get("dark"),
                tokens: new Set([...theme.keys, ...theme.modes.get("dark")]),
                values: new Map([...theme.values, ...(theme.modeValues.get("dark") || new Map())]),
              },
            ]
          : [{ label: name, isDark: false, modeTokens: null, tokens: theme.keys, values: theme.values }];

    if (name === "Yeelight Minimal" && theme.modes.get("dark").size < 20) {
      fail("Yeelight Minimal modes.dark must override the light baseline with a real dark palette.");
    }

    for (const { label, isDark, modeTokens, tokens, values } of tokenSets) {
      const missing = REQUIRED_TOKENS.filter((token) => !tokens.has(token));
      if (missing.length > 0) {
        fail(`${label} is missing required tokens: ${missing.join(", ")}`);
      }
      if (modeTokens && !modeTokens.has("yl-primary-text")) {
        fail(`${label} mode block must explicitly define yl-primary-text.`);
      }
      assertUnifiedCardRadius(label, values);
      assertNoDanglingVarRefs(label, tokens, values);
      if (isDark) {
        darkVariantCount += 1;
        assertDarkAvatarContrast(label, tokens, values, modeTokens);
      }
      if (name === "Yeelight Classic Light") {
        assertClassicLightContrast(label, values);
      }
      assertControlContrast(label, tokens, values);
      assertBrandRamp(label, tokens, values, rampKindFor(name));
    }
  }
  if (darkVariantCount !== 4) {
    fail(`Expected 4 dark theme variants with text-light-primary-color, found ${darkVariantCount}.`);
  }
}

function assertUnifiedCardRadius(label, values) {
  const radius = (values.get("ha-card-border-radius") || "").trim();
  if (radius !== "12px") {
    fail(`${label} ha-card-border-radius must be "12px" (single source of truth), got: ${radius || "missing"}`);
  }
  const ylRadius = (values.get("yl-radius-card") || "").trim();
  if (ylRadius !== "12px") {
    fail(`${label} yl-radius-card must align with ha-card-border-radius ("12px"), got: ${ylRadius || "missing"}`);
  }
}

function assertNoDanglingVarRefs(label, tokens, values) {
  const pattern = /var\(\s*--([A-Za-z0-9_-]+)/g;
  for (const [token, value] of values) {
    if (typeof value !== "string" || !value.includes("var(")) {
      continue;
    }
    for (const match of value.matchAll(pattern)) {
      const ref = match[1];
      if (!tokens.has(ref)) {
        fail(`${label} token "${token}" has dangling var(--${ref}) reference.`);
      }
    }
  }
}

function assertDarkAvatarContrast(label, tokens, values, modeTokens) {
  if (!tokens.has("text-light-primary-color")) {
    fail(`${label} dark mode must define text-light-primary-color for ha-user-badge contrast.`);
  }
  if (modeTokens && !modeTokens.has("text-light-primary-color")) {
    fail(`${label} modes.dark must define text-light-primary-color.`);
  }
  const bg = values.get("light-primary-color");
  const fg = values.get("text-light-primary-color");
  const ratio = contrastRatio(bg, fg);
  if (ratio === null || ratio < 7) {
    fail(
      `${label} avatar contrast light-primary-color vs text-light-primary-color is ${ratio === null ? "invalid" : ratio.toFixed(2)}, ` +
        `expected at least 7.00 (WCAG AAA). Values: ${bg} / ${fg}`
    );
  }
}

function assertClassicLightContrast(label, values) {
  const surfaces = ["card-background-color", "primary-background-color"];
  const fgTokens = ["warning-color", "success-color", "accent-color", "secondary-text-color"];
  for (const bgToken of surfaces) {
    const bg = values.get(bgToken);
    for (const fgToken of fgTokens) {
      const fg = values.get(fgToken);
      const ratio = contrastRatio(bg, fg);
      if (ratio === null || ratio < 4.5) {
        fail(
          `${label} contrast ${bgToken} vs ${fgToken} is ${ratio === null ? "invalid" : ratio.toFixed(2)}, ` +
            `expected at least 4.50. Values: ${bg} / ${fg}`
        );
      }
    }
  }
}

function assertControlContrast(label, tokens, values) {
  for (const [backgroundToken, foregroundToken, minimum] of CONTROL_CONTRAST_CHECKS) {
    if (!tokens.has(backgroundToken) || !tokens.has(foregroundToken)) {
      fail(`${label} cannot check contrast because ${backgroundToken} or ${foregroundToken} is missing.`);
    }

    const background = values.get(backgroundToken);
    const foreground = values.get(foregroundToken);
    const ratio = contrastRatio(background, foreground);
    if (ratio === null) {
      fail(`${label} has non-static colors for ${backgroundToken}/${foregroundToken}: ${background} / ${foreground}`);
    }
    if (ratio < minimum) {
      fail(
        `${label} contrast ${backgroundToken} vs ${foregroundToken} is ${ratio.toFixed(2)}, ` +
          `expected at least ${minimum}. Values: ${background} / ${foreground}`
      );
    }
  }
}

// 品牌色阶专项校验。
//
// 不对色阶档位之间做 WCAG 4.5 门禁：HA 2026.10 官方默认主题在 light 模式下
// on-primary-normal(40) / fill-primary-normal-resting(90) 只有 2.85，本身就不达 AA。
// 本主题采用「亮度阶梯镜像」方案 —— 每档相对亮度与 HA 默认逐一相等，只换色相，
// 因此 12 组 primary 语义取色的对比度与官方默认逐一相等（零回退）。
// 若此处加 4.5 门禁，等于要求色阶比官方默认更暗，会把主色档压成深褐、丢掉品牌琥珀。
// 因此这里只校验色阶自身成立：11 档齐全、相对亮度严格单调递增、色相落在琥珀区间。
const BRAND_RAMP_STEPS = ["05", "10", "20", "30", "40", "50", "60", "70", "80", "90", "95"];

// 每套主题的色阶色相区间。
// Classic 两套是「从旧 Lucore 主题整理而来的蓝色主题」（README 明确如此定位），
// 装琥珀色阶会让所有 HA 原生控件变琥珀，而 --primary-color / --yl-accent 是蓝色 ——
// 同一页面出现两套主色，正是本轮要消灭的缺陷，只是方向相反。
const RAMP_HUES = {
  amber: { min: 30, max: 45, text: "amber 30°-45°" },
  blue: { min: 200, max: 220, text: "blue 200°-220°" },
};

function rampKindFor(themeName) {
  return themeName.includes("Classic") ? "blue" : "amber";
}

function assertBrandRamp(label, tokens, values, kind = "amber") {
  const hueRange = RAMP_HUES[kind] || RAMP_HUES.amber;
  const missing = BRAND_RAMP_STEPS.filter((s) => !tokens.has(`ha-color-primary-${s}`));
  if (missing.length > 0) {
    fail(`${label} is missing brand ramp steps: ${missing.join(", ")}`);
  }

  const lums = BRAND_RAMP_STEPS.map((s) => {
    const color = parseCssColor(values.get(`ha-color-primary-${s}`));
    if (!color) {
      fail(`${label} has non-static brand ramp color at step ${s}: ${values.get(`ha-color-primary-${s}`)}`);
    }
    return { step: s, lum: relativeLuminance(color), color };
  });

  for (let i = 1; i < lums.length; i += 1) {
    if (!(lums[i].lum > lums[i - 1].lum)) {
      fail(
        `${label} brand ramp is not monotonic at step ${lums[i].step}: ` +
          `${lums[i - 1].lum.toFixed(4)} -> ${lums[i].lum.toFixed(4)}`
      );
    }
  }

  // 色相必须落在主题品牌区间，否则品牌调性丢失。
  for (const { step, color } of lums) {
    const hue = colorHue(color);
    if (hue === null) {
      continue; // 极暗/极亮档本就接近中性灰，跳过
    }
    if (hue < hueRange.min || hue > hueRange.max) {
      fail(`${label} brand ramp step ${step} hue is ${hue.toFixed(0)}°, expected ${hueRange.text}.`);
    }
  }

  // 镜像保证：40 档必须能承白字（HA fill-loud-resting 恒为 40 且上放白字）。
  const loud = lums.find((l) => l.step === "40");
  const onLoud = (1.0 + 0.05) / (loud.lum + 0.05);
  if (onLoud < 3) {
    fail(`${label} brand ramp step 40 cannot carry white text: contrast ${onLoud.toFixed(2)} < 3.`);
  }

  // 品牌一致性：--yl-accent 必须与 --primary-color 同值。
  // 这两个变量各有一批消费点（--yl-accent 被 base.ts / styles.ts / geometry-*.styles.ts 读，
  // 其中 40+ 处是 color: / outline: / border-color:，需要 ≥3:1），
  // 而 --primary-color 在 HA 2026.10 前端被当作文字色用了 550 处、作填充色 104 处。
  // 两者不同值 = 同一页面出现两套主色，正是本轮要消灭的品牌断裂。
  const primary = (values.get("primary-color") || "").trim().toLowerCase();
  const accent = (values.get("yl-accent") || "").trim().toLowerCase();
  if (primary && accent && primary !== accent) {
    fail(`${label} brand split: yl-accent ${accent} must equal primary-color ${primary}.`);
  }

  // --yl-primary-text 必须属于当前主题的同一品牌色相（防止 Classic 蓝落回琥珀色）。
  const primaryTextColor = parseCssColor(values.get("yl-primary-text"));
  if (!primaryTextColor) {
    fail(`${label} has non-static yl-primary-text: ${values.get("yl-primary-text")}`);
  }
  const ptHue = colorHue(primaryTextColor);
  if (ptHue === null || ptHue < hueRange.min || ptHue > hueRange.max) {
    fail(`${label} yl-primary-text hue is ${ptHue === null ? "achromatic" : `${ptHue.toFixed(0)}°`}, expected ${hueRange.text}.`);
  }
}

function colorHue(color) {
  const max = Math.max(color.r, color.g, color.b);
  const min = Math.min(color.r, color.g, color.b);
  if (max - min < 8) {
    return null;
  }
  const d = max - min;
  let hue;
  if (max === color.r) {
    hue = ((color.g - color.b) / d) % 6;
  } else if (max === color.g) {
    hue = (color.b - color.r) / d + 2;
  } else {
    hue = (color.r - color.g) / d + 4;
  }
  return (hue * 60 + 360) % 360;
}

function assertPreviewSvg() {
  const svg = readText(PREVIEW_SVG_FILE).toLowerCase();
  const staleHexes = ["#ffb84d", "#ffc56d", "#60a5fa", "#22c55e", "#34d399", "#1e3a5f", "#dbeafe", "#513a1d", "#ffe2ae"];
  for (const hex of staleHexes) {
    if (svg.includes(hex)) {
      fail(`assets/preview.svg still contains stale legacy color ${hex}; sync it with themes/yeelight.yaml.`);
    }
  }
  const requiredHexes = ["#c87e00", "#ffa811", "#208fff", "#80bfff", "#9e6300", "#1b7f45", "#1e70bf"];
  for (const hex of requiredHexes) {
    if (!svg.includes(hex)) {
      fail(`assets/preview.svg is missing current theme color ${hex}.`);
    }
  }
}

function assertDocs() {
  const readme = readText(README_FILE);
  const readmeZh = readText(README_ZH_FILE);
  const combined = `${readme}\n${readmeZh}`;

  for (const theme of REQUIRED_THEMES) {
    if (!combined.includes(theme)) {
      fail(`README files must mention ${theme}.`);
    }
  }

  for (const phrase of ["optional companion", "visuals only", "frontend.reload_themes"]) {
    if (!readme.includes(phrase)) {
      fail(`README.md must mention "${phrase}".`);
    }
  }
  if (!/\!\[[^\]]+\]\(assets\/preview\.svg\)/.test(readme)) {
    fail("README.md must include the theme preview image for HACS review.");
  }
  if (!readme.includes("Real Home Assistant screenshots")) {
    fail("README.md must include real Home Assistant screenshots.");
  }

  for (const phrase of ["可选配套主题", "只影响视觉", "frontend.reload_themes"]) {
    if (!readmeZh.includes(phrase)) {
      fail(`README_zh.md must mention "${phrase}".`);
    }
  }
  if (!/\!\[[^\]]+\]\(assets\/preview\.svg\)/.test(readmeZh)) {
    fail("README_zh.md must include the theme preview image for HACS review.");
  }
  if (!readmeZh.includes("真实 Home Assistant 截图")) {
    fail("README_zh.md must include real Home Assistant screenshots.");
  }

  for (const [_theme, screenshot] of REQUIRED_SCREENSHOTS) {
    if (!readme.includes(screenshot) || !readmeZh.includes(screenshot)) {
      fail(`README files must reference ${screenshot}.`);
    }
  }
}

function assertScreenshotEvidence() {
  const report = JSON.parse(readText(SCREENSHOT_REPORT_FILE));
  const capturedThemes = new Map((report.themes || []).map((theme) => [theme.theme, theme]));

  for (const [theme, screenshot] of REQUIRED_SCREENSHOTS) {
    const file = join(ROOT, screenshot);
    if (!existsSync(file)) {
      fail(`Missing real Home Assistant screenshot for ${theme}: ${screenshot}`);
    }
    const size = statSync(file).size;
    if (size < 20_000) {
      fail(`Screenshot for ${theme} is unexpectedly small: ${screenshot}`);
    }

    const entry = capturedThemes.get(theme);
    if (!entry) {
      fail(`Screenshot report must include ${theme}.`);
    }
    if (entry.screenshot !== screenshot) {
      fail(`Screenshot report path mismatch for ${theme}: ${entry.screenshot}`);
    }
    if (entry.activeTheme !== theme || entry.selectedTheme?.theme !== theme) {
      fail(`Screenshot report must confirm ${theme} was the active HA theme.`);
    }
    for (const token of ["primaryColor", "primaryBackgroundColor", "cardBackgroundColor", "haCardBorderRadius", "ylPrimary"]) {
      if (!entry.variables?.[token]) {
        fail(`Screenshot report for ${theme} is missing CSS token sample: ${token}`);
      }
    }
  }
}

function assertNativeControlEvidence() {
  const report = JSON.parse(readText(NATIVE_CONTROL_REPORT_FILE));
  const capturedThemes = new Map((report.themes || []).map((theme) => [theme.theme, theme]));

  for (const { theme, screenshot, dark } of REQUIRED_NATIVE_CONTROL_SCREENSHOTS) {
    const file = join(ROOT, screenshot);
    if (!existsSync(file)) {
      fail(`Missing native HA control screenshot for ${theme}: ${screenshot}`);
    }
    const size = statSync(file).size;
    if (size < 20_000) {
      fail(`Native control screenshot for ${theme} is unexpectedly small: ${screenshot}`);
    }

    const entry = capturedThemes.get(theme);
    if (!entry) {
      fail(`Native control report must include ${theme}.`);
    }
    if (entry.screenshot !== screenshot) {
      fail(`Native control report path mismatch for ${theme}: ${entry.screenshot}`);
    }
    if (entry.activeTheme !== theme || entry.selectedTheme?.theme !== theme) {
      fail(`Native control report must confirm ${theme} was the active HA theme.`);
    }
    if (dark !== undefined && entry.selectedTheme?.dark !== dark) {
      fail(`Native control report must confirm ${theme} dark=${dark}.`);
    }
    if (entry.counts?.select < 1 || entry.counts?.pickerField < 1 || entry.counts?.dropdownItem < 1) {
      fail(`Native control report for ${theme} must include select, picker field, and dropdown item samples.`);
    }
    const contrastEntries = Object.entries(entry.contrast || {});
    if (contrastEntries.length < 5) {
      fail(`Native control report for ${theme} must include all native control contrast samples.`);
    }
    for (const [key, ratio] of contrastEntries) {
      if (typeof ratio !== "number" || ratio < 4.5) {
        fail(`Native control report for ${theme} has low contrast ${key}: ${ratio}`);
      }
    }
  }
}

function assertHacsSubmissionDocs() {
  const body = readText(HACS_PR_BODY_FILE);
  const docs = readText(HACS_SUBMISSION_DOC_FILE);

  if (body.includes("\\n")) {
    fail("HACS PR body template contains literal escaped newline text.");
  }
  if (!body.includes("## Checklist") || !body.includes("## Links")) {
    fail("HACS PR body template must keep the upstream Checklist and Links sections.");
  }
  // release tag 必须与 package.json 的 version 同步，避免 bump 版本后 PR 正文还指向旧 tag。
  const { version } = JSON.parse(readText(PACKAGE_FILE));
  if (!body.includes("hacs.xyz/docs/publish/action") || !body.includes(`releases/tag/v${version}`)) {
    fail(`HACS PR body template must include validation action and the current release link (releases/tag/v${version}).`);
  }
  if (!/actions\/runs\/(\d+|TODO)>/.test(body)) {
    fail("HACS PR body template must include a successful HACS action run link or TODO while preparing the next release.");
  }
  if (!body.includes("- [ ] (For integrations only) I've added the [hassfest action]")) {
    fail("HACS PR body template must leave the integration-only hassfest checklist item unchecked for a theme repository.");
  }
  if (!body.includes("Link to successful hassfest action (if integration): <>")) {
    fail("HACS PR body template must leave the integration-only hassfest link empty for a theme repository.");
  }

  for (const phrase of ["New default repository", "--body-file", "theme", "hacs/default"]) {
    if (!docs.includes(phrase)) {
      fail(`HACS submission notes must mention "${phrase}".`);
    }
  }
}

function canValidateWorkspaceIntegration() {
  return [
    DOCKERFILE,
    CONFIGURATION_FILE,
    ENTRYPOINT_FILE,
    RUN_SH_FILE,
    THEME_MIGRATION_FILE,
    YEELIGHT_UI_PACKAGE,
    LUCORE_UI_PACKAGE,
  ].every((file) => existsSync(file));
}

function assertDistributionIntegration() {
  const dockerfile = readText(DOCKERFILE);
  const configuration = readText(CONFIGURATION_FILE);
  const entrypoint = readText(ENTRYPOINT_FILE);
  const runSh = readText(RUN_SH_FILE);
  const migration = readText(THEME_MIGRATION_FILE);

  if (!dockerfile.includes("extensions/ha_yeelight_themes/themes/yeelight.yaml")) {
    fail("Dockerfile must copy the Yeelight theme package YAML into the image.");
  }
  if (!dockerfile.includes("/opt/lucore-homeassistant/yeelight-themes/yeelight.yaml")) {
    fail("Dockerfile must place the theme package under /opt/lucore-homeassistant/yeelight-themes.");
  }
  if (!entrypoint.includes("sync_yeelight_theme_pack")) {
    fail("docker-entrypoint.sh must sync the Yeelight theme package.");
  }
  if (!entrypoint.includes("$TEMPLATE_ROOT/yeelight-themes/yeelight.yaml")) {
    fail("docker-entrypoint.sh must read the packaged Yeelight theme YAML.");
  }
  if (!entrypoint.includes("$CONFIG_DIR/themes/yeelight.yaml")) {
    fail("docker-entrypoint.sh must sync the package to /config/themes/yeelight.yaml.");
  }
  if (entrypoint.includes("$TEMPLATE_ROOT/config/themes")) {
    fail("docker-entrypoint.sh must not use config/themes as the Yeelight theme source.");
  }
  if (!runSh.includes("/opt/lucore-homeassistant/yeelight-themes:ro")) {
    fail("run.sh --dev-mount must mount the Yeelight theme package source.");
  }
  if (!configuration.includes("/local/yeelight-theme-migration.js")) {
    fail("configuration.yaml must load the Yeelight theme migration frontend module.");
  }
  for (const [legacyName, themeName] of Object.entries({
    yeelight_light: "Yeelight Light",
    yeelight_dark: "Yeelight Dark",
    yeelight_panel: "Yeelight Panel",
    lucore_light: "Yeelight Classic Light",
    lucore_dark: "Yeelight Classic Dark",
  })) {
    if (!migration.includes(legacyName) || !migration.includes(themeName)) {
      fail(`theme-migration.js must map ${legacyName} to ${themeName}.`);
    }
  }
}

// 主题选择统一由 HA 个人资料页承担，packages 里不再有第二套主题选择器，
// 所以"必须暴露 6 个主题"的对象是主题包本身（themes/yeelight.yaml），
// package 只需继续保证不残留旧主题 id。
function assertRuntimePackagesUseThemeNames() {
  const combinedPackages = `${readText(YEELIGHT_UI_PACKAGE)}\n${readText(LUCORE_UI_PACKAGE)}`;
  const legacyIds = [
    "lucore_light",
    "lucore_dark",
    "yeelight_light",
    "yeelight_dark",
    "yeelight_panel",
    "Lucore Light",
    "Lucore Dark",
  ];

  for (const legacyId of legacyIds) {
    if (combinedPackages.includes(legacyId)) {
      fail(`Runtime theme packages must not reference legacy theme id/name: ${legacyId}`);
    }
  }

  const themePackage = readText(THEME_FILE);
  for (const theme of REQUIRED_THEMES) {
    if (!themePackage.includes(`"${theme}":`)) {
      fail(`Theme package must expose ${theme}.`);
    }
  }
}

function assertLegacyThemeSourceRemoved() {
  if (!existsSync(CONFIG_THEMES_DIR)) {
    return;
  }

  const yamlFiles = readdirSync(CONFIG_THEMES_DIR).filter((file) => /\.ya?ml$/i.test(file));
  if (yamlFiles.length > 0) {
    fail(`config/themes must not contain Yeelight-owned source YAML files: ${yamlFiles.join(", ")}`);
  }
}

// 该脚本验证 HACS 发布形态和主题 token 覆盖；完整 YAML 解析仍交给 Home Assistant check_config。
assertHacsMetadata();
assertThemeFiles();
assertNoYamlMergeKeys();
assertThemeTokens();
assertPreviewSvg();
assertDocs();
assertScreenshotEvidence();
assertNativeControlEvidence();
assertHacsSubmissionDocs();
assertThemeYamlParses();
assertReleaseVersionSync();

if (canValidateWorkspaceIntegration()) {
  assertDistributionIntegration();
  assertRuntimePackagesUseThemeNames();
  assertLegacyThemeSourceRemoved();
}

console.log("Yeelight themes validation passed.");
