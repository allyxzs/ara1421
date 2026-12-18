// CLI: demo | design <file.json> | grafico [path] | serve | --version
import { readFileSync, writeFileSync } from "node:fs";
import { demo, design, graficoSvg } from "./core.ts";
import { serve, PORT } from "./servidor.ts";

const LABELS: Record<string, string[]> = {
  en: ["CubeSat Designer", "modules", "total mass", "power margin", "link margin"],
  pt: ["CubeSat Designer", "módulos", "massa total", "margem de energia", "margem de enlace"],
  es: ["CubeSat Designer", "módulos", "masa total", "margen de energía", "margen de enlace"],
};

function printResult(data: ReturnType<typeof demo>, lang: string): void {
  const l = LABELS[lang] ?? LABELS.en;
  console.log(`ARA 1421 — ${l[0]} (demo, 2026-12-18)`);
  for (const r of data.rows) {
    console.log(`- ${r.name.padEnd(18)} ${r.mass_kg.toFixed(2)} kg  ${r.power_w.toFixed(1)} W  ${r.mass_share_pct.toFixed(1)}%  ${r.verdict}`);
  }
  const s = data.summary;
  console.log(`${s.count} ${l[1]} · ${l[2]} ${s.total_mass_kg} kg / ${s.mass_limit_kg} kg · ${l[3]} ${s.power_margin_w} W · ${l[4]} ${s.link_margin_db} dB`);
}

const raw = process.argv.slice(2);
let lang = "en";
const args: string[] = [];
for (let i = 0; i < raw.length; i++) {
  if (raw[i] === "--lang" && i + 1 < raw.length) { lang = raw[i + 1]; i++; }
  else args.push(raw[i]);
}
const cmd = args[0] ?? "--help";
if (cmd === "--version") console.log("ara1421 1.0.0");
else if (cmd === "demo") printResult(demo(), lang);
else if (cmd === "design") {
  const data = JSON.parse(readFileSync(args[1], "utf-8"));
  const items = Array.isArray(data.items) ? data.items : [data];
  printResult(design(items, data.bus ?? {}), lang);
} else if (cmd === "grafico") {
  const svg = graficoSvg();
  if (args[1]) writeFileSync(args[1], svg); else process.stdout.write(svg);
} else if (cmd === "serve") serve(PORT);
else console.log("usage: ara1421 demo|design <file.json>|grafico [path]|serve|--version [--lang en|pt|es]");
