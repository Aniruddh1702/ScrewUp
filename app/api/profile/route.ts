import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { User, type UserRole } from "@/models/User";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";

const ALLOWED_ROLES: UserRole[] = ["buyer", "supplier", "both"];

export async function GET() {
  try {
    const { user: actor, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !actor) return errorResponse!;

    await connectToDatabase();
    const dbUser = await User.findById(actor.id).select("-passwordHash").lean();

    if (!dbUser) {
      return NextResponse.json({
        user: actor,
        profile: {
          id: actor.id,
          email: actor.email,
          full_name: actor.name,
          business_name: actor.companyName,
          industrial_location: actor.zone,
          business_role: actor.role,
          gstin: "",
          spendLimitInr: 50000,
          teamMembers: [],
          onboarding_completed: true,
        },
      });
    }

    return NextResponse.json({
      user: {
        id: String(dbUser._id),
        email: dbUser.email,
      },
      profile: {
        id: String(dbUser._id),
        email: dbUser.email,
        full_name: dbUser.name,
        business_name: dbUser.companyName,
        industrial_location: dbUser.zone,
        business_role: dbUser.role,
        gstin: dbUser.gstin || "",
        spendLimitInr: dbUser.spendLimitInr ?? 50000,
        teamMembers: dbUser.teamMembers || [],
        onboarding_completed: true,
      },
    });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { user: actor, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !actor) return errorResponse!;

    await connectToDatabase();
    const body = await request.json();

    const fullName = String(body.full_name ?? body.name ?? "").trim();
    const businessName = String(
      body.business_name ?? body.companyName ?? ""
    ).trim();
    const industrialLocation = String(
      body.industrial_location ?? body.zone ?? ""
    ).trim();
    const businessRole = String(
      body.business_role ?? body.role ?? "buyer"
    ).trim() as UserRole;
    const gstin = String(body.gstin ?? "").trim().toUpperCase();
    const spendLimitInr = Math.max(
      0,
      Number(body.spendLimitInr ?? 50000) || 0
    );
    const teamMembers = Array.isArray(body.teamMembers)
      ? body.teamMembers
          .filter(
            (m: { name?: string; email?: string }) =>
              m?.name?.trim() && m?.email?.trim()
          )
          .map((m: { name: string; email: string; role?: string }) => ({
            name: String(m.name).trim(),
            email: String(m.email).trim().toLowerCase(),
            role:
              m.role === "approver" || m.role === "supplier"
                ? m.role
                : "buyer",
          }))
      : undefined;

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }
    if (!businessName || businessName.length < 2) {
      return NextResponse.json(
        { error: "Company name is required." },
        { status: 400 }
      );
    }
    if (!industrialLocation) {
      return NextResponse.json(
        { error: "MIDC zone is required." },
        { status: 400 }
      );
    }
    if (!ALLOWED_ROLES.includes(businessRole)) {
      return NextResponse.json(
        { error: "Select a valid business role." },
        { status: 400 }
      );
    }
    if (
      gstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin)
    ) {
      return NextResponse.json(
        { error: "Invalid GSTIN format (15-character Indian GSTIN expected)." },
        { status: 400 }
      );
    }

    const updateDoc: Record<string, unknown> = {
      name: fullName,
      companyName: businessName,
      zone: industrialLocation,
      role: businessRole,
      gstin,
      spendLimitInr,
    };
    if (teamMembers !== undefined) {
      updateDoc.teamMembers = teamMembers;
    }

    const updated = await User.findByIdAndUpdate(actor.id, updateDoc, {
      new: true,
    })
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const token = signSessionToken({
      userId: String(updated._id),
      email: updated.email,
      name: updated.name,
      companyName: updated.companyName,
      zone: updated.zone,
      role: updated.role,
    });

    const response = NextResponse.json({
      profile: {
        id: String(updated._id),
        email: updated.email,
        full_name: updated.name,
        business_name: updated.companyName,
        industrial_location: updated.zone,
        business_role: updated.role,
        gstin: updated.gstin || "",
        spendLimitInr: updated.spendLimitInr ?? 50000,
        teamMembers: updated.teamMembers || [],
        onboarding_completed: true,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to save business profile" },
      { status: 500 }
    );
  }
}
