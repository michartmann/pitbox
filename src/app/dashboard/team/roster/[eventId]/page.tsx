"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { RosterTable } from "@/components/team/RosterTable";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/Toast";
import type { Event, Track, Registration, DriverProfile } from "@/types";

type RosterRegistration = Registration & {
  driver: DriverProfile;
};

export default function RosterViewPage() {
  const router = useRouter();
  const params = useParams();
  const { user, profile, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [event, setEvent] = useState<(Event & { track: Track }) | null>(null);
  const [registrations, setRegistrations] = useState<RosterRegistration[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<RosterRegistration[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [isUpdating, setIsUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (profile && params.eventId) {
      // Check if user is a team owner
      if (!profile.roles.includes("team_owner")) {
        router.push("/calendar");
        return;
      }
      fetchEventAndRoster();

      // Set up real-time subscription
      const supabase = createClient();
      const channel = supabase
        .channel(`roster-${params.eventId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "registrations",
            filter: `event_id=eq.${params.eventId}`,
          },
          (payload) => {
            console.log("Real-time update:", payload);
            // Refresh roster when changes occur
            fetchEventAndRoster();
          }
        )
        .subscribe();

      // Cleanup subscription on unmount
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [profile, params.eventId, router]);

  useEffect(() => {
    // Apply filters
    let filtered = registrations;

    if (selectedClass !== "all") {
      filtered = filtered.filter((r) => r.class_selected === selectedClass);
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter((r) => r.status === selectedStatus);
    }

    setFilteredRegistrations(filtered);
  }, [registrations, selectedClass, selectedStatus]);

  const fetchEventAndRoster = async () => {
    const supabase = createClient();

    try {
      // Fetch event details
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select(`
          *,
          track:tracks(*)
        `)
        .eq("event_id", params.eventId as string)
        .single();

      if (eventError) throw eventError;
      setEvent(eventData as any);

      // Fetch registrations with driver details
      const { data: regData, error: regError } = await supabase
        .from("registrations")
        .select(`
          *,
          driver:driver_profiles(*)
        `)
        .eq("event_id", params.eventId as string)
        .order("created_at", { ascending: true });

      if (regError) throw regError;
      setRegistrations(regData as any);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching roster:", err);
      setError("Failed to load roster");
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (
    registrationId: string,
    newStatus: "confirmed" | "cancelled"
  ) => {
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/registrations/${registrationId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update registration status");
      }

      // Update local state
      setRegistrations((prev) =>
        prev.map((r) =>
          r.registration_id === registrationId ? { ...r, status: newStatus } : r
        )
      );

      showToast(
        `Registration ${newStatus === "confirmed" ? "confirmed" : "rejected"} successfully`,
        "success"
      );
      setIsUpdating(false);
    } catch (err) {
      console.error("Error updating status:", err);
      showToast(
        err instanceof Error ? err.message : "Failed to update registration status",
        "error"
      );
      setIsUpdating(false);
    }
  };

  const handleExport = () => {
    // Create CSV content
    const headers = ["#", "Driver", "Class", "Number", "Chassis", "Engine", "Status"];
    const rows = filteredRegistrations.map((reg, index) => [
      index + 1,
      reg.driver.name,
      reg.class_selected,
      reg.driver.racing_number,
      reg.driver.chassis_id || "-",
      reg.driver.engine_id || "-",
      reg.status,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // Download file
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event?.name.replace(/\s+/g, "_")}_roster.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile?.roles.includes("team_owner") || !event) {
    return null;
  }

  const confirmedCount = registrations.filter((r) => r.status === "confirmed").length;
  const pendingCount = registrations.filter((r) => r.status === "pending").length;
  const uniqueClasses = Array.from(
    new Set(registrations.map((r) => r.class_selected))
  ).sort();

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/calendar")}
            className="text-text-secondary hover:text-text mb-4 flex items-center gap-2 transition-colors"
          >
            ← Back to Calendar
          </button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-text mb-2">Event Roster</h1>
              <p className="text-text-secondary">{event.name}</p>
              <p className="text-sm text-text-secondary">
                {event.track.name} •{" "}
                {new Date(event.start_date).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button onClick={handleExport} variant="secondary">
              Export to CSV
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <div className="text-2xl font-bold text-primary">
              {registrations.length}
            </div>
            <div className="text-sm text-text-secondary">Total Registrations</div>
          </Card>
          <Card>
            <div className="text-2xl font-bold text-green-600">
              {confirmedCount}
            </div>
            <div className="text-sm text-text-secondary">Confirmed</div>
          </Card>
          <Card>
            <div className="text-2xl font-bold text-yellow-600">
              {pendingCount}
            </div>
            <div className="text-sm text-text-secondary">Pending</div>
          </Card>
          <Card>
            <div className="text-2xl font-bold text-text">
              {event.capacity - confirmedCount}
            </div>
            <div className="text-sm text-text-secondary">Spots Available</div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-text mb-2">
                Filter by Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="all">All Classes</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-text mb-2">
                Filter by Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Roster Table */}
        <Card>
          {error ? (
            <div className="text-center py-8 text-red-600">{error}</div>
          ) : (
            <RosterTable
              registrations={filteredRegistrations}
              onUpdateStatus={handleUpdateStatus}
              isUpdating={isUpdating}
            />
          )}
        </Card>
      </div>
    </main>
  );
}
