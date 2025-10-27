"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { EventPackGenerator } from "@/components/event-pack/EventPackGenerator";
import type { Event, Track, DriverProfile, Registration } from "@/types";

export default function RegistrationConfirmationPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const driverId = searchParams.get("driver");
  const { user, loading: authLoading } = useAuth();
  const [event, setEvent] = useState<(Event & { track: Track }) | null>(null);
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (params.id && driverId && user) {
      fetchConfirmationData();
    }
  }, [params.id, driverId, user]);

  const fetchConfirmationData = async () => {
    const supabase = createClient();

    try {
      // Fetch event with track
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select(`
          *,
          track:tracks(*)
        `)
        .eq("event_id", params.id as string)
        .single();

      if (eventError) throw eventError;
      setEvent(eventData as any);

      // Fetch driver
      const { data: driverData, error: driverError } = await supabase
        .from("driver_profiles")
        .select("*")
        .eq("driver_id", driverId)
        .single();

      if (driverError) throw driverError;
      setDriver(driverData);

      // Fetch registration
      const { data: regData, error: regError } = await supabase
        .from("registrations")
        .select("*")
        .eq("event_id", params.id as string)
        .eq("driver_id", driverId)
        .single();

      if (regError) throw regError;
      setRegistration(regData);

      setLoading(false);
    } catch (err) {
      console.error("Error fetching confirmation data:", err);
      setError("Failed to load confirmation details");
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !event || !driver || !registration) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md text-center">
          <h2 className="text-xl font-bold text-text mb-2">Error</h2>
          <p className="text-text-secondary mb-4">
            {error || "Could not load confirmation details"}
          </p>
          <button
            onClick={() => router.push("/calendar")}
            className="text-primary hover:underline"
          >
            ← Back to Calendar
          </button>
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-text mb-2">
            Registration Confirmed!
          </h1>
          <p className="text-text-secondary">
            Your registration has been successfully submitted
          </p>
        </div>

        {/* Registration Details */}
        <Card className="mb-6">
          <h2 className="text-xl font-bold text-text mb-6">
            Registration Details
          </h2>

          <div className="space-y-6">
            {/* Event Information */}
            <div>
              <h3 className="text-sm font-medium text-text-secondary mb-2">
                Event
              </h3>
              <div className="space-y-1">
                <p className="font-semibold text-text text-lg">{event.name}</p>
                <p className="text-text-secondary">
                  {event.series_name && `${event.series_name} • `}
                  {new Date(event.start_date).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="text-text-secondary">
                  {event.track.name}, {event.track.location}
                </p>
              </div>
            </div>

            {/* Driver Information */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-sm font-medium text-text-secondary mb-2">
                Driver
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-text-secondary text-sm">Name:</span>
                  <p className="font-medium text-text">{driver.name}</p>
                </div>
                <div>
                  <span className="text-text-secondary text-sm">Number:</span>
                  <p className="font-medium text-text">#{driver.racing_number}</p>
                </div>
                <div>
                  <span className="text-text-secondary text-sm">Class:</span>
                  <p className="font-medium text-text">{driver.class}</p>
                </div>
                {driver.chassis_id && (
                  <div>
                    <span className="text-text-secondary text-sm">Chassis:</span>
                    <p className="font-medium text-text">{driver.chassis_id}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Registration Status */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-sm font-medium text-text-secondary mb-2">
                Status
              </h3>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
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
                    ? "Pending Confirmation"
                    : registration.status}
                </span>
              </div>
              {registration.status === "pending" && (
                <p className="text-sm text-text-secondary mt-2">
                  The event organizer will confirm your registration soon. You'll receive
                  a notification once confirmed.
                </p>
              )}
            </div>

            {/* Notes */}
            {registration.notes && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-sm font-medium text-text-secondary mb-2">
                  Notes
                </h3>
                <p className="text-text">{registration.notes}</p>
              </div>
            )}

            {/* Registration Date */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-sm font-medium text-text-secondary mb-2">
                Registered On
              </h3>
              <p className="text-text">
                {new Date(registration.created_at).toLocaleString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}
              </p>
            </div>
          </div>
        </Card>

        {/* Next Steps */}
        <Card className="mb-6 bg-primary/5 border border-primary/20">
          <h3 className="font-semibold text-text mb-3">What's Next?</h3>
          <ul className="space-y-2 text-sm text-text-secondary">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                You'll receive a confirmation email once the organizer reviews your
                registration
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                Event details and updates will be sent to your registered email
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                View all your registrations in the Dashboard under "My Registrations"
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">•</span>
              <span>
                Arrive at the track on event day with your confirmation details
              </span>
            </li>
          </ul>
        </Card>

        {/* Event Pack Download */}
        <Card className="mb-6 bg-surface">
          <h3 className="font-semibold text-text mb-3">Event Pack</h3>
          <p className="text-sm text-text-secondary mb-4">
            Download your event pack with all the details you need for race day, including
            event information, driver details, track map link, and a QR code for quick check-in.
          </p>
          <EventPackGenerator
            registrationId={registration.registration_id}
            eventName={event.name}
            driverName={driver.name}
          />
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            variant="primary"
            onClick={() => router.push("/dashboard/registrations")}
            className="flex-1"
          >
            View My Registrations
          </Button>
          <Button
            variant="secondary"
            onClick={() => router.push("/calendar")}
            className="flex-1"
          >
            Back to Calendar
          </Button>
        </div>
      </div>
    </main>
  );
}
