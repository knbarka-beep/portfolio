// No phone numbers or email addresses anywhere in the repo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { content, repoFiles, strings } from "./helpers.mjs";

const binary = /\.(png|jpe?g|webp|avif|ico|gif|woff2?)$/i;
const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const phones = [
  /\+\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}\b/, // country code, then eight digits
  /(?<![\d.,])\d{2}[\s-]\d{2}[\s-]\d{2}[\s-]\d{2}(?![\d.,])/, // four pairs of digits
  /(?<![\d.,\w])\d{3}[\s-]\d{2}[\s-]\d{3}(?![\d.,])/, // three, two and three digits
];
// The only addresses allowed: GitHub noreply (git config) and example domains.
const allowedEmail = /@users\.noreply\.github\.com$|@example\./i;

test("no email addresses or phone numbers in repo files", () => {
  const hits = [];
  for (const file of repoFiles()) {
    if (binary.test(file)) continue;
    // SVG path data is only coordinates, so lines with d="..." are skipped for the phone check.
    const text = readFileSync(file, "utf8");
    const noSvg = text.split("\n").filter((l) => !/\sd="/.test(l)).join("\n");
    for (const match of text.match(email) ?? []) if (!allowedEmail.test(match)) hits.push(`${file}: ${match}`);
    for (const re of phones) {
      const m = noSvg.match(re);
      if (m) hits.push(`${file}: phone-like "${m[0]}"`);
    }
  }
  assert.deepEqual(hits, []);
});

test("no eight-digit number without spaces in the text", () => {
  for (const [lang, value] of Object.entries(content)) {
    for (const [path, text] of strings(value)) assert.ok(!/(?<![\d.,])\d{8}(?!\d)/.test(text), `${lang} ${path}`);
  }
});

// GitHub itself commits merges made on the website with its own noreply address.
test("every commit uses a GitHub noreply address", () => {
  const addresses = execSync("git log --format=%ae%n%ce", { encoding: "utf8" }).split("\n").filter(Boolean);
  assert.deepEqual(addresses.filter((a) => !/(@users\.noreply\.github\.com|^noreply@github\.com)$/.test(a)), []);
});

test("no analytics package and no cookie code", () => {
  const { dependencies, devDependencies } = JSON.parse(readFileSync("package.json", "utf8"));
  const packages = Object.keys({ ...dependencies, ...devDependencies });
  assert.deepEqual(packages.filter((p) => /analytics|speed-insights|gtag|posthog|plausible/i.test(p)), []);
  for (const file of repoFiles().filter((f) => /^(app|components|lib)\/.*\.tsx?$|^proxy\.ts$/.test(f))) {
    assert.ok(!/document\.cookie|cookies\b\(|\.cookies\b|set-cookie|googletagmanager/i.test(readFileSync(file, "utf8")), file);
  }
});
