"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/calendar");
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-primary/5 to-surface">
      {/* Hero Section */}
      <div className="flex items-center justify-center min-h-[70vh] p-8">
        <div className="text-center max-w-3xl">
          <h1 className="text-6xl sm:text-7xl font-bold mb-4 text-primary">
            Pitbox
          </h1>
          <p className="text-2xl sm:text-3xl text-text-secondary mb-8">
            One calm place to manage the chaos of racing.
          </p>
          <p className="text-lg text-text-secondary mb-12">
            Unified karting management for UAE teams, parents, and drivers.
            <br />
            Register for events, manage driver profiles, and track your racing journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => router.push("/auth/dev-login")} className="text-lg px-8 py-4">
              Get Started
            </Button>
            <Button
              variant="secondary"
              onClick={() => router.push("/calendar")}
              className="text-lg px-8 py-4"
            >
              View Calendar
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl p-8 shadow-sm text-center">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-xl font-bold text-text mb-2">Event Calendar</h3>
            <p className="text-text-secondary">
              Browse race weekends and practice days across UAE karting tracks
            </p>
          </div>
          <div className="bg-white rounded-xl p-8 shadow-sm text-center">
            <div className="text-5xl mb-4">🏎️</div>
            <h3 className="text-xl font-bold text-text mb-2">Quick Registration</h3>
            <p className="text-text-secondary">
              Register instantly with pre-filled driver profiles and details
            </p>
          </div>
          <div className="bg-white rounded-xl p-8 shadow-sm text-center">
            <div className="text-5xl mb-4">🏢</div>
            <h3 className="text-xl font-bold text-text mb-2">Team Management</h3>
            <p className="text-text-secondary">
              Create events, manage rosters, and track registrations in real-time
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
