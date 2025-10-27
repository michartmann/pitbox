import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * PUT /api/events/[id]
 * Update an event
 */
export async function PUT(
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
        { error: "Only team owners can update events" },
        { status: 403 }
      );
    }

    // Get the event to check ownership
    const { data: existingEvent, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("event_id", resolvedParams.id)
      .single();

    if (eventError || !existingEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Verify user owns this event (via team)
    if (
      !existingEvent.created_by_team_id ||
      !userProfile.team_ids?.includes(existingEvent.created_by_team_id)
    ) {
      return NextResponse.json(
        { error: "You don't have permission to update this event" },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const {
      name,
      event_type,
      series_name,
      start_date,
      end_date,
      track_id,
      classes,
      capacity,
      description,
    } = body;

    // Update event
    const { data: updatedEvent, error: updateError } = await supabase
      .from("events")
      .update({
        name,
        event_type,
        series_name: series_name || null,
        start_date,
        end_date,
        track_id,
        classes,
        capacity,
        description: description || null,
        is_official: event_type === "race_weekend",
      })
      .eq("event_id", resolvedParams.id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating event:", updateError);
      return NextResponse.json(
        { error: "Failed to update event" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Error in event update:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/events/[id]
 * Delete an event (soft delete by cancelling)
 */
export async function DELETE(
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
        { error: "Only team owners can delete events" },
        { status: 403 }
      );
    }

    // Get the event to check ownership
    const { data: existingEvent, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("event_id", resolvedParams.id)
      .single();

    if (eventError || !existingEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Verify user owns this event (via team)
    if (
      !existingEvent.created_by_team_id ||
      !userProfile.team_ids?.includes(existingEvent.created_by_team_id)
    ) {
      return NextResponse.json(
        { error: "You don't have permission to delete this event" },
        { status: 403 }
      );
    }

    // Check if there are any confirmed registrations
    const { data: registrations, error: regError } = await supabase
      .from("registrations")
      .select("registration_id")
      .eq("event_id", resolvedParams.id)
      .eq("status", "confirmed");

    if (regError) {
      console.error("Error checking registrations:", regError);
      return NextResponse.json(
        { error: "Failed to check registrations" },
        { status: 500 }
      );
    }

    if (registrations && registrations.length > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete event with ${registrations.length} confirmed registration(s). Please cancel registrations first.`,
        },
        { status: 400 }
      );
    }

    // Delete the event (CASCADE will handle related records)
    const { error: deleteError } = await supabase
      .from("events")
      .delete()
      .eq("event_id", resolvedParams.id);

    if (deleteError) {
      console.error("Error deleting event:", deleteError);
      return NextResponse.json(
        { error: "Failed to delete event" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Error in event deletion:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
