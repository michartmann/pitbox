"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { EventRegistrationForm } from "@/components/registration/EventRegistrationForm";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { EventRegistrationFormData } from "@/lib/validations/registration";
import type { Event, Track, DriverProfile } from "@/types";

export default function EventRegistrationPage() {
  const router = useRouter();
  const params = useParams();
  const { user, profile, loading: authLoading } = useAuth();
  const [event, setEvent] = useState<(Event & { track: Track }) | null>(null);
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/auth/login?redirect=/events/${params.id}/register`);
    }
  }, [user, authLoading, router, params.id]);

  useEffect(() => {
    if (params.id && profile) {
      fetchEvent();
      fetchDrivers();
    }
  }, [params.id, profile]);

  const fetchEvent = async () => {
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from("events")
      .select(`
        *,
        track:tracks(*)
      `)
      .eq("event_id", params.id as string)
      .single();

    if (fetchError || !data) {
      setError("Event not found");
      setLoading(false);
      return;
    }

    setEvent(data as any);
    setLoading(false);
  };

  const fetchDrivers = async () => {
    if (!profile?.linked_driver_ids || profile.linked_driver_ids.length === 0) {
      setError("You need to create a driver profile first");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from("driver_profiles")
      .select("*")
      .in("driver_id", profile.linked_driver_ids);

    if (fetchError) {
      console.error("Error fetching drivers:", fetchError);
      setError("Failed to load driver profiles");
      return;
    }

    if (!data || data.length === 0) {
      setError("You need to create a driver profile first");
      setLoading(false);
      return;
    }

    setDrivers(data);
  };

  const handleSubmit = async (data: EventRegistrationFormData) => {
    if (!profile || !event) return;

    setIsSubmitting(true);
    setError("");

    const supabase = createClient();

    try {
      // Check if already registered
      const { data: existing } = await supabase
        .from("registrations")
        .select("registration_id")
        .eq("event_id", event.event_id)
        .eq("driver_id", data.driver_id)
        .single();

      if (existing) {
        setError("This driver is already registered for this event");
        setIsSubmitting(false);
        return;
      }

      // Check capacity
      const { count } = await supabase
        .from("registrations")
        .select("*", { count: "exact", head: true })
        .eq("event_id", event.event_id)
        .neq("status", "cancelled");

      if (count !== null && event.capacity && count >= event.capacity) {
        setError("This event is at full capacity");
        setIsSubmitting(false);
        return;
      }

      // Get driver details for class_selected
      const selectedDriver = drivers.find(d => d.driver_id === data.driver_id);
      if (!selectedDriver) {
        setError("Driver not found");
        setIsSubmitting(false);
        return;
      }

      // Create registration
      const { error: insertError } = await supabase
        .from("registrations")
        .insert({
          event_id: data.event_id,
          driver_id: data.driver_id,
          parent_id: profile.roles.includes('parent') ? profile.id : null,
          team_id: selectedDriver.team_id || null,
          status: "pending",
          class_selected: selectedDriver.class,
          auto_filled: true,
        });

      if (insertError) throw insertError;

      // Redirect to confirmation page
      router.push(`/events/${event.event_id}/register/confirmation?driver=${data.driver_id}`);
    } catch (err) {
      console.error("Error creating registration:", err);
      setError(err instanceof Error ? err.message : "Failed to register");
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push(`/events/${params.id}`);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md text-center">
          <h2 className="text-xl font-bold text-text mb-2">Unable to Register</h2>
          <p className="text-text-secondary mb-4">{error}</p>
          {error.includes("driver profile") ? (
            <button
              onClick={() => router.push(`/dashboard/driver/new?redirect=/events/${params.id}/register`)}
              className="text-primary hover:underline font-medium"
            >
              Create Driver Profile →
            </button>
          ) : (
            <button
              onClick={() => router.push("/calendar")}
              className="text-primary hover:underline"
            >
              ← Back to Calendar
            </button>
          )}
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        {/* Event Header */}
        {event && (
          <div className="mb-8">
            <button
              onClick={() => router.push(`/events/${params.id}`)}
              className="text-text-secondary hover:text-text mb-4 flex items-center gap-2 transition-colors"
            >
              ← Back to Event
            </button>
            <h1 className="text-3xl font-bold text-text mb-2">
              Register for Event
            </h1>
            <div className="flex items-center gap-4 text-text-secondary">
              <span className="font-medium text-text">{event.name}</span>
              <span>•</span>
              <span>{event.track.name}</span>
              <span>•</span>
              <span>
                {new Date(event.start_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        )}

        {/* Registration Form */}
        <Card>
          <h2 className="text-xl font-bold text-text mb-6">
            Registration Details
          </h2>

          {event && drivers.length > 0 ? (
            <EventRegistrationForm
              eventId={event.event_id}
              drivers={drivers}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isSubmitting}
            />
          ) : (
            <div className="text-center py-8">
              <p className="text-text-secondary">Loading driver profiles...</p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-800 rounded-lg text-sm">
              {error}
            </div>
          )}
        </Card>

        {/* Event Info */}
        {event && (
          <Card className="mt-6 bg-surface/50">
            <h3 className="font-semibold text-text mb-3">Event Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Type:</span>
                <span className="font-medium text-text">
                  {event.event_type === "race_weekend" ? "Race Weekend" : "Practice Day"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Classes:</span>
                <span className="font-medium text-text">{event.classes.join(", ")}</span>
              </div>
              {event.capacity && (
                <div className="flex justify-between">
                  <span className="text-text-secondary">Capacity:</span>
                  <span className="font-medium text-text">{event.capacity} drivers</span>
                </div>
              )}
              {event.description && (
                <div className="pt-2 border-t border-gray-200">
                  <p className="text-text-secondary">{event.description}</p>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </main>
  );
}
