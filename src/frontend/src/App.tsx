import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import ProfileSetupModal from "./components/ProfileSetupModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerUserProfile, useIsCallerAdmin } from "./hooks/useQueries";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import LandingPage from "./pages/LandingPage";

type AppView = "landing" | "customer" | "admin";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const [view, setView] = useState<AppView>("landing");

  const profileQuery = useCallerUserProfile();
  const adminQuery = useIsCallerAdmin();

  const showProfileSetup =
    isAuthenticated &&
    !profileQuery.isLoading &&
    profileQuery.isFetched &&
    profileQuery.data === null;

  // Determine authenticated view once adminQuery resolves
  useEffect(() => {
    if (!isAuthenticated) {
      setView("landing");
      return;
    }
    if (adminQuery.data === true) {
      setView("admin");
    } else if (adminQuery.data === false) {
      setView("customer");
    }
  }, [isAuthenticated, adminQuery.data]);

  // Global loading: initializing OR authenticated but admin status not yet resolved
  const isAuthResolving =
    isAuthenticated && adminQuery.data === undefined && !adminQuery.isError;

  if (isInitializing || isAuthResolving) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.07 0.03 240) 0%, oklch(0.14 0.06 185) 100%)",
        }}
      >
        <div className="text-center space-y-5">
          <div
            className="text-6xl"
            style={{ animation: "neonPulse 1.5s ease-in-out infinite" }}
          >
            🌸
          </div>
          <p
            className="font-display font-extrabold text-3xl tracking-tight"
            style={{ color: "oklch(0.75 0.18 200)" }}
          >
            WebSmp
          </p>
          <p style={{ color: "oklch(0.55 0.04 220)" }} className="text-sm">
            {isAuthResolving ? "Loading your dashboard…" : "Loading…"}
          </p>
          <div className="flex justify-center gap-1.5 mt-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{
                  background: "oklch(0.75 0.18 200)",
                  animation: `floatParticle 1.2s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster richColors position="top-right" />

      {isAuthenticated && showProfileSetup && (
        <ProfileSetupModal open={showProfileSetup} onComplete={() => {}} />
      )}

      {view === "landing" && (
        <LandingPage
          onLoginClick={() =>
            isAuthenticated &&
            (adminQuery.data ? setView("admin") : setView("customer"))
          }
        />
      )}
      {view === "customer" && <CustomerDashboard />}
      {view === "admin" && <AdminDashboard />}
    </>
  );
}
