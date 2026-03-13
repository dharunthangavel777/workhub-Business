import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qsxcfchloocncsxzcdko.supabase.co';
const supabaseAnonKey = 'sb_publishable_if7isSiDHWJZP87judP5qg_anvkwp0v';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
