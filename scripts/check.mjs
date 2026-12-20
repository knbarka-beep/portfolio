// Runs every check, lists what failed and exits 1 if anything did.
import { spawn } from "node:child_process";

const cwd = new URL("..", import.meta.url);
const run = (name) =>
  new Promise((resolve) => {
    let output = "";
    const child = spawn(`npm run ${name}`, { cwd, shell: true });
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("close", (code) => resolve({ name, code, output }));
  });

// Lint runs on its own at the same time. The other three share .next, so they run in order.
const chain = async () => {
  const results = [];
  for (const name of ["typecheck", "build", "test"]) results.push(await run(name));
  return results;
};
const [lint, rest] = await Promise.all([run("lint"), chain()]);
const results = [lint, ...rest];

for (const { output } of results) process.stdout.write(output);
const failed = results.filter((r) => r.code !== 0).map((r) => r.name);
console.log(failed.length ? `\nFailed: ${failed.join(", ")}` : "\nAll checks passed.");
process.exitCode = failed.length ? 1 : 0;
