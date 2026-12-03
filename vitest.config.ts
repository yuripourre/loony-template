import { defineConfig } from "vitest/config";
import { engineDedupe } from "@loony/core/vite/config";

export default defineConfig({
    plugins: [engineDedupe()],
    test: {
        include: ["tests/**/*.test.ts"],
        environment: "node",
        // The vendored engine packages ship pre-built .js (not .ts) under node_modules. Vite's
        // default SSR heuristic hands those straight to Node's loader instead of its own module
        // graph — which is both stricter (it requires an exact extension on deep bare imports like
        // "@babylonjs/core/Maths/math.color") and skips Vite's "import.meta.env" injection, which
        // some engine code reads for asset URL defaults. Inlining everything routes it all through
        // Vite instead, same as when the engine was consumed as raw .ts source.
        server: {
            deps: {
                inline: true,
            },
        },
    },
});
