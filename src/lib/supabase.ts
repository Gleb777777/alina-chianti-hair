import { createClient } from '@supabase/supabase-js';
import { demoCheckoutEnabled } from '../checkout/demo';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// The isolated demo must never query or modify the live Supabase project.
export const supabase = demoCheckoutEnabled
  ? createClient('https://demo.invalid', 'demo-public-placeholder', {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: async () => new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }) },
    })
  : createClient(supabaseUrl, supabaseAnonKey);
