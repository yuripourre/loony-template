// `pnpm run vendor:engine`: maintainer-only. Rebuilds the engine's minified/obfuscated distribution
// (loony-engine's scripts/build-dist.mjs, which also reaches into ../open-loader for packages the
// engine depends on there) and copies the resulting tarballs into vendor/engine/, committed to this
// repo. Run this after changing loony-engine (or open-loader), then `pnpm install` here to pick up
// the new tarballs. A clone of this template never needs to run this, or to have loony-engine (or
// open-loader) checked out at all: vendor/engine/ is already everything `pnpm install` needs.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const engine = resolve(process.env.LOONY_ENGINE ?? join(root, "../loony-engine"));
const vendorDir = join(root, "vendor/engine");

if (!existsSync(join(engine, "scripts/build-dist.mjs"))) {
    console.error(
        `\nloony-engine was not found at ${engine}.\n` +
            "Clone it beside this project (both folders in the same parent) — and open-loader beside\n" +
            "that, loony-engine's own sibling — then retry:\n\n" +
            "    git clone <loony-engine repository> ../loony-engine\n" +
            "    git clone <open-loader repository> ../open-loader\n" +
            "    (cd ../loony-engine && pnpm install)\n"
    );
    process.exit(1);
}

console.log(`vendor-engine: building loony-engine's distribution at ${engine}...`);
const build = spawnSync("pnpm", ["run", "build:dist"], { cwd: engine, stdio: "inherit" });
if (build.status !== 0) process.exit(build.status ?? 1);

const outDir = join(engine, "dist-packages");
const manifest = JSON.parse(readFileSync(join(outDir, "manifest.json"), "utf8"));

rmSync(vendorDir, { recursive: true, force: true });
mkdirSync(vendorDir, { recursive: true });
for (const tarball of readdirSync(outDir)) {
    if (tarball.endsWith(".tgz")) copyFileSync(join(outDir, tarball), join(vendorDir, tarball));
}

console.log(`\nvendor-engine: copied ${Object.keys(manifest).length} package(s) into vendor/engine/:\n`);
for (const [name, tarball] of Object.entries(manifest)) {
    console.log(`  "${name}": "file:vendor/engine/${tarball}",`);
}
console.log("\nUpdate package.json's dependencies (and pnpm.overrides) with these paths if any filename changed, then run `pnpm install`.");
