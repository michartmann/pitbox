import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/event-packs/generate
 * Generate an event pack for a registration
 * Body: { registrationId: string, arrivalTime?: string, notes?: string }
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { registrationId, arrivalTime, notes } = body;

    if (!registrationId) {
      return NextResponse.json(
        { error: "Registration ID is required" },
        { status: 400 }
      );
    }

    // Fetch registration with related data
    const { data: registration, error: regError } = await supabase
      .from("registrations")
      .select(
        `
        *,
        event:events(
          *,
          track:tracks(*)
        ),
        driver:driver_profiles(*)
      `
      )
      .eq("registration_id", registrationId)
      .single();

    if (regError || !registration) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 }
      );
    }

    // Verify user owns this registration
    const { data: userProfile } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!userProfile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    // Check if user is authorized (owns the registration or is team owner)
    const isOwner =
      registration.parent_id === user.id ||
      registration.user_id === user.id ||
      registration.driver?.user_id === user.id;

    const isTeamOwner =
      userProfile.roles?.includes("team_owner") &&
      registration.event?.created_by_team_id &&
      userProfile.team_ids?.includes(registration.event.created_by_team_id);

    if (!isOwner && !isTeamOwner) {
      return NextResponse.json(
        { error: "Not authorized to generate event pack for this registration" },
        { status: 403 }
      );
    }

    // Create or update event pack in database
    const eventPackData = {
      event_id: registration.event_id,
      driver_id: registration.driver_id,
      arrival_time: arrivalTime || null,
      notes: notes || null,
      track_link: registration.event?.track?.map_link || null,
      fee_breakdown: [], // Can be expanded later for payment integration
    };

    const { data: eventPack, error: packError } = await supabase
      .from("event_packs")
      .upsert(eventPackData, {
        onConflict: "event_id,driver_id",
      })
      .select()
      .single();

    if (packError) {
      console.error("Error creating event pack:", packError);
      return NextResponse.json(
        { error: "Failed to create event pack" },
        { status: 500 }
      );
    }

    // Return event pack ID and data for client-side PDF generation
    return NextResponse.json({
      success: true,
      eventPackId: eventPack.id,
      data: {
        event: registration.event,
        driver: registration.driver,
        registration: registration,
        arrivalTime: eventPack.arrival_time,
        notes: eventPack.notes,
      },
    });
  } catch (error) {
    console.error("Error in event pack generation:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
