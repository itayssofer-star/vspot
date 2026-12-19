// Fails if any localized data value ({ en, he } outside src/i18n) has no Arabic/Russian translation:
// either inline (ar:/ru: in the same object) or a row in src/i18n/content.ts keyed by its English text.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'src');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const str = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/;
const unescape = (s) => s.replace(/\\(['"`\\])/g, '$1');

const content = fs.readFileSync(path.join(root, 'i18n', 'content.ts'), 'utf8');
const covered = new Set();
for (const line of content.split('\n')) {
  const m = line.match(/^\s*\[\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*,/);
  if (m) covered.add(unescape(m[2]));
}

const missing = [];
for (const file of walk(root).filter((f) => /\.tsx?$/.test(f) && !f.includes(`${path.sep}i18n${path.sep}`))) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(new RegExp(`\\ben:\\s*${str.source}`, 'g'))) {
    const en = unescape(m[2]);
    // Only localized values: an object that also has a Hebrew text
    if (!/\bhe:\s*['"`][^'"`]*[\u0590-\u05FF]/.test(src.slice(Math.max(0, m.index - 400), m.index + 600))) continue;
    // Inline ar + ru in the same object count as translated (required for template text with ${…})
    const nextEn = src.slice(m.index + m[0].length).search(/\ben:/);
    const obj = src.slice(m.index, nextEn < 0 ? m.index + 600 : m.index + m[0].length + nextEn);
    const inline = /\bar:/.test(obj) && /\bru:/.test(obj);
    if (inline) continue;
    if (en.includes('${')) {
      missing.push(`${path.relative(root, file)}: inline ar/ru for \`${en}\``);
    } else if (!covered.has(en)) {
      missing.push(`${path.relative(root, file)}: ${en}`);
    }
  }
}

if (missing.length) {
  console.error(`Missing Arabic/Russian for ${missing.length} text(s):\n  ` + missing.join('\n  '));
  process.exit(1);
}
console.log(`i18n OK: ${covered.size} data texts translated into Arabic and Russian.`);
