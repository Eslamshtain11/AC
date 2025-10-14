import { createClient } from "@supabase/supabase-js";

// Initialise the Supabase client using environment variables.  Vite exposes
// variables prefixed with VITE_ at build time.  If either value is missing
// we emit a console warning to help with local setup.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let supabase: ReturnType<typeof createClient>;

if (url && anon) {
  supabase = createClient(url, anon, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
} else {
  console.warn(
    "Supabase env missing. Add a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY"
  );
  // Provide a minimal stub supabase client that satisfies the API used in the app.
  const stub = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: (_event: any, _callback: any) => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: async () => ({ error: new Error("Supabase not configured") }),
      signUp: async () => ({ error: new Error("Supabase not configured") }),
      signOut: async () => ({}),
    },
    from: (_table: string) => {
      const chain: any = {
        select: async () => ({ data: null, error: null }),
        insert: async () => ({ data: null, error: null }),
        update: async () => ({ data: null, error: null }),
        delete: async () => ({ data: null, error: null }),
        upsert: async () => ({ data: null, error: null }),
        order: (_c: any, _opts?: any) => chain,
        eq: (_c: any, _v: any) => chain,
        neq: (_c: any, _v: any) => chain,
        single: () => chain,
        maybeSingle: () => chain,
      };
      return chain;
    },
  } as any;
  supabase = stub;
}

export { supabase };