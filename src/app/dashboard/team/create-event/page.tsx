"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { EventCreationForm } from "@/components/team/EventCreationForm";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { EventCreationFormData } from "@/lib/validations/event";
import type { Track } from "@/types";

export default function CreateEventPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (profile) {
      // Check if user is a team owner
      if (!profile.roles.includes("team_owner")) {
        router.push("/calendar");
        return;
      }
      fetchTracks();
    }
  }, [profile, router]);

  const fetchTracks = async () => {
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from("tracks")
      .select("*")
      .order("name");

    if (fetchError) {
      console.error("Error fetching tracks:", fetchError);
      setError("Failed to load tracks");
      setLoading(false);
      return;
    }

    setTracks(data || []);
    setLoading(false);
  };

  const handleSubmit = async (data: EventCreationFormData) => {
    if (!profile) return;

    setIsSubmitting(true);
    setError("");

    const supabase = createClient();

    try {
      // Get the team ID for this team owner
      const teamId = profile.team_ids && profile.team_ids.length > 0
        ? profile.team_ids[0]
        : null;

      // Create the event
      const { data: newEvent, error: insertError } = await supabase
        .from("events")
        .insert({
          name: data.name,
          event_type: data.event_type,
          series_name: data.series_name || null,
          start_date: data.start_date,
          end_date: data.end_date,
          track_id: data.track_id,
          classes: data.classes,
          capacity: data.capacity,
          description: data.description || null,
          created_by_team_id: teamId,
          is_official: data.event_type === "race_weekend",
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Redirect to the created event
      router.push(`/events/${newEvent.event_id}`);
    } catch (err) {
      console.error("Error creating event:", err);
      setError(err instanceof Error ? err.message : "Failed to create event");
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/calendar");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile?.roles.includes("team_owner")) {
    return null;
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/calendar")}
            className="text-text-secondary hover:text-text mb-4 flex items-center gap-2 transition-colors"
          >
            ← Back to Calendar
          </button>
          <h1 className="text-3xl font-bold text-text mb-2">
            Create New Event
          </h1>
          <p className="text-text-secondary">
            Create a practice day or race weekend for your team
          </p>
        </div>

        {/* Event Creation Form */}
        <Card>
          {tracks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-text-secondary">
                No tracks available. Please contact support.
              </p>
            </div>
          ) : (
            <EventCreationForm
              tracks={tracks}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isSubmitting}
            />
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-800 rounded-lg text-sm">
              {error}
            </div>
          )}
        </Card>

        {/* Info Card */}
        <Card className="mt-6 bg-primary/5 border border-primary/20">
          <h3 className="font-semibold text-text mb-3">Event Guidelines</h3>
          <ul className="space-y-2 text-sm text-text-secondary">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                <strong>Practice Days</strong> are informal sessions open for registration
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                <strong>Race Weekends</strong> are official championship events
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                Select all classes that can participate in this event
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                Set capacity based on track limits and available equipment
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                Once published, the event will appear in the calendar for all users
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </main>
  );
}
