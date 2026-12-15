// Zkopíruje valdez-brand/shared a valdez-brand/assets do každé šablony (HyperFrames servíruje jen složku projektu).
// Spuštění: node valdez-brand/scripts/sync-shared.mjs   (nebo npm run sync v šabloně)
import { cpSync, readdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tdir = join(root, "templates");
for (const t of readdirSync(tdir)) {
  const p = join(tdir, t);
  if (!existsSync(join(p, "index.html"))) continue;
  for (const d of ["shared", "brand-assets"]) rmSync(join(p, d), { recursive: true, force: true });
  cpSync(join(root, "shared"), join(p, "shared"), { recursive: true });
  cpSync(join(root, "assets"), join(p, "brand-assets"), { recursive: true });
  console.log("sync →", t);
}
