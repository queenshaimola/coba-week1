import { createClient } from '@supabase/supabase-js';

// Server-only: memakai secret key (melewati RLS). Jangan diimpor dari komponen 'use client'.
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  db: { schema: 'core' },
  auth: { persistSession: false },
});
