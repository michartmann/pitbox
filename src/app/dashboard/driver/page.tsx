"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { DriverProfile } from "@/types";

export default function DriverDashboardPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (profile) {
      fetchDrivers();
    }
  }, [profile]);

  const fetchDrivers = async () => {
    if (!profile?.linked_driver_ids || profile.linked_driver_ids.length === 0) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("driver_profiles")
      .select("*")
      .in("driver_id", profile.linked_driver_ids)
      .order("name");

    if (!error && data) {
      setDrivers(data);
    }

    setLoading(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text mb-2">Driver Profiles</h1>
            <p className="text-text-secondary">
              Manage your driver profiles for event registration
            </p>
          </div>
          <Link href="/dashboard/driver/new">
            <Button>+ Add Driver</Button>
          </Link>
        </div>

        {drivers.length === 0 ? (
          <Card className="text-center py-12">
            <div className="text-6xl mb-4">🏎️</div>
            <h3 className="text-xl font-medium text-text mb-2">
              No Driver Profiles Yet
            </h3>
            <p className="text-text-secondary mb-6">
              Create a driver profile to start registering for events
            </p>
            <Link href="/dashboard/driver/new">
              <Button>Create Your First Profile</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {drivers.map((driver) => (
              <Card key={driver.driver_id} hover>
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-text">{driver.name}</h3>
                      <p className="text-sm text-primary font-medium">#{driver.racing_number}</p>
                    </div>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                      {driver.class}
                    </span>
                  </div>

                  {driver.chassis_id && (
                    <div className="text-sm text-text-secondary">
                      <strong>Chassis:</strong> {driver.chassis_id}
                    </div>
                  )}

                  {driver.engine_id && (
                    <div className="text-sm text-text-secondary">
                      <strong>Engine:</strong> {driver.engine_id}
                    </div>
                  )}

                  <div className="pt-3 border-t border-gray-200">
                    <Link href={`/dashboard/driver/${driver.driver_id}/edit`}>
                      <Button variant="secondary" className="w-full">
                        Edit Profile
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
