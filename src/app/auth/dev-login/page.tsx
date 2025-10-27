"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";

const TEST_USERS = [
  {
    id: "driver",
    name: "Max Verstappen",
    email: "max@example.com",
    password: "test123",
    role: "Driver",
    description: "Self-managed driver, #33 X30 Senior",
    emoji: "🏎️",
  },
  {
    id: "parent",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    password: "test123",
    role: "Parent",
    description: "Manages 2 children (Emma & Oliver)",
    emoji: "👨‍👩‍👧",
  },
  {
    id: "teamowner",
    name: "Ahmed Al Maktoum",
    email: "ahmed@example.com",
    password: "test123",
    role: "Team Owner",
    description: "Owns Dubai Racing Academy",
    emoji: "🏢",
  },
  {
    id: "multi",
    name: "Lisa Hamilton",
    email: "lisa@example.com",
    password: "test123",
    role: "Parent + Team Owner",
    description: "Multi-role user with Sophie",
    emoji: "🌟",
  },
];

export default function DevLoginPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleDevLogin = async (email: string, password: string, name: string) => {
    setLoading(true);
    setMessage("");

    const supabase = createClient();

    try {
      // Sign in with email and password
      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (signInError) {
        setMessage(`⚠️ Auth user not found for ${email}\n\nYou need to create Supabase Auth users first.\n\nOption 1: Use Supabase Dashboard\n- Go to Authentication > Users\n- Add user manually with email: ${email} and password: test123\n\nOption 2: Run the SQL script in Supabase SQL Editor:\nsupabase/create_test_auth_users.sql\n\nError: ${signInError.message}`);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setMessage(`❌ Login failed - no user data returned`);
        setLoading(false);
        return;
      }

      setMessage(`✅ Logged in as ${name}! Redirecting...`);

      // Wait a bit to show success message
      setTimeout(() => {
        router.push("/calendar");
        router.refresh();
      }, 1000);
    } catch (err) {
      setMessage("❌ Error: " + (err as Error).message);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-primary/5 to-surface">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 text-primary">
            🧪 Dev Login - Pitbox
          </h1>
          <p className="text-text-secondary">
            Quick login for testing (Development Only)
          </p>
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg inline-block">
            <p className="text-sm text-yellow-800">
              ⚠️ <strong>Important:</strong> Run <code className="bg-yellow-100 px-2 py-1 rounded">supabase/create_test_users.sql</code> first!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TEST_USERS.map((user) => (
            <Card key={user.id} className="hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className="text-5xl">{user.emoji}</div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-text mb-1">
                    {user.name}
                  </h3>
                  <div className="text-sm text-primary font-medium mb-2">
                    {user.role}
                  </div>
                  <p className="text-sm text-text-secondary mb-4">
                    {user.description}
                  </p>
                  <Button
                    onClick={() => handleDevLogin(user.email, user.password, user.name)}
                    disabled={loading}
                    className="w-full"
                  >
                    Login as {user.name.split(" ")[0]}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {message && (
          <div
            className={`mt-6 p-4 rounded-lg text-center ${
              message.includes("✅")
                ? "bg-green-50 text-green-800"
                : message.includes("⚠️")
                ? "bg-yellow-50 text-yellow-800"
                : "bg-red-50 text-red-800"
            }`}
          >
            <pre className="whitespace-pre-wrap text-sm">{message}</pre>
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={() => router.push("/auth/login")}
            className="text-sm text-text-secondary hover:text-text transition-colors"
          >
            ← Back to normal login
          </button>
        </div>

        <div className="mt-6 p-6 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-text mb-3">📋 Setup Instructions:</h4>

          <div className="space-y-4 text-sm text-text-secondary">
            <div>
              <h5 className="font-medium text-text mb-2">Method 1: Supabase Dashboard (Easiest)</h5>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>
                  Open{" "}
                  <a
                    href="https://supabase.com/dashboard/project/fhgtuafjzkcppeioiadp/auth/users"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Supabase Authentication Users
                  </a>
                </li>
                <li>Click "Add user" → "Create new user"</li>
                <li>Add each test user with:
                  <ul className="list-disc list-inside ml-6 mt-1">
                    <li>Email: max@example.com, Password: test123</li>
                    <li>Email: sarah@example.com, Password: test123</li>
                    <li>Email: ahmed@example.com, Password: test123</li>
                    <li>Email: lisa@example.com, Password: test123</li>
                  </ul>
                </li>
                <li>Mark each user as "Email confirmed"</li>
                <li>Then run the profile SQL: <code className="bg-gray-200 px-2 py-1 rounded">supabase/create_test_users.sql</code></li>
              </ol>
            </div>

            <div className="border-t pt-4">
              <h5 className="font-medium text-text mb-2">Method 2: SQL Script (Advanced)</h5>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>
                  Open{" "}
                  <a
                    href="https://supabase.com/dashboard/project/fhgtuafjzkcppeioiadp/sql/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Supabase SQL Editor
                  </a>
                </li>
                <li>Copy and run: <code className="bg-gray-200 px-2 py-1 rounded">supabase/create_test_auth_users.sql</code></li>
                <li>Then run: <code className="bg-gray-200 px-2 py-1 rounded">supabase/create_test_users.sql</code></li>
              </ol>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              💡 <strong>Tip:</strong> All test accounts use password: <code className="bg-blue-100 px-2 py-1 rounded">test123</code>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
