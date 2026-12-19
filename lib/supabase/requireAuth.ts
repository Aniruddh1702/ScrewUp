import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionUser, type SessionPayload } from "@/lib/auth";

export interface AuthenticatedActor {
  id: string;
  email: string;
  name: string;
  companyName: string;
  zone: string;
  role: "buyer" | "supplier" | "both";
}

export function requireRole(
  user: AuthenticatedActor,
  allowed: Array<"buyer" | "supplier" | "both">
): NextResponse | null {
  if (allowed.includes(user.role) || user.role === "both") {
    return null;
  }
  return NextResponse.json(
    {
      error: `Forbidden: requires ${allowed.join(" or ")} account role. Update your role in Company Profile if needed.`,
    },
    { status: 403 }
  );
}

export async function requireAuthenticatedUser(): Promise<{
  user: AuthenticatedActor | null;
  errorResponse: NextResponse | null;
}> {
  // 1. Check local MongoDB session cookie first
  const localUser: SessionPayload | null = await getSessionUser();
  if (localUser) {
    return {
      user: {
        id: localUser.userId,
        email: localUser.email,
        name: localUser.name,
        companyName: localUser.companyName,
        zone: localUser.zone,
        role: localUser.role,
      },
      errorResponse: null,
    };
  }

  // 2. Fall back to Supabase Auth if configured
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (!error && user) {
      return {
        user: {
          id: user.id,
          email: user.email || "",
          name: (user.user_metadata?.full_name as string) || user.email || "User",
          companyName:
            (user.user_metadata?.business_name as string) || "MIDC Partner",
          zone:
            (user.user_metadata?.industrial_location as string) || "Hingna MIDC",
          role: "buyer",
        },
        errorResponse: null,
      };
    }
  }

  return {
    user: null,
    errorResponse: NextResponse.json(
      { error: "Unauthorized. Please sign in to continue." },
      { status: 401 }
    ),
  };
}
