// Rychlé stills: jeden bundle, více scén/stylů. Použití:
//   tsx scripts/stills.ts <outDir> <styleId:Scene,Scene> [...]   (obě orientace)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [out, ...jobs] = process.argv.slice(2);
if (!out || !jobs.length) throw new Error("tsx scripts/stills.ts <outDir> <style:Scene,Scene>...");
fs.mkdirSync(out, { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME ?? "/opt/pw-browsers/chromium";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const job of jobs) {
  const [styleId, scenes] = job.split(":");
  for (const scene of scenes!.split(",")) {
    for (const [id, tag] of [["SceneStill", "v"], ["SceneStill-16x9", "h"]] as const) {
      const inputProps = { styleId, scene };
      const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
      await renderStill({ composition, serveUrl, inputProps, browserExecutable, frame: 75, output: path.join(out, `${styleId}-${scene}-${tag}.png`) });
    }
  }
  console.log("hotovo", styleId);
}
