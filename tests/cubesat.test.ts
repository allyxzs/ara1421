import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { demo, design, eclipseEnergyWh, fsplDb, graficoSvg, linkMarginDb, powerMarginW, DEFAULT_BUS, DEMO_MODULES } from "../src/core.ts";
import { handle } from "../src/servidor.ts";
import { PAGE } from "../src/pagina.ts";

test("free-space path loss matches hand calculation", () => {
  // 32.44 + 20log10(1200) + 20log10(437) = 32.44 + 61.58 + 52.81 = 146.83 dB
  assert.ok(Math.abs(fsplDb(1200, 437) - 146.83) < 0.05);
  assert.throws(() => fsplDb(0, 437));
});

test("link margin positive for demo bus", () => {
  // TX 33.01 dBm + 12 dBi - 146.83 dB = -101.82 dBm vs -110 sensitivity
  assert.ok(Math.abs(linkMarginDb(DEFAULT_BUS) - 8.18) < 0.1);
});

test("power balance and eclipse energy", () => {
  const load = DEMO_MODULES.reduce((s, m) => s + m.power_w, 0);
  assert.ok(Math.abs(powerMarginW(DEMO_MODULES, DEFAULT_BUS) - (18 * 0.62 - load)) < 1e-9);
  assert.ok(eclipseEnergyWh(DEMO_MODULES, DEFAULT_BUS) > 0);
  assert.ok(eclipseEnergyWh(DEMO_MODULES, DEFAULT_BUS) < DEFAULT_BUS.battery_wh);
});

test("demo budgets and verdicts", () => {
  const d = demo();
  assert.equal(d.summary.count, 5);
  assert.ok(Math.abs(d.summary.total_mass_kg - 1.58) < 1e-9);
  assert.equal(d.summary.mass_limit_kg, 6);
  assert.ok(d.rows.every((r) => r.verdict === "ok" || r.verdict === "heavy"));
  const heavy = design([{ name: "Big", mass_kg: 1, power_w: 1, volume_u: 1 },
                        { name: "Small", mass_kg: 0.1, power_w: 0, volume_u: 0.1 }]);
  assert.equal(heavy.rows[0].verdict, "heavy");
  assert.throws(() => design([]));
  assert.throws(() => design([{ name: "x", mass_kg: -1, power_w: 0, volume_u: 0 }]));
});

test("grafico deterministic", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("ARA 1421"));
});

test("health and design endpoints", () => {
  const health = handle("GET", "/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(JSON.parse(health.payload), { ok: true, agente: "ara1421", porta: 14210 });
  const ok = handle("POST", "/api/design", JSON.stringify({ name: "Cam", mass_kg: 0.4, power_w: 2, volume_u: 1 }));
  assert.equal(ok.status, 200);
  assert.equal(handle("POST", "/api/design", '{"mass_kg":"x"}').status, 400);
});

test("trilingual page: same i18n keys en/pt/es, selector, saved preference", () => {
  const m = PAGE.match(/var I18N=(\{.*?\});\nvar FIELDS/s);
  assert.ok(m, "I18N dictionary present");
  const i18n = JSON.parse(m[1]);
  assert.deepEqual(Object.keys(i18n).sort(), ["en", "es", "pt"]);
  assert.deepEqual(Object.keys(i18n.pt).sort(), Object.keys(i18n.en).sort());
  assert.deepEqual(Object.keys(i18n.es).sort(), Object.keys(i18n.en).sort());
  assert.ok(PAGE.includes('data-lang="pt"'));
  assert.ok(PAGE.includes("localStorage"));
  assert.ok(PAGE.includes('lang="en"'));
});

test("three READMEs exist and link each other", () => {
  for (const name of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const text = readFileSync(name, "utf-8");
    for (const link of ["README.md", "README.pt-BR.md", "README.es.md", "assets/demo.gif"]) {
      assert.ok(text.includes(link), `${name} missing ${link}`);
    }
  }
});
