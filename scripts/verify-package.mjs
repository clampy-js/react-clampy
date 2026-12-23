import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = mkdtempSync(join(tmpdir(), "react-clampy-package-"));
const packCommand = process.platform === "win32" ? process.env.ComSpec : "pnpm";
const packArgs =
  process.platform === "win32"
    ? ["/d", "/s", "/c", `pnpm pack --pack-destination=${temp}`]
    : ["pack", "--pack-destination", temp];

try {
  execFileSync(packCommand, packArgs, {
    cwd: root,
    stdio: "inherit"
  });
  const archive = join(temp, "clampy-js-react-clampy-1.0.0.tgz");
  if (!existsSync(archive)) throw new Error(`Expected packed archive at ${archive}`);

  const listing = execFileSync("tar", ["-tzf", archive], { encoding: "utf8" })
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  const required = ["package/package.json", "package/dist/index.js", "package/dist/index.es.js"];
  for (const entry of required) {
    if (!listing.includes(entry)) throw new Error(`Archive is missing ${entry}`);
  }
  if (listing.some((entry) => entry.startsWith("package/src/"))) {
    throw new Error("Archive unexpectedly contains source files");
  }

  execFileSync("tar", ["-xzf", archive, "-C", temp]);
  const consumer = join(temp, "consumer");
  const consumerModules = join(consumer, "node_modules");
  const packageModules = join(temp, "package", "node_modules");
  const scope = join(consumerModules, "@clampy-js");
  mkdirSync(scope, { recursive: true });
  mkdirSync(packageModules, { recursive: true });
  symlinkSync(join(temp, "package"), join(scope, "react-clampy"), "junction");

  for (const dependency of [
    "@clampy-js/clampy",
    "element-resize-detector",
    "prop-types",
    "react",
    "react-dom"
  ]) {
    const destination = join(packageModules, dependency);
    mkdirSync(dirname(destination), { recursive: true });
    symlinkSync(join(root, "node_modules", dependency), destination, "junction");
  }

  const entry = join(consumer, "check.mjs");
  writeFileSync(
    entry,
    `import { createRequire } from "node:module";
import Clampy from "@clampy-js/react-clampy";
if (typeof Clampy !== "function") throw new Error("ESM default export is not a component");
const require = createRequire(import.meta.url);
const cjs = require("@clampy-js/react-clampy");
if (typeof cjs !== "function") throw new Error("CJS default export is not a component");\n`
  );
  execFileSync(process.execPath, [entry], { cwd: consumer, stdio: "inherit" });
  console.log(`Verified ${required.join(", ")} and ESM/CJS public imports.`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
