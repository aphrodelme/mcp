import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts", cli: "src/cli.ts" },
  outDir: "dist",
  format: ["esm"],
  target: "es2022",
  platform: "node",
  dts: { entry: { index: "src/index.ts" } },
  external: ["@aphrodel/sdk", "@modelcontextprotocol/sdk", "viem", "zod"],
  banner: { js: "" },
  sourcemap: false,
  clean: true,
  splitting: false,
});
