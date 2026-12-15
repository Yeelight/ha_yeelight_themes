#!/usr/bin/env node
// 拼 GitHub Release 正文：英文取 CHANGELOG.md 当前版本一节（沿用历史 Release 的
// "## 1.0.2 - 2026-06-21" 标题格式），中文取 README_zh.md「发布说明」一节。
// RELEASE_TAG 若设置（工作流注入）必须等于 package.json 的 v{version}，避免把错误的 tag 发成 Release。

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_FILE = join(ROOT, "package.json");
const CHANGELOG_FILE = join(ROOT, "CHANGELOG.md");
const README_ZH_FILE = join(ROOT, "README_zh.md");
const OUTPUT_FILE = join(ROOT, "release-notes.md");
const REPO_URL = "https://github.com/Yeelight/ha_yeelight_themes";

function fail(message) {
  throw new Error(message);
}

function readText(file) {
  return readFileSync(file, "utf8");
}

// 取某个二级标题（可带版本/日期后缀）到下一个二级标题之间的正文；三级标题（### Added）属于正文。
function extractSection(markdown, headingPattern) {
  const match = headingPattern.exec(markdown);
  if (!match) {
    return null;
  }
  const start = match.index + match[0].length;
  const next = markdown.indexOf("\n## ", start);
  return markdown.slice(start, next === -1 ? undefined : next).trim();
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const { version } = JSON.parse(readText(PACKAGE_FILE));
const expectedTag = `v${version}`;
const releaseTag = process.env.RELEASE_TAG || expectedTag;
if (releaseTag !== expectedTag) {
  fail(`RELEASE_TAG "${releaseTag}" does not match package.json version "${version}".`);
}

const changelog = readText(CHANGELOG_FILE);
const headingPattern = new RegExp(`^## \\[${escapeRegExp(version)}\\][^\\n]*\\n`, "m");
const english = extractSection(changelog, headingPattern);
if (!english) {
  fail(`CHANGELOG.md has no "## [${version}]" section.`);
}
const datedHeading = changelog.match(new RegExp(`^## \\[${escapeRegExp(version)}\\] - (\\d{4}-\\d{2}-\\d{2})$`, "m"));
const dateSuffix = datedHeading ? ` - ${datedHeading[1]}` : "";

const chinese = extractSection(readText(README_ZH_FILE), /^## 发布说明[^\n]*\n/m);
if (!chinese) {
  fail('README_zh.md has no "## 发布说明" section.');
}
if (!chinese.includes(expectedTag)) {
  fail(`README_zh.md "## 发布说明" must mention ${expectedTag}.`);
}

const body = [
  `## ${version}${dateSuffix}`,
  "",
  english,
  "",
  "---",
  "",
  "## 中文发布说明",
  "",
  chinese,
  "",
  "---",
  `Full changelog: [CHANGELOG.md](${REPO_URL}/blob/${expectedTag}/CHANGELOG.md) · 中文说明：[README_zh.md](${REPO_URL}/blob/${expectedTag}/README_zh.md#发布说明)`,
  "",
].join("\n");

writeFileSync(OUTPUT_FILE, body);
console.log(`Release notes for ${expectedTag} written to ${OUTPUT_FILE} (${body.length} chars).`);
