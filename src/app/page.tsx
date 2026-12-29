"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { formatTimeLeft, formatTimestamp } from "@/lib/format";
import { TwoFactorCard } from "@/components/auth/TwoFactorCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>
        <main className="mx-auto max-w-4xl space-y-6 px-6 py-10">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-56 w-full rounded-xl" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-6">
          <span className="text-sm font-semibold tracking-tight">EpicAuth</span>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {user.username}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void logout()}
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              Welcome back, {user.username}
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your account overview and active subscriptions.
            </p>
          </div>
          <Badge variant="secondary">{user.subscription || "Active"}</Badge>
        </div>

        <Card className="[--card-spacing:--spacing(6)]">
          <CardHeader className="border-b">
            <CardTitle className="text-base font-semibold">Account</CardTitle>
            <CardDescription>Your profile and membership dates.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y">
              <DetailRow label="Username" value={user.username} />
              <DetailRow
                label="Current plan"
                value={user.subscription || "None"}
              />
              <DetailRow
                label="Member since"
                value={formatTimestamp(user.createdate)}
              />
              <DetailRow
                label="Last sign in"
                value={formatTimestamp(user.lastlogin)}
              />
              <DetailRow
                label="Plan expires"
                value={formatTimestamp(user.expires)}
              />
            </dl>
          </CardContent>
        </Card>

        {user.subscriptions && user.subscriptions.length > 0 && (
          <Card className="[--card-spacing:--spacing(6)]">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base font-semibold">
                  Subscriptions
                </CardTitle>
                <Badge variant="outline" className="tabular-nums">
                  {user.subscriptions.length}
                </Badge>
              </div>
              <CardDescription>
                Your active plans and remaining time.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {user.subscriptions.map((sub, idx) => (
                  <div
                    key={`${sub.subscription}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                  >
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">
                        {sub.subscription}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Expires {formatTimestamp(sub.expiry)}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs tabular-nums">
                      {formatTimeLeft(sub.timeleft)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <TwoFactorCard />
      </main>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-1 gap-1 px-6 py-3.5 sm:grid-cols-3 sm:items-center sm:gap-4">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd
        className="truncate text-sm font-medium text-foreground sm:col-span-2"
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}
