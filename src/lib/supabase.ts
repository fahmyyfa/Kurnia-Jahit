import { createClient } from '@supabase/supabase-js';

// Kredensial Resmi Supabase Proyek Kurnia Jahit
const SUPABASE_RAW_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://agsxexsdtrjwobahktbh.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFnc3hleHNkdHJqd29iYWhrdGJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI2MTMwMzgsImV4cCI6MjEwODE4OTAzOH0.vR6Oc_jM--AiPwZoKe6xj0aB35vPRkJe8pbC1bc5eYk';

// Pastikan base URL valid untuk Supabase Client (@supabase/supabase-js butuh https://project.supabase.co tanpa /rest/v1/)
export const getCleanSupabaseUrl = (url: string): string => {
  let clean = url.trim();
  if (clean.endsWith('/rest/v1/')) {
    clean = clean.replace(/\/rest\/v1\/$/, '');
  } else if (clean.endsWith('/rest/v1')) {
    clean = clean.replace(/\/rest\/v1$/, '');
  }
  return clean;
};

export const SUPABASE_URL = getCleanSupabaseUrl(SUPABASE_RAW_URL);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
