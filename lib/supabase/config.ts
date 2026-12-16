export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    "";
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url && anonKey);
}

export type BusinessRole = "buyer" | "supplier" | "both";

export interface UserProfile {
  id: string;
  google_id: string | null;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  business_name: string | null;
  business_email: string | null;
  phone: string | null;
  industrial_location: string | null;
  business_role: BusinessRole | null;
  onboarding_completed: boolean;
}
