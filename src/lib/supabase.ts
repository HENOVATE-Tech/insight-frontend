import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fail gracefully if config is missing (prevents white screen of death)
// The AuthContext will catch the fact that supabase is not working later.
let supabaseClient;
try {
    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Missing Supabase Environment Variables');
    }
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
} catch (error) {
    console.error('Supabase Setup Error:', error);
    // Return a mocked client to allow the app to render (and show an error UI instead of crashing)
    supabaseClient = {
        auth: {
            getSession: async () => ({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
            signOut: async () => ({ error: null }),
            signInWithPassword: async () => ({ data: {}, error: new Error('Supabase not configured') }),
            signUp: async () => ({ data: {}, error: new Error('Supabase not configured') }),
            signInWithOAuth: async () => ({ data: {}, error: new Error('Supabase not configured') }),
        }
    } as any;
}

export const supabase = supabaseClient;
