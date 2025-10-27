"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Event, Track } from "@/types";

type EventWithTrack = Event & { track: Track };

export default function TeamDashboardPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [events, setEvents] = useState<EventWithTrack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (profile) {
      if (!profile.roles.includes("team_owner")) {
        router.push("/calendar");
        return;
      }
      fetchTeamEvents();
    }
  }, [profile, router]);

  const fetchTeamEvents = async () => {
    const supabase = createClient();

    // Get events created by this team owner's team
    const teamId =
      profile?.team_ids && profile.team_ids.length > 0 ? profile.team_ids[0] : null;

    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        track:tracks(*)
      `)
      .eq("created_by_team_id", teamId)
      .order("start_date", { ascending: true });

    if (error) {
      console.error("Error fetching events:", error);
      setLoading(false);
      return;
    }

    setEvents((data as any) || []);
    setLoading(false);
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

  const upcomingEvents = events.filter(
    (e) => new Date(e.end_date) >= new Date()
  );
  const pastEvents = events.filter((e) => new Date(e.end_date) < new Date());

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text mb-2">Team Dashboard</h1>
          <p className="text-text-secondary">
            Manage your events and track registrations
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <div className="text-3xl font-bold text-primary">
              {events.length}
            </div>
            <div className="text-sm text-text-secondary mt-1">
              Total Events Created
            </div>
          </Card>
          <Card>
            <div className="text-3xl font-bold text-green-600">
              {upcomingEvents.length}
            </div>
            <div className="text-sm text-text-secondary mt-1">
              Upcoming Events
            </div>
          </Card>
          <Card>
            <div className="text-3xl font-bold text-gray-600">
              {pastEvents.length}
            </div>
            <div className="text-sm text-text-secondary mt-1">
              Past Events
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <h2 className="text-xl font-bold text-text mb-4">Quick Actions</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              variant="primary"
              onClick={() => router.push("/dashboard/team/create-event")}
              className="flex-1"
            >
              ➕ Create New Event
            </Button>
            <Button
              variant="secondary"
              onClick={() => router.push("/calendar")}
              className="flex-1"
            >
              📅 View Calendar
            </Button>
          </div>
        </Card>

        {/* Upcoming Events */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-text mb-4">Upcoming Events</h2>
          {upcomingEvents.length === 0 ? (
            <Card className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-xl font-bold text-text mb-2">
                No Upcoming Events
              </h3>
              <p className="text-text-secondary mb-6">
                Create your first event to get started
              </p>
              <Button
                variant="primary"
                onClick={() => router.push("/dashboard/team/create-event")}
              >
                Create Event
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((event) => (
                <Card
                  key={event.event_id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => router.push(`/events/${event.event_id}`)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        event.event_type === "race_weekend"
                          ? "bg-primary/10 text-primary"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {event.event_type === "race_weekend"
                        ? "Race Weekend"
                        : "Practice Day"}
                    </span>
                  </div>
                  <h3 className="font-bold text-text mb-2">{event.name}</h3>
                  <div className="space-y-1 text-sm text-text-secondary mb-4">
                    <p>📍 {event.track.name}</p>
                    <p>
                      📅{" "}
                      {new Date(event.start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    <p>👥 Capacity: {event.capacity}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/dashboard/team/roster/${event.event_id}`);
                      }}
                      className="flex-1 text-sm"
                    >
                      View Roster
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/dashboard/team/events/${event.event_id}/edit`);
                      }}
                      className="text-sm"
                    >
                      Edit
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-text mb-4">Past Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map((event) => (
                <Card
                  key={event.event_id}
                  className="opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={() => router.push(`/events/${event.event_id}`)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      Completed
                    </span>
                  </div>
                  <h3 className="font-bold text-text mb-2">{event.name}</h3>
                  <div className="space-y-1 text-sm text-text-secondary mb-4">
                    <p>📍 {event.track.name}</p>
                    <p>
                      📅{" "}
                      {new Date(event.start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/dashboard/team/roster/${event.event_id}`);
                    }}
                    className="w-full text-sm"
                  >
                    View Results
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
