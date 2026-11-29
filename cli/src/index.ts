// CLI `vf` – staví M5 (docs/spec/02-pipeline.md). Zatím jen kostra.
export const VF_COMMANDS = [
  "init", "script check", "sb validate", "sb render-md", "assets search", "assets prompts", "assets ingest",
  "stills", "sheet", "approve", "gate", "vo", "timing", "gen", "3d scene", "3d preview", "3d render",
  "character rig", "audio", "qa", "render", "rubric", "status", "style new", "style import", "style validate", "style preview",
] as const;
