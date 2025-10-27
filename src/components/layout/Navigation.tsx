"use client";

import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";

export function Navigation() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile } = useAuth();

  // Don't show navigation on auth pages
  if (pathname.startsWith("/auth/")) {
    return null;
  }

  const navItems = [
    { label: "Calendar", href: "/calendar", icon: "📅" },
    ...(user
      ? [
          { label: "My Registrations", href: "/dashboard/registrations", icon: "🏁" },
          { label: "Driver Profiles", href: "/dashboard/driver", icon: "🏎️" },
          ...(profile?.roles?.includes("team_owner")
            ? [
                { label: "Team Dashboard", href: "/dashboard/team", icon: "🏢" },
                { label: "Create Event", href: "/dashboard/team/create-event", icon: "➕" },
              ]
            : []),
        ]
      : []),
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => router.push("/")}
            className="text-2xl font-bold text-primary hover:text-primary-dark transition-colors"
          >
            Pitbox
          </button>

          {/* Nav Items */}
          <div className="flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? "text-primary"
                    : "text-text-secondary hover:text-text"
                }`}
              >
                <span>{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}

            {/* Auth Section */}
            {user ? (
              <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200">
                <span className="text-sm text-text-secondary hidden md:inline">
                  {profile?.name || user.email}
                </span>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    const { createClient } = await import("@/lib/supabase/client");
                    const supabase = createClient();
                    await supabase.auth.signOut();
                    router.push("/auth/login");
                  }}
                  className="text-sm"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                onClick={() => router.push("/auth/login")}
                className="text-sm ml-4"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
