import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

// Only this PR preview gets the demo. Production and other branches stay disabled.
const enabled = process.env.CONTEXT === 'deploy-preview' && process.env.BRANCH === 'feat/test-checkout';
mkdirSync('.generated', { recursive: true });
writeFileSync('.generated/demo-runtime.mjs', `export const sharedDemoEnabled = ${enabled};\n`);
process.env.VITE_CHECKOUT_DEMO = String(enabled);
process.env.VITE_SHARED_DEMO = String(enabled);
await build();
if (enabled) writeFileSync('dist/_headers', '/*\n  X-Robots-Tag: noindex, nofollow\n');
