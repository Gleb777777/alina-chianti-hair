import { getStore } from '@netlify/blobs';
import { sharedDemoEnabled } from '../../.generated/demo-runtime.mjs';
import { createCloudDemoHandler } from '../../server/demo-cloud-handler.mjs';

export default createCloudDemoHandler({
  enabled: sharedDemoEnabled,
  getBlobs: () => getStore({ name: 'chianti-checkout-demo-v1', consistency: 'strong' }),
});

export const config = { path: '/api/demo/*' };
