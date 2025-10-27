"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { DriverProfileForm } from "@/components/driver/DriverProfileForm";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { DriverProfileFormData } from "@/lib/validations/driver";
import type { Team, DriverProfile } from "@/types";

export default function EditDriverProfilePage() {
  const router = useRouter();
  const params = useParams();
  const { user, profile, loading: authLoading } = useAuth();
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (params.id && profile) {
      fetchDriver();
      fetchTeams();
    }
  }, [params.id, profile]);

  const fetchDriver = async () => {
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from("driver_profiles")
      .select("*")
      .eq("driver_id", params.id as string)
      .single();

    if (fetchError || !data) {
      setError("Driver profile not found");
      setLoading(false);
      return;
    }

    // Verify user has access to this driver
    if (!profile?.linked_driver_ids.includes(data.driver_id)) {
      setError("You don't have permission to edit this profile");
      setLoading(false);
      return;
    }

    setDriver(data);
    setLoading(false);
  };

  const fetchTeams = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("teams")
      .select("*")
      .order("name");

    if (data) {
      setTeams(data);
    }
  };

  const handleSubmit = async (data: DriverProfileFormData) => {
    if (!driver) return;

    setIsSubmitting(true);
    setError("");

    const supabase = createClient();

    try {
      const { error: updateError } = await supabase
        .from("driver_profiles")
        .update({
          name: data.name,
          class: data.class,
          racing_number: data.racing_number,
          chassis_id: data.chassis_id || null,
          engine_id: data.engine_id || null,
          team_id: data.team_id || null,
        })
        .eq("driver_id", driver.driver_id);

      if (updateError) throw updateError;

      router.push("/dashboard/driver");
    } catch (err) {
      console.error("Error updating driver profile:", err);
      setError(err instanceof Error ? err.message : "Failed to update profile");
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/driver");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error && !driver) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md text-center">
          <h2 className="text-xl font-bold text-text mb-2">Error</h2>
          <p className="text-text-secondary mb-4">{error}</p>
          <button
            onClick={() => router.push("/dashboard/driver")}
            className="text-primary hover:underline"
          >
            ← Back to Dashboard
          </button>
        </Card>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text mb-2">
            Edit Driver Profile
          </h1>
          <p className="text-text-secondary">
            Update driver information
          </p>
        </div>

        <Card>
          {driver && (
            <DriverProfileForm
              initialData={driver}
              teams={teams}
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
      </div>
    </main>
  );
}
