import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { KIT_TAGS } from '../src/base.js';
// SSR/build tooling may import the package without a browser. Registration is
// deferred until a browser imports it; importing must not throw in Node.
const entry = await import('@zumer/orbit-kit');
for (const tag of KIT_TAGS.split(',')) {
  const short = await import(`@zumer/orbit-kit/${tag}.js`);
  const documentedLegacy = await import(`@zumer/orbit-kit/src/${tag}.js`);
  assert.deepEqual(Object.keys(short),Object.keys(documentedLegacy));
  const component = 'Orbit' + tag.slice(2).split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');
  assert.equal(typeof entry[component], 'function', tag);
  assert.equal(short[component], entry[component]);
  assert.equal(documentedLegacy[component], entry[component]);
  assert.ok(existsSync(fileURLToPath(import.meta.resolve(`@zumer/orbit-kit/${tag}.js`))));
}
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
assert.deepEqual(pkg.files,['src']);
// Keep stdout machine-readable when this check runs during npm pack --json.
if (!process.env.npm_config_json) {
  console.log('ESM entry, individual imports, legacy subpaths and SSR imports passed.');
}
