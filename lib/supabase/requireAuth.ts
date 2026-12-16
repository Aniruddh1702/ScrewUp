import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireAuthenticatedUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication is not configured. Please sign in after configuring Supabase." },
        { status: 401 }
      ),
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please sign in with Google to continue." },
        { status: 401 }
      ),
    };
  }

  return { user, errorResponse: null };
}
