import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const sourcePath = "src/content/localization-generated.json";
const outputPath = "src/content/localization-runtime.ts";

const source = await readFile(sourcePath, "utf8");
const translations = JSON.parse(source);

const compressed = Object.fromEntries(
  Object.entries(translations).map(([locale, content]) => [
    locale,
    gzipSync(JSON.stringify(content), { level: 9 }).toString("base64"),
  ]),
);
const bundle = JSON.stringify(compressed);

await writeFile(
  outputPath,
  [
    "// Generated from localization-generated.json during each production build.",
    "// Keep translations compressed so they do not consume the Worker bundle limit.",
    `export const compressedLocalization: Readonly<Record<string, string>> = ${bundle};`,
    "",
  ].join("\n"),
);

process.stdout.write(
  `Packed localization runtime: ${Buffer.byteLength(source)} bytes -> ${Buffer.byteLength(bundle)} base64 bytes\n`,
);
