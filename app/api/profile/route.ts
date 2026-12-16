import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BusinessRole } from "@/lib/supabase/config";

const ALLOWED_ROLES: BusinessRole[] = ["buyer", "supplier", "both"];

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase Auth is not configured" },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      email_verified: Boolean(user.email_confirmed_at),
    },
    profile,
  });
}

export async function PUT(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase Auth is not configured" },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const fullName = String(body.full_name ?? "").trim();
  const businessName = String(body.business_name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const industrialLocation = String(body.industrial_location ?? "").trim();
  const businessRole = String(body.business_role ?? "").trim() as BusinessRole;

  if (!fullName || fullName.length < 2) {
    return NextResponse.json(
      { error: "Full name is required." },
      { status: 400 }
    );
  }
  if (!businessName || businessName.length < 2) {
    return NextResponse.json(
      { error: "Business / company name is required." },
      { status: 400 }
    );
  }
  if (!phone || phone.length < 7) {
    return NextResponse.json(
      { error: "Valid phone number is required." },
      { status: 400 }
    );
  }
  if (!industrialLocation) {
    return NextResponse.json(
      { error: "Industrial location is required." },
      { status: 400 }
    );
  }
  if (!ALLOWED_ROLES.includes(businessRole)) {
    return NextResponse.json(
      { error: "Select a valid business role." },
      { status: 400 }
    );
  }

  // Never trust client-submitted user ID or override verified Google email
  const meta = user.user_metadata || {};
  const verifiedEmail = user.email || null;

  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        google_id: (meta.sub as string) || user.id,
        email: verifiedEmail,
        avatar_url: (meta.avatar_url as string) || (meta.picture as string) || null,
        full_name: fullName,
        business_name: businessName,
        business_email: verifiedEmail,
        phone,
        industrial_location: industrialLocation,
        business_role: businessRole,
        onboarding_completed: true,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (updateError) {
    return NextResponse.json(
      { error: "Failed to save business profile" },
      { status: 500 }
    );
  }

  return NextResponse.json({ profile: updated });
}
