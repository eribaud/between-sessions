// Generates tokens.css from tokens.json. Never edit tokens.css by hand.
// Run from this folder:  node build-tokens.mjs
// Dots in token paths become dashes (color.text.default -> --color-text-default),
// and references like "{color.brand.600}" become var(--color-brand-600).
import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const tokens = JSON.parse(readFileSync(new URL('tokens.json', here), 'utf8'));

const lines = [];
const known = new Set();
const refs = [];

function walk(node, path) {
  // A token is a plain string or number, or an object with a "value"
  if (typeof node === 'string' || typeof node === 'number') return add(path, String(node), '');
  if (node && typeof node === 'object' && 'value' in node) return add(path, String(node.value), node.description || '');
  for (const [key, child] of Object.entries(node)) walk(child, [...path, key]);
}

function add(path, value, description) {
  const name = '--' + path.join('-');
  known.add(path.join('.'));
  const css = value.replace(/\{([^}]+)\}/g, (_, ref) => { refs.push([name, ref]); return `var(--${ref.replace(/\./g, '-')})`; });
  lines.push(`  ${name}: ${css};${description ? ` /* ${description} */` : ''}`);
}

walk(tokens, []);

const missing = refs.filter(([, ref]) => !known.has(ref));
if (missing.length) {
  console.error('Unknown references:\n' + missing.map(([n, r]) => `  ${n} -> {${r}}`).join('\n'));
  process.exit(1);
}

const css = `/* Between Sessions design tokens.
   Generated from tokens.json by build-tokens.mjs. Do not edit by hand. */
:root {
${lines.join('\n')}
}
`;
writeFileSync(new URL('tokens.css', here), css);
console.log(`Wrote tokens.css with ${lines.length} tokens.`);
