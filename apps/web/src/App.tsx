import { useEffect, useState } from "react";
import { Building2, Compass, Layers, ShieldCheck } from "lucide-react";
import {
  PUBLIC_REGISTRATION_ROLES,
  type HealthStatus,
} from "@estatesconnect/shared";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isClerkConfigured, webEnv } from "@/config/env";
import { apiClient } from "@/services/apiClient";

export function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  const checkBackend = async () => {
    setHealthError(null);
    try {
      const result = await apiClient.getHealth();
      setHealth(result);
    } catch (error) {
      setHealth(null);
      setHealthError(
        error instanceof Error ? error.message : "Backend health check failed.",
      );
    }
  };

  useEffect(() => {
    void checkBackend();
  }, []);

  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="h-7 w-7 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight">EstatesConnect</h1>
              <Badge variant="secondary">Phase 0 Architecture</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Verified real estate marketplace with 3D and 360-degree property viewing.
            </p>
          </div>
          <Button variant="outline" onClick={() => void checkBackend()}>
            Check Backend Health
          </Button>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Identity &amp; RBAC
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                Clerk Auth:{" "}
                <strong className="text-foreground">
                  {isClerkConfigured() ? "Configured" : "Awaiting VITE_CLERK_PUBLISHABLE_KEY"}
                </strong>
              </p>
              <p>
                Public roles: {PUBLIC_REGISTRATION_ROLES.join(", ")} (admin locked)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="h-4 w-4 text-primary" />
                FastAPI Backend
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p className="truncate">Endpoint: {webEnv.apiBaseUrl}</p>
              {health ? (
                <p>
                  Status: <strong className="text-foreground">{health.status}</strong> (DB:{" "}
                  {health.database})
                </p>
              ) : (
                <p>{healthError ?? "Checking backend..."}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Compass className="h-4 w-4 text-primary" />
                3D, 360° &amp; Maps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Three.js + GLTFLoader + Pannellum ready</p>
              <p>Leaflet + Geoapify adapter ready</p>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}

export default App;
