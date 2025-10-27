"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { EventCard } from "@/components/calendar/EventCard";
import { useAuth } from "@/hooks/useAuth";
import type { Event } from "@/types";

export default function CalendarPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState<"all" | "race_weekend" | "practice_day">("all");
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const fetchEvents = async () => {
    setLoading(true);
    const supabase = createClient();

    let query = supabase
      .from("events")
      .select(
        `
        *,
        track:tracks(*),
        created_by_team:teams(*)
      `
      )
      .gte("start_date", new Date().toISOString())
      .order("start_date", { ascending: true });

    if (filter !== "all") {
      query = query.eq("type", filter);
    }

    const { data, error } = await query;

    if (!error && data) {
      setEvents(data);
    }

    setLoading(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-text mb-2">Event Calendar</h1>
          <p className="text-text-secondary">
            Upcoming race weekends and practice days
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8 flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-6 py-2 rounded-xl font-medium transition-all ${
              filter === "all"
                ? "bg-primary text-white"
                : "bg-surface text-text hover:bg-gray-200"
            }`}
          >
            All Events
          </button>
          <button
            onClick={() => setFilter("race_weekend")}
            className={`px-6 py-2 rounded-xl font-medium transition-all ${
              filter === "race_weekend"
                ? "bg-primary text-white"
                : "bg-surface text-text hover:bg-gray-200"
            }`}
          >
            Race Weekends
          </button>
          <button
            onClick={() => setFilter("practice_day")}
            className={`px-6 py-2 rounded-xl font-medium transition-all ${
              filter === "practice_day"
                ? "bg-primary text-white"
                : "bg-surface text-text hover:bg-gray-200"
            }`}
          >
            Practice Days
          </button>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-medium text-text mb-2">
              No events found
            </h3>
            <p className="text-text-secondary">
              Check back later for upcoming events
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
