// ARA 1421 CubeSat Designer — core budget math (zero dependencies).
export interface Module { name?: string; mass_kg: number; power_w: number; volume_u: number; }
export interface Bus {
  size_u: number; solar_w: number; sun_fraction: number; battery_wh: number;
  tx_power_w: number; freq_mhz: number; distance_km: number;
  rx_gain_dbi: number; tx_gain_dbi: number; sensitivity_dbm: number;
}
export const DEFAULT_BUS: Bus = {
  size_u: 3, solar_w: 18, sun_fraction: 0.62, battery_wh: 40,
  tx_power_w: 2, freq_mhz: 437, distance_km: 1200,
  rx_gain_dbi: 12, tx_gain_dbi: 0, sensitivity_dbm: -110,
};
export const DEMO_MODULES: Module[] = [
  { name: "Structure", mass_kg: 0.31, power_w: 0, volume_u: 0.5 },
  { name: "EPS + battery", mass_kg: 0.38, power_w: 0.4, volume_u: 0.5 },
  { name: "OBC + ADCS", mass_kg: 0.29, power_w: 1.6, volume_u: 0.5 },
  { name: "Payload camera", mass_kg: 0.42, power_w: 2.5, volume_u: 1 },
  { name: "UHF radio", mass_kg: 0.18, power_w: 1.2, volume_u: 0.5 },
];

function num(v: unknown, key: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`field ${key} must be a number`);
  return v;
}
const round = (v: number, p: number): number => Math.round(v * 10 ** p) / 10 ** p;

// Free-space path loss in dB: 32.44 + 20log10(d_km) + 20log10(f_MHz).
export function fsplDb(distanceKm: number, freqMhz: number): number {
  if (distanceKm <= 0 || freqMhz <= 0) throw new Error("distance and frequency must be positive");
  return 32.44 + 20 * Math.log10(distanceKm) + 20 * Math.log10(freqMhz);
}

export function linkMarginDb(bus: Bus): number {
  const txDbm = 10 * Math.log10(bus.tx_power_w * 1000);
  const rxDbm = txDbm + bus.tx_gain_dbi + bus.rx_gain_dbi - fsplDb(bus.distance_km, bus.freq_mhz);
  return rxDbm - bus.sensitivity_dbm;
}

// Orbit-average power margin: solar only counts while sunlit.
export function powerMarginW(modules: Module[], bus: Bus): number {
  const load = modules.reduce((s, m) => s + m.power_w, 0);
  return bus.solar_w * bus.sun_fraction - load;
}

// Battery energy to survive the eclipse fraction of a ~95 min LEO orbit.
export function eclipseEnergyWh(modules: Module[], bus: Bus, periodMin = 95): number {
  const load = modules.reduce((s, m) => s + m.power_w, 0);
  return load * (1 - bus.sun_fraction) * (periodMin / 60);
}

export function design(modules: Module[], busIn: Partial<Bus> = {}) {
  if (!Array.isArray(modules) || modules.length === 0) throw new Error("items must be a non-empty list");
  const bus: Bus = { ...DEFAULT_BUS, ...busIn };
  if (bus.size_u <= 0 || bus.sun_fraction < 0 || bus.sun_fraction > 1) {
    throw new Error("size_u must be positive and sun_fraction within 0..1");
  }
  const clean = modules.map((m) => ({
    name: String(m.name ?? "Unnamed module"),
    mass_kg: num(m.mass_kg, "mass_kg"),
    power_w: num(m.power_w, "power_w"),
    volume_u: num(m.volume_u, "volume_u"),
  }));
  for (const m of clean) {
    if (m.mass_kg < 0 || m.power_w < 0 || m.volume_u < 0) throw new Error("module values must be >= 0");
  }
  const totalMass = clean.reduce((s, m) => s + m.mass_kg, 0);
  const totalVolume = clean.reduce((s, m) => s + m.volume_u, 0);
  const massLimit = 2.0 * bus.size_u; // ~2 kg per U envelope
  const rows = clean.map((m) => {
    const share = totalMass > 0 ? (100 * m.mass_kg) / totalMass : 0;
    return {
      name: m.name, mass_kg: m.mass_kg, power_w: m.power_w, volume_u: m.volume_u,
      mass_share_pct: round(share, 1),
      verdict: share >= 30 ? "heavy" : "ok",
      hero: m.mass_kg,
    };
  });
  return {
    rows,
    summary: {
      count: rows.length,
      total_mass_kg: round(totalMass, 3),
      mass_limit_kg: massLimit,
      mass_margin_pct: round((100 * (massLimit - totalMass)) / massLimit, 1),
      total_volume_u: round(totalVolume, 2),
      power_margin_w: round(powerMarginW(clean, bus), 2),
      eclipse_wh: round(eclipseEnergyWh(clean, bus), 2),
      battery_wh: bus.battery_wh,
      link_margin_db: round(linkMarginDb(bus), 1),
    },
  };
}

export function demo() {
  return design(DEMO_MODULES.map((m) => ({ ...m })), { ...DEFAULT_BUS });
}

export function graficoSvg(): string {
  const data = demo();
  const max = Math.max(...data.rows.map((r) => r.mass_kg), 0.01);
  const parts = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460">',
    '<rect width="760" height="460" fill="#0a1626"/>',
    '<text x="30" y="40" font-family="sans-serif" font-size="20" fill="#eef6ff">ARA 1421 CubeSat — module mass (kg)</text>',
  ];
  data.rows.forEach((r, i) => {
    const y = 76 + i * 72;
    const w = (430 * r.mass_kg) / max;
    parts.push(`<text x="30" y="${y + 22}" font-family="sans-serif" font-size="15" fill="#b9d2e8">${r.name}</text>`);
    parts.push(`<rect x="220" y="${y}" width="${w.toFixed(1)}" height="30" rx="8" fill="#38bdf8"/>`);
    parts.push(`<text x="${(232 + w).toFixed(1)}" y="${y + 22}" font-family="sans-serif" font-size="15" fill="#eef6ff">${r.mass_kg.toFixed(2)} kg · ${r.mass_share_pct}%</text>`);
  });
  parts.push("</svg>");
  return parts.join("\n") + "\n";
}
