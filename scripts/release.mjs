#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const appJson = fileURLToPath(new URL("../apps/dart/app.json", import.meta.url));
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim();
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const bump = args.find((a) => !a.startsWith("--")) ?? "patch";

const releasable = [
  "apps/dart/store/*/release_notes.txt",
  "apps/dart/store/*/play/featureGraphic.png",
  "apps/dart-web/public/screenshots",
];
const otherChanges = () => run("git", ["status", "--porcelain", "--", ".", ...releasable.map((path) => `:!${path}`)]);
const head = () => run("git", ["rev-parse", "HEAD"]);

run("git", ["fetch", "origin", "main"]);
const start = run("git", ["rev-parse", "origin/main"]);
if (otherChanges() !== "") fail("Commit or drop your changes first; only release notes may be uncommitted.");
if (head() !== start) fail("Releases start from an up-to-date main.");

const source = readFileSync(appJson, "utf8");
const current = JSON.parse(source).expo.version;
const [major, minor, patch] = current.split(".").map(Number);
const next =
  { major: `${major + 1}.0.0`, minor: `${major}.${minor + 1}.0`, patch: `${major}.${minor}.${patch + 1}` }[bump] ??
  bump;
if (!/^\d+\.\d+\.\d+$/.test(next)) fail(`Expected patch, minor, major or x.y.z, got "${bump}".`);
const [to, from] = [next, current].map((v) => v.split(".").map(Number));
const differs = to.findIndex((n, i) => n !== from[i]);
if (differs === -1 || to[differs] < from[differs]) fail(`v${next} is not newer than v${current}.`);
if (run("git", ["ls-remote", "--tags", "origin", `refs/tags/v${next}`]) !== "") fail(`v${next} is already tagged.`);

console.log(`Releasing v${next} (from v${current})`);
if (dryRun) process.exit(0);

const branch = `release/v${next}`;
if (run("git", ["branch", "--list", branch]) !== "" || run("git", ["ls-remote", "--heads", "origin", branch]) !== "") {
  fail(`${branch} is left over from an earlier run and may hold its release notes. Finish it, or delete it.`);
}
const step = (cmd, args, problem) => {
  try {
    execFileSync(cmd, args, { cwd: root, stdio: "inherit" });
  } catch {
    fail(problem);
  }
};
step("node", ["scripts/check-store-text.mjs"], "Fix the store texts first.");
step("bash", ["apps/dart/screenshots/update.sh"], "The screenshots failed, so nothing was released.");
if (otherChanges() !== "" || head() !== start) {
  fail("The checkout changed while the screenshots were taken, so nothing was released.");
}

run("git", ["switch", "-c", branch]);
writeFileSync(appJson, source.replace(`"version": "${current}"`, `"version": "${next}"`));
run("git", ["add", "apps/dart/app.json", "apps/dart/store", "apps/dart-web/public/screenshots"]);
run("git", ["commit", "-m", `Release v${next}`]);
run("git", ["checkout", "-"]);

const body = `Bumps Dart Purrphect to v${next}, with its release notes and store screenshots. Merging this is the release: the Release workflow builds and submits through EAS, tags it, and publishes both store listings for review.`;
const unfinished = `${branch} is committed here but has no PR yet. Push it and open the PR by hand.`;
step("git", ["push", "-u", "origin", branch], unfinished);
step("gh", ["pr", "create", "--head", branch, "--title", `Release v${next}`, "--body", body], unfinished);
