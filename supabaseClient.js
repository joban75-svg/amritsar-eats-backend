import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// service_role key = full access, bypasses Row Level Security.
// This file is only ever imported by backend code, never sent to a browser.
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
