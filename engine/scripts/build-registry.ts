// Registr stylů (docs/spec/03-styly.md §4): projde styles/*/style.json, validuje
// a zapíše engine/src/style/styles.index.json. Nikdo nepíše import stylu ručně.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { StyleSchema } from "../src/style/schema.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const stylesDir = join(root, "styles");
const out = join(root, "engine", "src", "style", "styles.index.json");

const deepMerge = (a: any, b: any): any => {
  if (Array.isArray(b) || typeof b !== "object" || b === null) return b;
  const r: any = { ...a };
  for (const k of Object.keys(b)) r[k] = k in r ? deepMerge(r[k], b[k]) : b[k];
  return r;
};
const raw = new Map<string, any>();
for (const id of readdirSync(stylesDir).sort()) {
  const f = join(stylesDir, id, "style.json");
  if (existsSync(f)) raw.set(id, JSON.parse(readFileSync(f, "utf8")));
}
const resolve = (id: string, seen: string[] = []): any => {
  const s = raw.get(id);
  if (!s) throw new Error(`styl ${id} neexistuje (extends z ${seen.at(-1)})`);
  if (seen.includes(id)) throw new Error(`cyklus v extends: ${[...seen, id].join(" → ")}`);
  return s.extends ? deepMerge(resolve(s.extends, [...seen, id]), s) : s;
};

const errors: string[] = [];
const styles: Record<string, unknown> = {};
for (const id of raw.keys()) {
  const r = StyleSchema.safeParse(resolve(id));
  if (!r.success) { errors.push(`${id}: ${r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`); continue; }
  if (r.data.id !== id) errors.push(`${id}: id v style.json (${r.data.id}) neodpovídá složce`);
  styles[id] = r.data;
}
if (errors.length) { console.error("Neplatné styly:\n" + errors.join("\n")); process.exit(1); }
writeFileSync(out, JSON.stringify(styles, null, 1));
console.log(`registr: ${Object.keys(styles).length} stylů → ${out.replace(root + "/", "")}`);
