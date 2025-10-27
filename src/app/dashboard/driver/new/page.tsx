"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { DriverProfileForm } from "@/components/driver/DriverProfileForm";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { DriverProfileFormData } from "@/lib/validations/driver";
import type { Team } from "@/types";

function NewDriverProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, loading: authLoading } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = searchParams.get("redirect");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    fetchTeams();
  }, []);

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
    if (!user || !profile) return;

    setIsSubmitting(true);
    setError("");

    const supabase = createClient();

    try {
      // Create driver profile
      const { data: driverProfile, error: createError } = await supabase
        .from("driver_profiles")
        .insert({
          user_id: user.id,
          name: data.name,
          class: data.class,
          racing_number: data.racing_number,
          chassis_id: data.chassis_id || null,
          engine_id: data.engine_id || null,
          team_id: data.team_id || null,
        })
        .select()
        .single();

      if (createError) throw createError;

      // Update user's linked_driver_ids
      if (driverProfile) {
        const updatedDriverIds = [...profile.linked_driver_ids, driverProfile.driver_id];
        const { error: updateError } = await supabase
          .from("users")
          .update({ linked_driver_ids: updatedDriverIds })
          .eq("id", user.id);

        if (updateError) throw updateError;
      }

      // Redirect to specified page or dashboard
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.push("/dashboard/driver");
      }
    } catch (err) {
      console.error("Error creating driver profile:", err);
      setError(err instanceof Error ? err.message : "Failed to create profile");
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text mb-2">
            Create Driver Profile
          </h1>
          <p className="text-text-secondary">
            Add a new driver profile to register for events
          </p>
        </div>

        <Card>
          <DriverProfileForm
            teams={teams}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isSubmitting}
          />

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

export default function NewDriverProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }
    >
      <NewDriverProfileContent />
    </Suspense>
  );
}
