"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { EventPackGenerator } from "@/components/event-pack/EventPackGenerator";
import type { Registration, Event, Track, DriverProfile } from "@/types";

type RegistrationWithDetails = Registration & {
  event: Event & { track: Track };
  driver: DriverProfile;
};

export default function MyRegistrationsPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [registrations, setRegistrations] = useState<RegistrationWithDetails[]>([]);
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("upcoming");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (profile) {
      fetchRegistrations();
    }
  }, [profile]);

  const fetchRegistrations = async () => {
    const supabase = createClient();

    // Get registrations for drivers linked to this user
    const { data, error } = await supabase
      .from("registrations")
      .select(`
        *,
        event:events(
          *,
          track:tracks(*)
        ),
        driver:driver_profiles(*)
      `)
      .in("driver_id", profile!.linked_driver_ids)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching registrations:", error);
      setLoading(false);
      return;
    }

    setRegistrations(data as any);
    setLoading(false);
  };

  const handleCancelRegistration = async (registrationId: string) => {
    if (!confirm("Are you sure you want to cancel this registration?")) {
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("registrations")
      .update({ status: "cancelled" })
      .eq("id", registrationId);

    if (error) {
      console.error("Error cancelling registration:", error);
      alert("Failed to cancel registration. Please try again.");
      return;
    }

    // Refresh registrations
    fetchRegistrations();
  };

  const getFilteredRegistrations = () => {
    const now = new Date();

    if (filter === "upcoming") {
      return registrations.filter(
        (reg) =>
          new Date(reg.event.end_date || reg.event.start_date) >= now &&
          reg.status !== "cancelled"
      );
    }

    if (filter === "past") {
      return registrations.filter(
        (reg) => new Date(reg.event.end_date || reg.event.start_date) < now
      );
    }

    return registrations;
  };

  const filteredRegistrations = getFilteredRegistrations();

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text mb-2">My Registrations</h1>
          <p className="text-text-secondary">
            View and manage all your event registrations
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setFilter("upcoming")}
            className={`px-6 py-3 font-medium transition-colors relative ${
              filter === "upcoming"
                ? "text-primary"
                : "text-text-secondary hover:text-text"
            }`}
          >
            Upcoming
            {filter === "upcoming" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            onClick={() => setFilter("past")}
            className={`px-6 py-3 font-medium transition-colors relative ${
              filter === "past"
                ? "text-primary"
                : "text-text-secondary hover:text-text"
            }`}
          >
            Past
            {filter === "past" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`px-6 py-3 font-medium transition-colors relative ${
              filter === "all"
                ? "text-primary"
                : "text-text-secondary hover:text-text"
            }`}
          >
            All
            {filter === "all" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>

        {/* Registrations List */}
        {filteredRegistrations.length === 0 ? (
          <Card className="text-center py-12">
            <div className="text-6xl mb-4">🏁</div>
            <h2 className="text-xl font-bold text-text mb-2">
              {filter === "upcoming" && "No Upcoming Registrations"}
              {filter === "past" && "No Past Registrations"}
              {filter === "all" && "No Registrations Yet"}
            </h2>
            <p className="text-text-secondary mb-6">
              {filter === "upcoming" &&
                "You don't have any upcoming event registrations."}
              {filter === "past" && "You haven't attended any events yet."}
              {filter === "all" &&
                "Register for events to see them here."}
            </p>
            <Button
              variant="primary"
              onClick={() => router.push("/calendar")}
            >
              Browse Events
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredRegistrations.map((registration) => (
              <Card
                key={registration.id}
                className="hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Event Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-text">
                        {registration.event.name}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          registration.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : registration.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {registration.status === "confirmed"
                          ? "Confirmed"
                          : registration.status === "pending"
                          ? "Pending"
                          : "Cancelled"}
                      </span>
                    </div>

                    <div className="space-y-1 text-sm text-text-secondary">
                      <p>
                        📍 {registration.event.track.name},{" "}
                        {registration.event.track.location}
                      </p>
                      <p>
                        📅{" "}
                        {new Date(registration.event.start_date).toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </p>
                      <p>
                        🏎️ {registration.driver.name} - #{registration.driver.racing_number} ({registration.driver.class})
                      </p>
                    </div>

                    {registration.notes && (
                      <p className="mt-2 text-sm text-text-secondary italic">
                        Note: {registration.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 md:items-end">
                    <Button
                      variant="secondary"
                      onClick={() =>
                        router.push(`/events/${registration.event.event_id}`)
                      }
                      className="text-sm"
                    >
                      View Event
                    </Button>

                    {registration.status === "confirmed" && (
                      <EventPackGenerator
                        registrationId={registration.registration_id}
                        eventName={registration.event.name}
                        driverName={registration.driver.name}
                        className="text-sm"
                      />
                    )}

                    {registration.status !== "cancelled" &&
                      new Date(registration.event.end_date || registration.event.start_date) >= new Date() && (
                        <button
                          onClick={() =>
                            handleCancelRegistration(registration.id)
                          }
                          className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
                        >
                          Cancel Registration
                        </button>
                      )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        {registrations.length > 0 && (
          <Card className="mt-8 bg-surface/50">
            <h3 className="font-semibold text-text mb-4">Registration Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {registrations.length}
                </div>
                <div className="text-sm text-text-secondary">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {
                    registrations.filter((r) => r.status === "confirmed").length
                  }
                </div>
                <div className="text-sm text-text-secondary">Confirmed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {registrations.filter((r) => r.status === "pending").length}
                </div>
                <div className="text-sm text-text-secondary">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">
                  {
                    registrations.filter(
                      (r) =>
                        new Date(r.event.end_date || r.event.start_date) <
                        new Date()
                    ).length
                  }
                </div>
                <div className="text-sm text-text-secondary">Completed</div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </main>
  );
}
