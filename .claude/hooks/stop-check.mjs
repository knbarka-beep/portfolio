// Stop hook: when there are uncommitted changes or commits not on origin/main, run the checks before Claude may finish.
// Exit 2 sends the failures back to Claude. After three tries it lets Claude stop.
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const status = run("git", ["status", "--porcelain"]);
// Commits not yet on origin/main. If git cannot tell, the checks run.
const ahead = run("git", ["rev-list", "--count", "origin/main..HEAD"]);
if (status.status === 0 && !status.stdout.trim() && ahead.status === 0 && ahead.stdout.trim() === "0") process.exit(0);

const { session_id = "unknown" } = JSON.parse(readFileSync(0, "utf8") || "{}");
const counter = join(tmpdir(), `portfolio-stop-${session_id}`);

const check = run(process.execPath, ["scripts/check.mjs"]);
if (check.status === 0) {
  rmSync(counter, { force: true });
  process.exit(0);
}

let tries = 1;
try {
  tries += Number(readFileSync(counter, "utf8"));
} catch {}
writeFileSync(counter, String(tries));

if (tries > 3) {
  console.log(JSON.stringify({ systemMessage: "Checks still fail after three tries. Run: node scripts/check.mjs" }));
  process.exit(0);
}
// The end of the output holds the test failures and the list of failed checks.
console.error(`Checks failed (try ${tries} of 3). Fix them before finishing.\n\n${`${check.stdout}${check.stderr}`.slice(-10000)}`);
process.exit(2);
