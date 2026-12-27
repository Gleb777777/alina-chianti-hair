import { sharedDemoEnabled } from '../../../.generated/demo-runtime.mjs';
import { createDemoProxy } from '../../../server/demo-proxy.mjs';

export const onRequest = ({ request }) => createDemoProxy(sharedDemoEnabled)(request);
