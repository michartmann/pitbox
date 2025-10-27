"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { EventCreationForm } from "@/components/team/EventCreationForm";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Event, Track } from "@/types";
import type { EventCreationFormData } from "@/lib/validations/event";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const { user, profile, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<Event | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!authLoading && profile && !profile.roles?.includes("team_owner")) {
      showToast("Only team owners can edit events", "error");
      router.push("/calendar");
    }
  }, [profile, authLoading, router, showToast]);

  useEffect(() => {
    if (profile && params.eventId) {
      fetchData();
    }
  }, [profile, params.eventId]);

  const fetchData = async () => {
    const supabase = createClient();

    try {
      // Fetch event
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select("*")
        .eq("event_id", params.eventId as string)
        .single();

      if (eventError) throw eventError;

      // Check ownership
      if (
        !eventData.created_by_team_id ||
        !profile?.team_ids?.includes(eventData.created_by_team_id)
      ) {
        showToast("You don't have permission to edit this event", "error");
        router.push("/dashboard/team");
        return;
      }

      setEvent(eventData);

      // Fetch tracks
      const { data: tracksData, error: tracksError } = await supabase
        .from("tracks")
        .select("*")
        .order("name");

      if (tracksError) throw tracksError;
      setTracks(tracksData);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      showToast("Failed to load event", "error");
      setLoading(false);
    }
  };

  const handleSubmit = async (data: EventCreationFormData) => {
    setSubmitting(true);

    try {
      const response = await fetch(`/api/events/${params.eventId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update event");
      }

      showToast("Event updated successfully!", "success");
      router.push("/dashboard/team");
    } catch (error) {
      console.error("Error updating event:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to update event",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      const response = await fetch(`/api/events/${params.eventId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete event");
      }

      showToast("Event deleted successfully", "success");
      router.push("/dashboard/team");
    } catch (error) {
      console.error("Error deleting event:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to delete event",
        "error"
      );
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!event || !tracks.length) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md text-center">
          <h2 className="text-xl font-bold text-text mb-2">Event Not Found</h2>
          <p className="text-text-secondary mb-4">
            The event you're looking for doesn't exist or you don't have permission to edit it.
          </p>
          <button
            onClick={() => router.push("/dashboard/team")}
            className="text-primary hover:underline"
          >
            ← Back to Dashboard
          </button>
        </Card>
      </div>
    );
  }

  // Format dates for datetime-local input
  const formatDateTimeLocal = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  };

  const initialValues: Partial<EventCreationFormData> = {
    name: event.name,
    event_type: event.event_type,
    series_name: event.series_name || "",
    start_date: formatDateTimeLocal(event.start_date),
    end_date: formatDateTimeLocal(event.end_date),
    track_id: event.track_id,
    classes: event.classes,
    capacity: event.capacity,
    description: event.description || "",
  };

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/dashboard/team")}
            className="text-text-secondary hover:text-text transition-colors mb-4 flex items-center gap-2"
          >
            <span>←</span>
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-bold text-text mb-2">Edit Event</h1>
          <p className="text-text-secondary">
            Update event details and settings
          </p>
        </div>

        {/* Form */}
        <Card>
          <EventCreationForm
            tracks={tracks}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/dashboard/team")}
            isLoading={submitting}
            mode="edit"
            initialValues={initialValues}
          />
        </Card>

        {/* Delete Event Section */}
        <Card className="mt-6 border-2 border-red-200 bg-red-50/50">
          <h3 className="text-lg font-bold text-text mb-2">Danger Zone</h3>
          <p className="text-sm text-text-secondary mb-4">
            Once you delete an event, there is no going back. This will cancel all registrations
            and remove the event from the calendar.
          </p>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deleting}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {deleting ? "Deleting..." : "Delete Event"}
          </button>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Event?"
        message="Are you sure you want to delete this event? This action cannot be undone and will cancel all registrations."
        confirmText="Delete Event"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        variant="danger"
      />
    </main>
  );
}
