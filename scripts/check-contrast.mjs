// Verifies WCAG 2.1 AA contrast (>= 4.5:1 for normal text) across all FloatPlay web tokens.

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function blendRgbaOverHex(rgba, bgHex) {
  const [r, g, b, a] = rgba;
  const [br, bg, bb] = hexToRgb(bgHex);
  return [
    Math.round(r * a + br * (1 - a)),
    Math.round(g * a + bg * (1 - a)),
    Math.round(b * a + bb * (1 - a)),
  ];
}

function relativeLuminance([r, g, b]) {
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fgRgb, bgRgb) {
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const glassPillRgb = blendRgbaOverHex([21, 24, 34, 0.8], '#0D1017');

const pairs = [
  ['Primary #F0F3FA on Page #0D1017', hexToRgb('#F0F3FA'), hexToRgb('#0D1017')],
  ['Primary #F0F3FA on App #151822', hexToRgb('#F0F3FA'), hexToRgb('#151822')],
  ['Primary #F0F3FA on Card #1E2230', hexToRgb('#F0F3FA'), hexToRgb('#1E2230')],
  ['Primary #F0F3FA on Elevated #292F42', hexToRgb('#F0F3FA'), hexToRgb('#292F42')],
  ['Secondary #A8B4CD on Page #0D1017', hexToRgb('#A8B4CD'), hexToRgb('#0D1017')],
  ['Secondary #A8B4CD on App #151822', hexToRgb('#A8B4CD'), hexToRgb('#151822')],
  ['Secondary #A8B4CD on Card #1E2230', hexToRgb('#A8B4CD'), hexToRgb('#1E2230')],
  ['Secondary #A8B4CD on Glass Pill', hexToRgb('#A8B4CD'), glassPillRgb],
  ['Muted #8E9BB8 on Page #0D1017', hexToRgb('#8E9BB8'), hexToRgb('#0D1017')],
  ['Muted #8E9BB8 on App #151822', hexToRgb('#8E9BB8'), hexToRgb('#151822')],
  ['Muted #8E9BB8 on Card #1E2230', hexToRgb('#8E9BB8'), hexToRgb('#1E2230')],
  ['Muted Elevated #98A4C0 on #292F42', hexToRgb('#98A4C0'), hexToRgb('#292F42')],
  ['Mint #2CE5C5 on #0D1017', hexToRgb('#2CE5C5'), hexToRgb('#0D1017')],
  ['Mint #2CE5C5 on #151822', hexToRgb('#2CE5C5'), hexToRgb('#151822')],
  ['Mint #2CE5C5 on #1E2230', hexToRgb('#2CE5C5'), hexToRgb('#1E2230')],
  ['Mint #2CE5C5 on #292F42', hexToRgb('#2CE5C5'), hexToRgb('#292F42')],
  ['Mint #2CE5C5 on Glass Pill', hexToRgb('#2CE5C5'), glassPillRgb],
  ['Button #0B151A on Mint #2CE5C5', hexToRgb('#0B151A'), hexToRgb('#2CE5C5')],
  ['Button #0B151A on Hover #52F0D4', hexToRgb('#0B151A'), hexToRgb('#52F0D4')],
  ['Warm #FF9F43 on #151822', hexToRgb('#FF9F43'), hexToRgb('#151822')],
  ['Warm #FF9F43 on #1E2230', hexToRgb('#FF9F43'), hexToRgb('#1E2230')],
  ['Ghost Active #1A1200 on #FEBC2E', hexToRgb('#1A1200'), hexToRgb('#FEBC2E')],
  ['Win Green #28C840 on #1E2230', hexToRgb('#28C840'), hexToRgb('#1E2230')],
];

let minRatio = Infinity;
let failures = 0;

for (const [label, fg, bg] of pairs) {
  const ratio = contrastRatio(fg, bg);
  if (ratio < minRatio) minRatio = ratio;
  const pass = ratio >= 4.5;
  if (!pass) failures++;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${ratio.toFixed(2)}:1 — ${label}`);
}

console.log(`\nChecked ${pairs.length} pairs. Minimum contrast ratio: ${minRatio.toFixed(2)}:1`);
if (failures > 0) {
  console.error(`${failures} pair(s) failed WCAG AA 4.5:1.`);
  process.exit(1);
}
