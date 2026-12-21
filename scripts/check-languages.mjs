// Lists every English text that is NOT yet translated in each language.
// Run with: npm run check-languages
import { readdir, readFile } from "node:fs/promises";

const dir = "src/messages";
const flat = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    k === "_meta" ? [] : v && typeof v === "object" && !Array.isArray(v) ? flat(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

const en = flat(JSON.parse(await readFile(`${dir}/en.json`, "utf8")));
for (const file of (await readdir(dir)).filter((f) => f.endsWith(".json") && f !== "en.json")) {
  const keys = new Set(flat(JSON.parse(await readFile(`${dir}/${file}`, "utf8"))));
  const missing = en.filter((k) => !keys.has(k));
  console.log(`\n${file}: ${en.length - missing.length} of ${en.length} translated`);
  if (missing.length) console.log("  TODO translate (showing in English for now):\n   - " + missing.join("\n   - "));
}
