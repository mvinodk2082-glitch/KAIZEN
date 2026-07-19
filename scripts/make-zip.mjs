import { execSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, cpSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const releaseDir = join(root, "release");
const stamp = new Date().toISOString().slice(0, 10);
const version = "2.0.0";

mkdirSync(releaseDir, { recursive: true });

// 1) Source package (no node_modules / dist)
const srcZip = join(releaseDir, `kaizen-portal-${version}-source.zip`);
if (existsSync(srcZip)) rmSync(srcZip);
execSync(
  `cd "${root}" && zip -r "${srcZip}" . \
    -x "node_modules/*" \
    -x "dist/*" \
    -x "release/*" \
    -x ".git/*" \
    -x "*.zip" \
    -x ".grok/*"`,
  { stdio: "inherit" }
);

// 2) Built static site ready to host (GitHub Pages dist)
const distZip = join(releaseDir, `kaizen-portal-${version}-dist.zip`);
const distPath = join(root, "dist");
if (!existsSync(distPath)) {
  console.error("dist/ missing — run npm run build first");
  process.exit(1);
}
if (existsSync(distZip)) rmSync(distZip);
execSync(`cd "${root}" && zip -r "${distZip}" dist`, { stdio: "inherit" });

// 3) Convenience copy without version stamp
const latestSrc = join(releaseDir, "kaizen-portal-source.zip");
const latestDist = join(releaseDir, "kaizen-portal-dist.zip");
cpSync(srcZip, latestSrc);
cpSync(distZip, latestDist);

writeFileSync(
  join(releaseDir, "README.txt"),
  `Kaizen Portal 2.0 — release package (${stamp})

Files:
  kaizen-portal-${version}-source.zip  Full source (run: npm install && npm run dev)
  kaizen-portal-${version}-dist.zip    Production build (static files under dist/)
  kaizen-portal-source.zip             Same as source (latest alias)
  kaizen-portal-dist.zip               Same as dist (latest alias)

Live demo (GitHub Pages):
  https://mvinodk2082-glitch.github.io/KAIZEN/

Local preview of dist:
  npx serve dist
  # or: npm run preview
`
);

console.log("\nRelease zips written to release/");
console.log(" -", srcZip);
console.log(" -", distZip);
