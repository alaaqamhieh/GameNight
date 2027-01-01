// Puts GOOGLE_MAPS_KEY into a copy of js/gmaps.js for the GitHub Pages backup (see .github/workflows/pages.yml).
// Usage: node tools/pages-key.mjs <path to the copied gmaps.js>. Never run it on the file in the repository.
import { readFileSync, writeFileSync } from 'node:fs';
const file = process.argv[2], key = (process.env.GOOGLE_MAPS_KEY || '').trim(), slot = "export const GMAPS_KEY = '';";
const src = readFileSync(file, 'utf8');
if (src.split(slot).length !== 2) { console.error('::error::js/gmaps.js no longer has the empty GMAPS_KEY line'); process.exit(1); }
if (!key) console.log('::warning::No GOOGLE_MAPS_KEY secret, so Street Scout will use open street photos on GitHub Pages');
else if (!/^[\w-]+$/.test(key)) { console.error('::error::GOOGLE_MAPS_KEY has characters a Google key never has'); process.exit(1); }
else { writeFileSync(file, src.replace(slot, () => `export const GMAPS_KEY = '${key}';`)); console.log('Maps key added to the published copy'); }
