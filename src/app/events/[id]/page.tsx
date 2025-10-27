"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import type { Event, DriverProfile } from "@/types";

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchEvent();
      if (profile) {
        fetchDrivers();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, profile]);

  const fetchEvent = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("events")
      .select(
        `
        *,
        track:tracks(*),
        created_by_team:teams(*)
      `
      )
      .eq("event_id", params.id as string)
      .single();

    if (!error && data) {
      setEvent(data);
    }

    setLoading(false);
  };

  const fetchDrivers = async () => {
    if (!profile) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("driver_profiles")
      .select("*")
      .in("driver_id", profile.linked_driver_ids);

    if (!error && data) {
      setDrivers(data);
    }
  };

  const handleJoinEvent = () => {
    if (!event) return;

    if (drivers.length === 0) {
      // Redirect to create driver profile first
      router.push(`/dashboard/driver/new?redirect=/events/${event.event_id}/register`);
    } else {
      // Go to registration page
      router.push(`/events/${event.event_id}/register`);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text mb-2">Event not found</h1>
          <Button onClick={() => router.push("/calendar")}>
            Back to Calendar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-text-secondary hover:text-text mb-6 transition-colors"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>

        <Card>
          {/* Event Header */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2 mb-4">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  event.event_type === "race_weekend"
                    ? "bg-primary/10 text-primary"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {event.event_type === "race_weekend" ? "Race Weekend" : "Practice Day"}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-text mb-2">{event.name}</h1>
            {event.series_name && (
              <p className="text-lg text-text-secondary">{event.series_name}</p>
            )}
          </div>

          {/* Event Details */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-text mb-1">Date</h3>
                <p className="text-text-secondary">
                  {format(new Date(event.start_date), "EEEE, MMMM d, yyyy")}
                  {event.end_date !== event.start_date && (
                    <> - {format(new Date(event.end_date), "MMMM d, yyyy")}</>
                  )}
                </p>
              </div>

              <div>
                <h3 className="font-medium text-text mb-1">Time</h3>
                <p className="text-text-secondary">
                  {format(new Date(event.start_date), "h:mm a")} -{" "}
                  {format(new Date(event.end_date), "h:mm a")}
                </p>
              </div>

              {event.track && (
                <div>
                  <h3 className="font-medium text-text mb-1">Location</h3>
                  <p className="text-text-secondary">
                    {event.track.name}, {event.track.location}
                  </p>
                  {event.track.map_link && (
                    <a
                      href={event.track.map_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary text-sm hover:underline"
                    >
                      View on map →
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {event.classes.length > 0 && (
                <div>
                  <h3 className="font-medium text-text mb-2">Classes</h3>
                  <div className="flex flex-wrap gap-2">
                    {event.classes.map((cls) => (
                      <span
                        key={cls}
                        className="px-3 py-1 bg-surface rounded-lg text-sm text-text"
                      >
                        {cls}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-medium text-text mb-1">Capacity</h3>
                <p className="text-text-secondary">{event.capacity} drivers</p>
              </div>

              {event.created_by_team && (
                <div>
                  <h3 className="font-medium text-text mb-1">Organized by</h3>
                  <p className="text-text-secondary">{event.created_by_team.name}</p>
                </div>
              )}
            </div>
          </div>

          {event.description && (
            <div className="mb-8">
              <h3 className="font-medium text-text mb-2">Additional Information</h3>
              <p className="text-text-secondary whitespace-pre-line">{event.description}</p>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex justify-center gap-4 pt-6 border-t border-gray-200">
            <Button onClick={handleJoinEvent} className="px-12">
              Join Event
            </Button>
            {profile?.roles?.includes("team_owner") && (
              <Button
                variant="secondary"
                onClick={() => router.push(`/dashboard/team/roster/${event.event_id}`)}
                className="px-12"
              >
                View Roster
              </Button>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}
