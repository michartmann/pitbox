import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * PATCH /api/registrations/[id]/status
 * Update registration status (approve/reject)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const resolvedParams = await params;

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user profile
    const { data: userProfile } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!userProfile || !userProfile.roles?.includes("team_owner")) {
      return NextResponse.json(
        { error: "Only team owners can update registration status" },
        { status: 403 }
      );
    }

    // Get the registration to verify ownership
    const { data: registration, error: regError } = await supabase
      .from("registrations")
      .select(
        `
        *,
        event:events!inner(event_id, created_by_team_id)
      `
      )
      .eq("registration_id", resolvedParams.id)
      .single();

    if (regError || !registration) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 }
      );
    }

    // Verify user owns the event (via team)
    const event = registration.event as any;
    if (
      !event.created_by_team_id ||
      !userProfile.team_ids?.includes(event.created_by_team_id)
    ) {
      return NextResponse.json(
        { error: "You don't have permission to update this registration" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { status } = body;

    if (!status || !["confirmed", "cancelled"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be 'confirmed' or 'cancelled'" },
        { status: 400 }
      );
    }

    // Update registration status
    const { data: updatedRegistration, error: updateError } = await supabase
      .from("registrations")
      .update({ status })
      .eq("registration_id", resolvedParams.id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating registration:", updateError);
      return NextResponse.json(
        { error: "Failed to update registration" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      registration: updatedRegistration,
    });
  } catch (error) {
    console.error("Error in registration status update:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
