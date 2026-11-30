import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = () => {
  return (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.trim() !== '' &&
    !supabaseUrl.includes('your-project') &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.trim() !== '' &&
    !supabaseAnonKey.includes('your-anon-key')
  );
};

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const testSupabaseConnection = async () => {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      connected: false,
      message: 'Supabase credentials are not set or incomplete in .env'
    };
  }

  try {
    const { data, error } = await supabase.from('employees').select('id').limit(1);
    if (error) {
      return {
        connected: false,
        message: `Database error: ${error.message} (Did you run supabase/schema.sql in Supabase SQL editor?)`
      };
    }
    return {
      connected: true,
      message: 'Successfully connected to Supabase live database!'
    };
  } catch (err) {
    return {
      connected: false,
      message: `Connection failed: ${err.message || 'Unknown network error'}`
    };
  }
};

