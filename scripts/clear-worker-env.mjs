import { readFile, writeFile } from "node:fs/promises";

const workerEnv = new URL("../.open-next/cloudflare/next-env.mjs", import.meta.url);
const generated = await readFile(workerEnv, "utf8");
const modes = ["production", "development", "test"];

if (!modes.every((mode) => generated.includes(`export const ${mode} = `))) {
  throw new Error("Unexpected OpenNext environment module. Check the Worker bundle before deploying.");
}

// OpenNext embeds Next.js dotenv files here. Worker secrets must come from runtime bindings.
await writeFile(workerEnv, modes.map((mode) => `export const ${mode} = {};\n`).join(""));
