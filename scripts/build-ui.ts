import { mkdir, copyFile } from "node:fs/promises";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const srcDir = join(root, "ui", "src");
const distDir = join(root, "ui", "dist");

await mkdir(distDir, { recursive: true });

const result = await Bun.build({
  entrypoints: [join(srcDir, "app.ts")],
  outdir: distDir,
  target: "browser",
  format: "iife",
  minify: true,
  naming: "app.js",
});

if (!result.success) {
  console.error("UI build failed:", result.logs);
  process.exit(1);
}

await copyFile(join(srcDir, "index.html"), join(distDir, "index.html"));
await copyFile(join(srcDir, "styles.css"), join(distDir, "styles.css"));

console.log(`Built EdgeGauge UI -> ${distDir}`);
