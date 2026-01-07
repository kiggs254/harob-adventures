
import { createClient } from '@supabase/supabase-js';

/**
 * Initializes and exports the Supabase client.
 * This function is self-executing and ensures that the exported `supabase`
 * constant is either a valid client instance or null.
 */
const initializeSupabase = () => {
    // These variables are injected by the Vite build process via `vite.config.ts`.
    // They are sourced from your hosting provider's environment variables (e.g., VITE_SUPABASE_URL).
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;

    if (supabaseUrl && supabaseKey) {
        try {
            const client = createClient(supabaseUrl, supabaseKey);
            console.log('✅ Supabase client initialized successfully.');
            return client;
        } catch (error) {
            console.error("❌ Error creating Supabase client:", error);
            return null;
        }
    } else {
        console.warn(`
        *****************************************************************
        *               Supabase Initialization Failed                  *
        *****************************************************************
        - The application will fall back to read-only local data.
        -
        - TROUBLESHOOTING:
        - Could not find Supabase credentials. Ensure you have set
        - VITE_SUPABASE_URL and VITE_SUPABASE_KEY in your hosting
        - environment variables and redeployed the application.
        *****************************************************************
        `);
        return null;
    }
};

export const supabase = initializeSupabase();