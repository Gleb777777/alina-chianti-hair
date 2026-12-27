import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

// Only this PR preview gets the demo. Production and other branches stay disabled.
const headBranch = process.env.HEAD || process.env.BRANCH;
const enabled = process.env.CONTEXT === 'deploy-preview' && headBranch === 'feat/test-checkout'
  || process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'feat/test-checkout';
console.log(`Checkout preview: context=${process.env.CONTEXT}, head=${headBranch}, enabled=${enabled}`);
mkdirSync('.generated', { recursive: true });
writeFileSync('.generated/demo-runtime.mjs', `export const sharedDemoEnabled = ${enabled};\n`);
process.env.VITE_CHECKOUT_DEMO = String(enabled);
process.env.VITE_SHARED_DEMO = String(enabled);
await build();
if (enabled) writeFileSync('dist/_headers', '/*\n  X-Robots-Tag: noindex, nofollow\n');
