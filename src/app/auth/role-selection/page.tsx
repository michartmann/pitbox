"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/types";

export default function RoleSelectionPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
      }
    };

    checkAuth();
  }, [router]);

  const toggleRole = (role: UserRole) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (selectedRoles.length === 0) {
      setError("Please select at least one role");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("No authenticated user found");
      setLoading(false);
      return;
    }

    // Create or update user profile
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: dbError } = await supabase
      .from("users")
      .upsert({
        id: user.id,
        name,
        email: user.email!,
        phone: phone || undefined,
        roles: selectedRoles,
        linked_driver_ids: [],
        team_ids: [],
      } as any);

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    // Redirect based on role
    if (selectedRoles.includes("team_owner")) {
      router.push("/dashboard/team");
    } else if (selectedRoles.includes("parent") || selectedRoles.includes("driver")) {
      router.push("/dashboard/driver");
    } else {
      router.push("/calendar");
    }
  };

  const roles: { value: UserRole; label: string; description: string }[] = [
    {
      value: "driver",
      label: "Driver",
      description: "I race and want to manage my own registrations",
    },
    {
      value: "parent",
      label: "Parent",
      description: "I manage registrations for my children",
    },
    {
      value: "team_owner",
      label: "Team Owner",
      description: "I organize events and manage team rosters",
    },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-primary/5 to-surface">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 text-primary">
            Welcome to Pitbox
          </h1>
          <p className="text-text-secondary">
            Tell us a bit about yourself to get started
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Input
                id="name"
                type="text"
                label="Full Name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <Input
                id="phone"
                type="tel"
                label="Phone Number (Optional)"
                placeholder="+971 50 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="label mb-4">
                Select Your Role(s)
              </label>
              <div className="space-y-3">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => toggleRole(role.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      selectedRoles.includes(role.value)
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start">
                      <div
                        className={`w-5 h-5 rounded-full border-2 mr-3 mt-0.5 flex items-center justify-center ${
                          selectedRoles.includes(role.value)
                            ? "border-primary bg-primary"
                            : "border-gray-300"
                        }`}
                      >
                        {selectedRoles.includes(role.value) && (
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 12 12"
                          >
                            <path d="M4.5 8.5L1.5 5.5L2.56 4.44L4.5 6.38L9.44 1.44L10.5 2.5L4.5 8.5Z" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-text mb-1">
                          {role.label}
                        </div>
                        <div className="text-sm text-text-secondary">
                          {role.description}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg text-sm bg-red-50 text-red-800">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" isLoading={loading}>
              Continue to Dashboard
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
